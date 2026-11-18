/* ---------- jam-remote-setup: set up the Astrion remote (Sanytron HA100) from the dashboard ----------
   {type: custom:jam-remote-setup, section: keys | pages | settings | maintenance (default keys),
    entry_id? (the astrion_remote config entry), device_id? (the remote's device: its config entry),
    prefix? (entity id prefix, default "astrion_remote": sensor.<prefix>_page, select.<prefix>_assistant, ...)}
   Without entry_id / device_id the first astrion_remote config entry is used (config_entries/get).
   One card type, four sections (Jam Control v2 "Remote setup" view, round 6 mockup; Isaac chose "Edit right there"):
   - keys (src/cards/jam-remote-setup-keys.js): the HA100 drawn like the production remote, every key's tap / hold / double
     action in short words beside it (leader lines; a list under it on a phone); tap a key = its edit sheet.
   - pages (jam-remote-setup-pages.js): the remote's pages as columns of their sections; drag / remove / add, Save pages.
   - settings, maintenance (jam-remote-setup-settings.js): theme, timings, TV key topic, context entity, the voice selects;
     app version / update, reload config, home page, undo last change / reset to defaults (an in-card confirm step).
   Data (astrion_remote 0.6.0 websocket API, admin only; one store per config entry, shared by every card on the page):
     astrion_remote/config/get {entry_id} -> {config, version, schema_version, keys: [{id, label, group}], context_values,
       can_undo, warnings: [{path, msg}]}
     astrion_remote/config/validate {entry_id, config} -> {ok, errors, warnings} (before every save, shown inline)
     astrion_remote/config/set {entry_id, config, version} -> {config, version}; error stale_config = changed elsewhere
     astrion_remote/config/reset | undo_reset {entry_id} -> {version}; astrion_remote/tv_keys -> the TV key names
     event astrion_remote_config_changed {entry_id, version} after every save: reload (or "changed elsewhere" while a card
       holds unsaved edits)
   An integration without the API (unknown_command) leaves the cards read-only ("Editing needs Astrion Remote integration
   0.6"); the entity parts (the screen's page, the voice selects, the maintenance buttons) keep working.
   Edits are drafts on the card until Save; textContent only for config and entity data. The remote drawing is a physical
   object (black plastic, a metal edge, as Hi-Fi's own remote): its colours are literals in both modes. */
const RS_SECTIONS = ["keys", "pages", "settings", "maintenance"];
const RS_EVENT = "astrion_remote_config_changed";
const RS_OLD = "Editing needs Astrion Remote integration 0.6";
const RS_STORES = new Map();
const rsClone = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
/* JSON with sorted keys: a draft edited back to its saved value compares equal whatever order its keys were written in. */
const rsJson = v => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x)
  ? Object.keys(x).sort().reduce((o, n) => { o[n] = x[n]; return o; }, {}) : x));
const rsSame = (a, b) => rsJson(a) === rsJson(b);
const rsTail = id => String(id || "").split(".").slice(1).join(".");
const rsCap = s => { s = String(s || ""); return s ? s[0].toUpperCase() + s.slice(1) : s; };
function rsErrText(e) {
  const m = e == null ? "" : typeof e === "string" ? e : e.message || (e.error && e.error.message) || e.code || String(e);
  return String(m).trim() || "Home Assistant returned an error.";
}
/* A validation finding's place: "keys.sc4.tap" / ["keys", "sc4", "tap"] -> "SC4 · Tap"; other paths as written. */
function rsPath(p) {
  const a = Array.isArray(p) ? p.map(String) : String(p || "").split(/[./]/).filter(Boolean);
  if (a[0] === "keys" && a[1]) return [rsKeyLabel(a[1]), a[2] ? ({tap: "Tap", hold: "Hold", double: "Double tap"}[a[2]] || a[2]) : ""].filter(Boolean).join(" · ");
  if (a[0] === "pages" && a[1] != null) return "Page " + (Number(a[1]) + 1 || a[1]);
  return a.join(".");
}
const rsMsgs = list => (Array.isArray(list) ? list : []).map(x => (typeof x === "string" ? {path: "", msg: x} : {path: x.path, msg: x.msg || x.message || ""}));

/* ---------- the store: one per config entry ---------- */
class RsStore {
  constructor(key, cfg) {
    this.key = key; this.cfg = cfg; this.cards = new Set(); this.st = "idle"; this.data = null; this.err = "";
    this.entry = cfg.entry_id || null; this.stale = false; this.tvk = null; this._seq = 0; this._unsub = null; this._tok = null;
  }
  hass() { for (const c of this.cards) if (c._hass) return c._hass; return null; }
  attach(card) {
    const first = !this.cards.size;
    this.cards.add(card);
    if (first) { this._listen(true); this.load(); } // events may have been missed while no card listened
  }
  detach(card) { this.cards.delete(card); if (!this.cards.size) this._listen(false); }
  notify() { for (const c of [...this.cards]) c._rsChanged(); }
  ready() { return this.st === "ready" && !!this.data && !!this.data.config; }
  ws(msg) {
    const h = this.hass();
    if (!h || typeof h.callWS !== "function") return Promise.reject({code: "no_connection", message: "No connection to Home Assistant"});
    return h.callWS(msg);
  }
  async entryId() {
    if (this.entry) return this.entry;
    const h = this.hass(), c = this.cfg, d = c.device_id && h && h.devices && h.devices[c.device_id];
    if (d) this.entry = d.primary_config_entry || (d.config_entries || [])[0] || null;
    if (this.entry) return this.entry;
    const list = await this.ws({type: "config_entries/get", domain: "astrion_remote"});
    const e = (Array.isArray(list) ? list : []).find(x => x.state === "loaded") || (Array.isArray(list) ? list[0] : null);
    if (!e) throw {code: "not_found", message: "No Astrion Remote integration found"};
    return (this.entry = e.entry_id);
  }
  async load() {
    const seq = ++this._seq;
    if (!this.data) { this.st = "loading"; this.notify(); }
    try {
      const entry_id = await this.entryId();
      const r = await this.ws({type: "astrion_remote/config/get", entry_id});
      if (seq !== this._seq) return;
      if (!r || !r.config || typeof r.config !== "object") throw {code: "no_config", message: "the integration sent no setup."};
      this.data = r; this.st = "ready"; this.stale = false; this.err = "";
    } catch (e) {
      if (seq !== this._seq) return;
      const code = e && e.code;
      this.st = code === "unknown_command" ? "old" : code === "unauthorized" ? "admin" : "error";
      this.err = rsErrText(e);
    }
    this.notify();
  }
  /* Validate, then write. -> {ok} | {ok: false, errors, warnings} | {ok: false, stale}; throws on other errors. */
  async save(config) {
    const entry_id = await this.entryId();
    let v = null;
    try { v = await this.ws({type: "astrion_remote/config/validate", entry_id, config}); } catch (e) { if (!e || e.code !== "unknown_command") throw e; }
    const errors = rsMsgs(v && v.errors), warnings = rsMsgs(v && v.warnings);
    if (errors.length || (v && v.ok === false)) return {ok: false, errors, warnings};
    try {
      const r = await this.ws({type: "astrion_remote/config/set", entry_id, config, version: this.data.version}) || {};
      this.data = {...this.data, config: r.config || config, version: r.version || this.data.version, can_undo: true, warnings: v ? (v.warnings || []) : this.data.warnings};
      this.stale = false;
      this.notify();
      return {ok: true, warnings};
    } catch (e) {
      if (e && e.code === "stale_config") { this.stale = true; this.notify(); return {ok: false, stale: true, errors: [], warnings: []}; }
      throw e;
    }
  }
  async run(cmd) { // "reset" | "undo_reset"
    const entry_id = await this.entryId();
    await this.ws({type: "astrion_remote/config/" + cmd, entry_id});
    await this.load();
  }
  /* The TV key names for the picker (once per store; [] when the command is missing or fails). */
  tvKeys() {
    if (this.tvk || this._tvkP) return;
    this._tvkP = (async () => {
      let r;
      try { r = await this.ws({type: "astrion_remote/tv_keys"}); } catch (e) {
        if (e && e.code === "unknown_command") throw e;
        r = await this.ws({type: "astrion_remote/tv_keys", entry_id: await this.entryId()});
      }
      const list = Array.isArray(r) ? r : (r && (r.keys || r.tv_keys)) || [];
      return list.map(x => (typeof x === "string" ? x : x && (x.key || x.id || x.name))).filter(Boolean);
    })().catch(() => []).then(list => { this.tvk = list; this.notify(); });
  }
  _listen(on) {
    const tok = this._tok = {};
    if (this._unsub) { const u = this._unsub; this._unsub = null; try { Promise.resolve(u()).catch(() => {}); } catch (e) { /* gone */ } }
    if (!on) return;
    const conn = (this.hass() || {}).connection;
    if (!conn || typeof conn.subscribeEvents !== "function") return;
    Promise.resolve(conn.subscribeEvents(ev => this._onEvent(ev), RS_EVENT)).then(u => {
      if (this._tok === tok) this._unsub = u;
      else if (typeof u === "function") try { Promise.resolve(u()).catch(() => {}); } catch (e) { /* gone */ }
    }, () => {});
  }
  _onEvent(ev) {
    const d = (ev && ev.data) || {};
    if (d.entry_id && this.entry && d.entry_id !== this.entry) return;
    if (this.data && d.version && d.version === this.data.version) return; // our own save
    if ([...this.cards].some(c => c._rsDirty())) { this.stale = true; this.notify(); } else this.load();
  }
}
function rsStoreFor(c) {
  const key = c.entry_id ? "e:" + c.entry_id : c.device_id ? "d:" + c.device_id : "auto";
  if (!RS_STORES.has(key)) RS_STORES.set(key, new RsStore(key, {entry_id: c.entry_id, device_id: c.device_id}));
  return RS_STORES.get(key);
}

/* ---------- key names, action words ---------- */
const RS_LABEL = {power: "Power", voice: "Mic", up: "Up", down: "Down", left: "Left", right: "Right", ok: "OK", back: "Back",
  home: "Home", menu: "Menu", mute: "Mute", vol_up: "Vol +", vol_down: "Vol −", page_up: "Page up", page_down: "Page down",
  red: "Red", green: "Green", blue: "Blue", yellow: "Yellow", sc1: "SC1", sc2: "SC2", sc3: "SC3", sc4: "SC4"};
const RS_ALIAS = {sc1: "bulb", sc2: "curtains", sc3: "music", sc4: "air-con"}; // the icon printed on the key
let RS_META = {}; // id -> label from the integration (config/get keys)
const rsKeyLabel = id => RS_META[id] || RS_LABEL[id] || String(id).toUpperCase();
const RS_TVW = {BACK: "Back", DPAD_UP: "Up", DPAD_DOWN: "Down", DPAD_LEFT: "Left", DPAD_RIGHT: "Right", DPAD_CENTER: "OK", HOME: "Home",
  MENU: "Menu", POWER: "Power", CAPTIONS: "Captions", MEDIA_AUDIO_TRACK: "Audio track"};
const rsTvWord = k => RS_TVW[k] || rsCap(String(k || "").replace(/^(KEYCODE_|DPAD_|MEDIA_)/, "").replace(/_/g, " ").toLowerCase()) || "?";
const rsPretty = s => String(s).replace(/_/g, " ").replace(/^stereo /, "Stereo ").replace(/volume /, "vol ").replace(/ down$/, " −").replace(/ up$/, " +");
const rsTargets = a => [].concat((a && a.target && a.target.entity_id) || []).filter(Boolean);
/* An HA action with nothing to act on: a domain that has entities (scene, script, light, ...) but no target entity. */
function rsNoTarget(a, hass) {
  if (!a || a.type !== "ha" || rsTargets(a).length || (a.data && a.data.entity_id)) return false;
  const d = String(a.action || "").split(".")[0];
  if (!d || d === "homeassistant" || d === "notify" || d === "tts") return false;
  if (/^(scene|script|light|switch|button|media_player|select|input_\w+|number|fan|cover|climate|lock)$/.test(d)) return true;
  return !!hass && Object.keys(hass.states || {}).some(id => id.startsWith(d + "."));
}
function rsPageName(cfg, id) {
  if (id === "next") return "Next page";
  if (id === "prev") return "Previous page";
  const p = ((cfg && cfg.pages) || []).find(x => x.id === id);
  return "Page · " + ((p && p.title) || rsCap(id));
}
/* {w, dim?, bad?} = an action in short words. */
function rsWords(a, cfg, hass) {
  if (!a) return null;
  switch (a.type) {
    case "none": return {w: "Not set", dim: true};
    case "tv_key": return a.key ? {w: "TV · " + rsTvWord(a.key)} : {w: "TV · no key", bad: true};
    case "page": return a.page ? {w: rsPageName(cfg, a.page)} : {w: "Page · not set", bad: true};
    case "choose": return a.entity ? {w: "Pick · " + (a.title || rsTail(a.entity))} : {w: "Pick · no list", bad: true};
    case "app": return {w: "App · " + rsCap(a.cmd || "")};
    case "voice": return {w: a.target === "tv" ? "TV voice" : "Ask HA"};
    case "event": return {w: "Event · " + (a.event || a.name || "?"), bad: !(a.event || a.name)};
    case "ha": {
      if (!a.action) return {w: "HA action · not set", bad: true};
      if (rsNoTarget(a, hass)) return {w: rsCap(a.action.split(".")[0].replace(/_/g, " ")) + " · no target", bad: true};
      const t = rsTargets(a)[0];
      return {w: rsCap(rsPretty(t ? rsTail(t) : rsTail(a.action)))};
    }
    default: return {w: rsCap(String(a.type || "?"))};
  }
}
const rsSameAction = (x, y) => { const f = a => { const o = {...(a || {})}; delete o.repeat; delete o.hold; return o; }; return rsSame(f(x), f(y)); };
/* The hold line: own action / repeats / passes to the TV / null. */
function rsHoldWords(k, cfg, hass) {
  const h = k.hold, t = k.tap || {};
  if (h) {
    if (h.repeat && rsSameAction(h, t)) return {w: "repeats"};
    const w = rsWords(h, cfg, hass) || {w: "?"};
    return {w: (h.repeat ? "repeats " : "") + w.w, bad: w.bad};
  }
  if (t.hold === "passthrough") return {w: "to TV"};
  return null;
}

/* ---------- shared look (Hi-Fi: the pack's calm tokens, base tokens as fallbacks) ---------- */
const RS_CSS = `
.host{--rpl:var(--cpl,var(--slab));--rkey:var(--ckey,var(--slab2));--rkey2:var(--ckey2,var(--slab3));--rln:var(--cln,var(--line));
  --rhair:var(--chair,var(--line));--rink:var(--cink,var(--fg));--rdim:var(--cdim,var(--dim));--rmono:var(--cmono,ui-monospace,monospace);
  --rbad:var(--calink,var(--alert-text));--rred:var(--calert,var(--red));height:auto;color:var(--rink);font:400 15px/1.35 var(--body);-webkit-font-smoothing:antialiased}
.r-wrap{container-type:inline-size;display:grid;gap:12px;min-width:0}
.r-cw{background:var(--rpl);border:1px solid var(--rln);border-radius:16px;padding:14px 16px;min-width:0}
.r-lab{font:500 12px/1.25 var(--rmono);letter-spacing:.14em;text-transform:uppercase;color:var(--rdim);overflow-wrap:anywhere}
.r-sp{margin:16px 0 8px}.r-cw > .r-sp:first-child{margin-top:0}
.r-note{font:400 13px/1.35 var(--body);color:var(--rdim);margin:8px 0 0;overflow-wrap:anywhere}
.r-bad{color:var(--rbad)}
.r-dimt{color:var(--rdim)}
.r-wrap [hidden]{display:none !important}
.r-st{font:400 15px/1.25 var(--body);overflow-wrap:anywhere}
.r-x{position:relative;flex:none;width:40px;height:40px;padding:0;border-radius:50%;border:1px solid var(--rln);background:transparent;font:400 20px/1 var(--body);cursor:pointer}
.r-mono{font:500 12px/1.3 var(--rmono);color:var(--rdim);overflow-wrap:anywhere}
.r-cw button,.r-wrap button{font-family:var(--body);color:inherit}
.r-wrap button:focus-visible,.r-wrap input:focus-visible,.r-wrap select:focus-visible{outline:2px solid var(--rink);outline-offset:2px}
/* pills (segments): selected = the ink, as the approved mockup */
.r-seg{display:flex;flex-wrap:wrap;gap:6px}
.r-seg > button,.r-pill{position:relative;min-height:38px;padding:7px 13px;border-radius:999px;border:1px solid var(--rln);background:transparent;font:400 15px/1.2 var(--body)}
.r-seg > button::after,.r-pill::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:max(100%,44px);transform:translate(-50%,-50%)}
.r-x::after,.r-hd::after{content:"";position:absolute;left:0;right:0;top:50%;height:44px;transform:translateY(-50%)}
.r-seg > button[aria-pressed=true]{background:var(--rink);color:var(--rpl);border-color:var(--rink)}
.r-seg > button:disabled{color:var(--rdim);border-style:dashed;cursor:default}
/* keys (house keys) */
.r-k{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:9px 16px;border-radius:12px;
  border:1px solid var(--rln);background:var(--rkey);font:500 15px/1.15 var(--body);text-align:center;overflow-wrap:anywhere}
.r-k:not(:disabled):hover{border-color:var(--rdim)}
.r-k.r-pri{background:var(--rink);color:var(--rpl);border-color:var(--rink)}
.r-k.r-danger{background:var(--rred);color:#1c0804;border-color:var(--rred)}
.r-k:disabled{color:var(--rdim);background:transparent;border-style:dashed;cursor:default}
.r-k[aria-pressed=true]{background:var(--rkey2);border-color:var(--rink)}
/* fields */
.r-fld{display:block;width:100%;min-height:44px;padding:9px 12px;border-radius:10px;border:1px solid var(--rln);background:var(--rkey);color:var(--rink);
  font:400 15px/1.25 var(--body);min-width:0}
.r-fld.r-badf{border-color:var(--rred)}
.r-row{display:flex;gap:8px;align-items:center;min-width:0}.r-row > .r-fld{flex:1}
/* banner + save bar */
.r-ban{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 14px;border-radius:12px;border:1px dashed var(--rdim);font:400 14px/1.35 var(--body)}
.r-ban > span{flex:1 1 200px;min-width:0;overflow-wrap:anywhere}
.r-ban.r-warnb{border:1px solid var(--rred)}
.r-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid var(--rhair)}
.r-bar > .r-lab{flex:1 1 140px}
.r-msgs{display:grid;gap:4px;margin-top:10px;font:400 14px/1.35 var(--body);overflow-wrap:anywhere}
.r-msgs .r-mw{color:var(--rdim)}
`;
/* A banner for the store's state, or null when all is well. retry = a key that loads again. */
function rsBanner(card) {
  const rs = card._rs, b = el("div", "r-ban"), say = t => b.append(el("span", null, t));
  if (!rs || rs.st === "idle" || rs.st === "loading") { b.classList.add("r-load"); say("Loading the remote's setup…"); return b; }
  if (rs.st === "old") { say(RS_OLD + ". Until then this is read-only."); return b; }
  if (rs.st === "admin") { say("Editing the remote needs an administrator account."); return b; }
  const again = (t, fn) => { const k = el("button", "r-k", t); k.dataset.f = "ban-" + t; k.onclick = fn; b.append(k); };
  if (rs.st === "error") { say("Couldn't load the remote's setup: " + rs.err); again("Retry", () => rs.load()); return b; }
  if (rs.stale) { b.classList.add("r-warnb"); say("Changed elsewhere since you opened it. Reload to see the saved setup (unsaved edits here are dropped)."); again("Reload", () => { card._rsDiscard(); rs.load(); }); return b; }
  return null;
}
/* Validation / save messages under an editor. */
function rsMsgList(m) {
  const box = el("div", "r-msgs"), add = (cls, x) => box.append(el("div", cls, (x.path ? rsPath(x.path) + ": " : "") + x.msg));
  for (const x of (m && m.errors) || []) add("r-bad", x);
  for (const x of (m && m.warnings) || []) add("r-mw", x);
  if (m && m.fail) box.append(el("div", "r-bad", m.fail));
  if (m && m.ok) box.append(el("div", "r-mw", m.ok));
  return box.childNodes.length ? box : null;
}
/* Save a whole config from a card: {ok} or the messages to show; the card redraws after. */
async function rsSaveFrom(card, config) {
  try {
    const r = await card._rs.save(config);
    if (r.ok) return {ok: true, msgs: r.warnings.length ? {warnings: r.warnings, ok: "Saved, with warnings."} : {ok: "Saved."}};
    if (r.stale) return {ok: false, msgs: {fail: "Not saved: the setup changed elsewhere. Reload, then make the change again."}};
    return {ok: false, msgs: {errors: r.errors, warnings: r.warnings, fail: r.errors.length ? "" : "Not saved: the integration refused the change."}};
  } catch (e) { return {ok: false, msgs: {fail: "Not saved: " + rsErrText(e)}}; }
}

class JamRemoteSetup extends JamBase {
  validate(c) {
    if (c.section && !RS_SECTIONS.includes(c.section)) throw new Error("jam-remote-setup: section must be keys, pages, settings or maintenance");
  }
  setConfig(c) {
    const was = this._rs;
    if (was) { was.detach(this); this._rs = null; }
    this._draft = null; this._base = null; this._kd = null; this._msgs = null; this._confirm = null;
    super.setConfig(c);
    this._rsLink();
  }
  get hass() { return this._hass; }
  set hass(h) { super.hass = h; this._rsLink(); }
  connectedCallback() { super.connectedCallback(); this._rsLink(); this._arm(); }
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._rs) { this._rs.detach(this); this._rs = null; }
    this._unarm();
  }
  _pfx() { return String(this._config.prefix || "astrion_remote").replace(/[^a-z0-9_]/gi, "_").toLowerCase(); }
  _ent(dom, name) { return `${dom}.${this._pfx()}_${name}`; }
  watched() {
    const s = this._config.section || "keys";
    if (s === "keys") return [this._ent("sensor", "page")];
    if (s === "settings") return [this._ent("select", "assistant"), this._ent("select", "finished_speaking_detection")];
    if (s === "maintenance") return [this._ent("update", "app"), this._ent("sensor", "app_version"), this._ent("button", "reload_config"), this._ent("button", "go_to_home_page")];
    return [];
  }
  css() { return RS_CSS + (this._config.section === "pages" ? RS_PAGES_CSS : this._config.section === "settings" || this._config.section === "maintenance" ? RS_SET_CSS : RS_KEYS_CSS); }
  _rsLink() {
    if (this._rs || !this.isConnected || !this._hass || !this._config) return;
    this._rs = rsStoreFor(this._config);
    this._rs.attach(this);
  }
  _rsChanged() { if (this._hass) this._redraw(); }
  /* Unsaved edits (keeps a "changed elsewhere" event from reloading over them). */
  _rsDirty() { return this._dirty ? !!this._dirty() : false; }
  _rsDiscard() { this._draft = null; this._base = null; this._kd = null; this._msgs = null; }
  _canEdit() { return !!this._rs && this._rs.ready(); }
  /* A redraw keeps the focused control (data-f) focused; a hass update of a watched entity only runs the section's live
     updater (the screen's page, the voice selects) when it has one, so nothing being typed is redrawn. */
  _render(force) {
    if (!force && !this._full && this._live && this._body && this._body.firstChild && (this.dataset.look || JAM_LOOK) === this._renderLook) { this._live(); return; }
    this._full = false; this._live = null; this._armFn = null;
    const a = this.shadowRoot.activeElement, f = this._focusNext || (a && a.dataset ? a.dataset.f : null);
    this._focusNext = null;
    this._unarm();
    super._render(force);
    if (f) { const n = this.shadowRoot.querySelector(`[data-f="${CSS.escape(f)}"]`); if (n) try { n.focus({preventScroll: true}); } catch (e) { n.focus(); } }
    this._arm();
  }
  _redraw() { this._full = true; this._render(false); }
  render(b) {
    const s = this._config.section || "keys";
    if (this._rs && this._rs.data && Array.isArray(this._rs.data.keys)) {
      RS_META = {};
      for (const k of this._rs.data.keys) if (k && k.id && k.label) RS_META[k.id] = k.label;
    }
    ({keys: rsKeys, pages: rsPages, settings: rsSettings, maintenance: rsMaint})[s](this, b);
  }
  /* Observers that only live while the card is on the page (the keys' leader-line layout). */
  _arm() { if (this.isConnected && typeof this._armFn === "function" && !this._armed) this._armed = this._armFn(); }
  _unarm() { if (typeof this._armed === "function") this._armed(); this._armed = null; }
  getCardSize() { return ({keys: 14, pages: 8, settings: 8, maintenance: 4})[this._config.section || "keys"]; }
  getGridOptions() { return {columns: 12, rows: "auto", min_columns: 6}; }
}
register("jam-remote-setup", JamRemoteSetup, "Jam Remote Setup", "Set up the Astrion (Sanytron HA100) remote: keys, pages, settings, maintenance.");
