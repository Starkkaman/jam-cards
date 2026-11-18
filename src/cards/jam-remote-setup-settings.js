/* ---------- jam-remote-setup, sections settings + maintenance ----------
   settings: the remote's theme (Night / Day / Auto / Calm), timings (double tap, hold, repeat), the TV's key topic and
   context entity: a draft until Save settings. The voice assistant and finished-speaking selects are the integration's
   entities (select.<prefix>_assistant / _finished_speaking_detection): a key per option, set right away; they also work
   without the 0.6 API.
   maintenance: app version / update (update.<prefix>_app, its more-info), Reload config and Go to home page (the
   integration's buttons), Undo last change (config/undo_reset, while can_undo) and Reset to defaults (config/reset), both
   behind an in-card confirm step. Without the API they fall back to the integration's services when it has them. */
const RS_TIMING = [["double_ms", "Double tap", 150, 800, 350, "Two taps inside this count as a double tap."],
  ["hold_ms", "Hold", 200, 1200, 450, "A key held this long runs its hold action."],
  ["keepalive_ms", "Repeat", 100, 1000, 300, "How often a held key repeats to the TV."]];
const RS_THEMES = [["night", "Night"], ["day", "Day"], ["auto", "Auto"], ["calm", "Calm"]];

const RS_SET_CSS = `
.r-sgrid{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;align-items:start}
@container (min-width:760px){.r-sgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.r-tm{margin-top:14px}
.r-tmh{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.r-tmv{font:500 15px/1.2 var(--rmono);color:var(--rink)}
.r-rng{-webkit-appearance:none;appearance:none;display:block;width:100%;height:36px;margin:2px 0 0;background:transparent;cursor:ew-resize}
.r-rng::-webkit-slider-runnable-track{height:8px;border-radius:4px;border:1px solid var(--rln);
  background:linear-gradient(to right,var(--rink) 0 var(--p,50%),var(--rkey2) var(--p,50%) 100%)}
.r-rng::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-9px;border-radius:50%;background:var(--rpl);border:2px solid var(--rink)}
.r-rng::-moz-range-track{height:8px;border-radius:4px;border:1px solid var(--rln);background:var(--rkey2)}
.r-rng::-moz-range-progress{height:8px;border-radius:4px;background:var(--rink)}
.r-rng::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--rpl);border:2px solid var(--rink)}
.r-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.r-two > .r-k{justify-content:flex-start;text-align:left}
.r-mrow{display:flex;justify-content:space-between;align-items:center;gap:8px 12px;padding:10px 0;border-bottom:1px solid var(--rhair);flex-wrap:wrap;min-width:0}
.r-mval{font:400 15px/1.3 var(--body);overflow-wrap:anywhere}
.r-mrow .r-lab{flex:1 1 120px}
.r-conf{margin-top:12px;padding:12px 14px;border-radius:12px;border:1px solid var(--rink);display:grid;gap:10px;font:400 15px/1.35 var(--body)}
.r-conf.r-hot{border-color:var(--rred)}
.r-conf .r-row{flex-wrap:wrap}
`;

/* A select entity as a key per option (pressed = the current one); a tap sets it. */
function rsSelectKeys(card, box, id, title) {
  const s = stateObj(card._hass, id), opts = (s && s.attributes.options) || [];
  box.append(el("div", "r-lab r-sp", title));
  if (!s || UNAVAILABLE.has(s.state) && !opts.length) { box.append(el("p", "r-note", s ? "Not available right now." : "No " + id + " entity.")); return; }
  const two = el("div", "r-two");
  for (const o of opts) {
    const k = el("button", "r-k", o === "preferred" ? "Preferred" : o === "default" ? "Default" : rsCap(o));
    k.setAttribute("aria-pressed", String(s.state === o)); k.dataset.f = "sel-" + id + "-" + o;
    k.onclick = () => { if (s.state !== o) jamCall(k, card._hass, "select", "select_option", {entity_id: id, option: o}, "set"); };
    two.append(k);
  }
  box.append(two);
}

function rsSettings(card, b) {
  const rs = card._rs, ok = card._canEdit(), saved = ok ? rs.data.config : null;
  const pick = c => ({theme: rsClone(c.theme || {}), timings: rsClone(c.timings || {}), tv: rsClone(c.tv || {})});
  card._dirty = () => !!card._draft && card._canEdit() && !rsSame(card._draft, pick(card._rs.data.config));
  const cur = card._draft || (saved ? pick(saved) : null), draft = () => card._draft || (card._draft = pick(saved));
  const wrap = el("div", "r-wrap"), ban = rsBanner(card), grid = el("div", "r-sgrid");
  b.append(wrap);
  if (ban) wrap.append(ban);
  wrap.append(grid);
  let sync = () => {};
  if (cur) {
    const p1 = el("div", "r-cw"), p2 = el("div", "r-cw");
    // theme
    p1.append(el("div", "r-lab r-sp", "Theme on the remote"));
    const th = cur.theme || {}, seg = el("div", "r-seg"), now = th.calm ? "calm" : th.mode || "night";
    seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Theme on the remote");
    for (const [v, w] of RS_THEMES) {
      const p = el("button", null, w);
      p.dataset.f = "th-" + v; p.setAttribute("aria-pressed", String(now === v));
      p.onclick = () => {
        const t = draft().theme;
        if (v === "calm") t.calm = true; else { t.calm = false; t.mode = v; }
        card._focusNext = "th-" + v; card._redraw();
      };
      seg.append(p);
    }
    p1.append(seg, el("p", "r-note", now === "calm" ? "Calm: dimmer, fewer colours, for the evening." : now === "auto" ? "Auto follows the time of day." : "Fixed " + now + " colours."));
    // timings
    p1.append(el("div", "r-lab r-sp", "Timings"));
    for (const [k, lab, min, max, def, help] of RS_TIMING) {
      const v = Number((cur.timings || {})[k]) || def, t = el("div", "r-tm"), h = el("div", "r-tmh"), val = el("span", "r-tmv", v + " ms"), r = el("input", "r-rng");
      r.type = "range"; r.min = String(min); r.max = String(max); r.step = "10"; r.value = String(v); r.dataset.f = "tm-" + k;
      r.setAttribute("aria-label", lab + " (ms)");
      const fill = n => r.style.setProperty("--p", ((n - min) / (max - min) * 100).toFixed(1) + "%");
      fill(v);
      r.oninput = () => { const n = Number(r.value); draft().timings[k] = n; val.textContent = n + " ms"; fill(n); sync(); };
      h.append(el("span", "r-st", lab), val);
      t.append(h, r, el("p", "r-note", help));
      p1.append(t);
    }
    // the TV
    p2.append(el("div", "r-lab r-sp", "TV"));
    const tv = cur.tv || {}, topic = el("input", "r-fld"), ctx = el("input", "r-fld"), dl = el("datalist");
    topic.type = "text"; topic.value = tv.keytopic || ""; topic.placeholder = "controlfreak/hisense_tv/key/set"; topic.dataset.f = "tv-topic"; topic.spellcheck = false;
    topic.oninput = () => { const t = draft().tv, v = topic.value.trim(); if (v) t.keytopic = v; else delete t.keytopic; sync(); };
    ctx.type = "text"; ctx.value = tv.context_entity || ""; ctx.placeholder = "sensor.tv_current_app"; ctx.dataset.f = "tv-ctx"; ctx.spellcheck = false;
    ctx.autocomplete = "off"; ctx.setAttribute("list", "r-dl-ctx"); dl.id = "r-dl-ctx";
    for (const e of Object.keys((card._hass && card._hass.states) || {}).filter(e => /^(sensor|select|input_select|media_player)\./.test(e)).sort().slice(0, 300)) { const o = el("option"); o.value = e; dl.append(o); }
    ctx.oninput = () => { const t = draft().tv, v = ctx.value.trim(); if (v) t.context_entity = v; else delete t.context_entity; sync(); };
    const l1 = el("label", "r-f"), l2 = el("label", "r-f");
    l1.append(el("span", "r-lab", "Key topic (MQTT)"), topic, el("p", "r-note", "Where TV keys are sent."));
    const cv = rs.data.context_values, cvl = Array.isArray(cv) ? cv : cv && typeof cv === "object" ? Object.keys(cv) : [];
    l2.append(el("span", "r-lab", "Context entity"), ctx, el("p", "r-note", "What the TV shows now; keys can act on it." + (cvl.length ? " Known now: " + cvl.slice(0, 8).join(" · ") + (cvl.length > 8 ? " …" : "") : "")));
    const vbox = el("div"), voice = () => {
      vbox.textContent = "";
      rsSelectKeys(card, vbox, card._ent("select", "assistant"), "Voice assistant");
      rsSelectKeys(card, vbox, card._ent("select", "finished_speaking_detection"), "Finished speaking");
    };
    voice();
    p2.append(l1, l2, dl, vbox);
    grid.append(p1, p2);
    sync = rsSaveBar(card, wrap, "settings", () => { const c = rsClone(card._rs.data.config); Object.assign(c, rsClone(card._draft)); return c; });
    card._live = () => { // the voice selects changed: redraw only them (the draft's inputs keep focus)
      const a = card.shadowRoot.activeElement, f = a && a.dataset ? a.dataset.f : null;
      voice();
      if (f && f.startsWith("sel-")) { const n = vbox.querySelector(`[data-f="${CSS.escape(f)}"]`); if (n) n.focus(); }
    };
  } else {
    const p = el("div", "r-cw");
    rsSelectKeys(card, p, card._ent("select", "assistant"), "Voice assistant");
    rsSelectKeys(card, p, card._ent("select", "finished_speaking_detection"), "Finished speaking");
    grid.append(p);
  }
}

function rsMaint(card, b) {
  const rs = card._rs, ok = card._canEdit(), hass = card._hass;
  card._dirty = () => false;
  const wrap = el("div", "r-wrap"), ban = rs && (rs.st === "old" || rs.st === "admin" || rs.st === "error") ? rsBanner(card) : null, p = el("div", "r-cw");
  b.append(wrap);
  if (ban) wrap.append(ban);
  wrap.append(p);
  const up = stateObj(hass, card._ent("update", "app")), ver = stateObj(hass, card._ent("sensor", "app_version"));
  const installed = (up && up.attributes.installed_version) || (ver && !UNAVAILABLE.has(ver.state) ? ver.state : null);
  { const r = el("div", "r-mrow"); r.append(el("span", "r-lab", "App version"), el("span", "r-mval", installed || "Unknown")); p.append(r); }
  { const r = el("div", "r-mrow"), avail = up && up.state === "on", latest = up && up.attributes.latest_version;
    r.append(el("span", "r-lab", "Update"), el("span", "r-mval" + (avail ? "" : " r-dimt"), !up ? "No update entity" : avail ? "Version " + latest + " is ready" : UNAVAILABLE.has(up.state) ? "Unknown" : "Up to date"));
    if (up) {
      const k = el("button", "r-k" + (avail ? " r-pri" : ""), avail ? "Update…" : "Details");
      k.dataset.f = "m-update"; k.setAttribute("aria-label", (avail ? "Update the app to " + latest : "App update details"));
      k.onclick = () => moreInfo(card, up.entity_id);
      r.append(k);
    }
    p.append(r); }
  const two = el("div", "r-two");
  two.style.marginTop = "14px";
  const press = (f, txt, id) => {
    const k = el("button", "r-k", txt), s = stateObj(hass, id);
    k.dataset.f = f;
    if (!s || s.state === "unavailable") k.disabled = true;
    k.onclick = () => jamCall(k, card._hass, "button", "press", {entity_id: id}, "run");
    return k;
  };
  const svc = (hass && hass.services && hass.services.astrion_remote) || {};
  const fallback = {undo: ["undo_reset", "restore_previous_config"].find(s => svc[s]), reset: ["reset_to_defaults", "reset_config"].find(s => svc[s])};
  const canUndo = ok ? !!rs.data.can_undo : !!fallback.undo, canReset = ok || !!fallback.reset;
  const ask = (f, txt, what, can, cls) => {
    const k = el("button", "r-k" + (cls ? " " + cls : ""), txt);
    k.dataset.f = f; k.disabled = !can || !!card._busy;
    k.setAttribute("aria-pressed", String(card._confirm === what));
    k.onclick = () => { card._confirm = card._confirm === what ? null : what; card._msgs = null; card._focusNext = card._confirm ? "cf-go" : f; card._redraw(); };
    return k;
  };
  two.append(press("m-reload", "Reload config", card._ent("button", "reload_config")), press("m-home", "Go to home page", card._ent("button", "go_to_home_page")),
    ask("m-undo", "Undo last change…", "undo", canUndo), ask("m-reset", "Reset to defaults…", "reset", canReset));
  p.append(two);
  if (card._confirm) {
    const undo = card._confirm === "undo", c = el("div", "r-conf" + (undo ? "" : " r-hot")), row = el("div", "r-row");
    c.setAttribute("role", "group"); c.setAttribute("aria-label", undo ? "Confirm undo" : "Confirm reset");
    c.append(el("span", null, undo ? "Put back the setup from before the last change or reset?" : "Reset every key, page and setting of the remote to the defaults? Undo last change brings your setup back."));
    const go = el("button", "r-k " + (undo ? "r-pri" : "r-danger"), card._busy ? "Working…" : undo ? "Undo change" : "Reset to defaults"), no = el("button", "r-k", "Cancel");
    go.dataset.f = "cf-go"; no.dataset.f = "cf-no"; go.disabled = !!card._busy;
    no.onclick = () => { const f = undo ? "m-undo" : "m-reset"; card._confirm = null; card._focusNext = f; card._redraw(); };
    go.onclick = async () => {
      if (card._busy) return;
      card._busy = true; go.textContent = "Working…"; go.disabled = true;
      let msgs;
      try {
        if (ok) await rs.run(undo ? "undo_reset" : "reset");
        else await card._hass.callService("astrion_remote", undo ? fallback.undo : fallback.reset, {});
        msgs = {ok: undo ? "The last change is undone." : "Reset to defaults. Undo last change brings your setup back."};
      } catch (e) { msgs = {fail: (undo ? "Not undone: " : "Not reset: ") + rsErrText(e)}; }
      card._busy = false; card._confirm = null; card._msgs = msgs; card._focusNext = undo ? "m-undo" : "m-reset"; card._redraw();
    };
    c.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); no.click(); } });
    row.append(go, no); c.append(row); p.append(c);
  }
  const m = rsMsgList(card._msgs);
  if (m) p.append(m);
  if (!ok && !fallback.undo && !fallback.reset && rs && rs.st === "old") p.append(el("p", "r-note", "Undo and reset need Astrion Remote integration 0.6."));
}
