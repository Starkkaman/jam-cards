/* ---------- jam-attention: a row of count tiles, calm when all is well (Jam Control v2, 2026-11-17) ----------
   {type: custom:jam-attention, title? (the group's name for screen readers, default "Needs attention"), tiles: [{entity, name?,
    attribute?, format?: count|age, unit? (small word after the count), sub? (text under it), sub_entity? / sub_attribute?
    (a value under it, from the tile's entity or sub_entity), sub_format?: size|mb_gb, sub_unit?, thresholds?: {attention?, alert?}
    (count: value >= n; age: hours >= n), tone?: attention|alert|calm (a fixed tone for any non-zero value), zero_text?
    (default "All clear"), navigation_path? | tap_action?}]}
   Ported from ../jam-home/preview/proto/jam-attention.js (approved in the control-v2 rounds 6 + 7); its keys still work:
   `items` (= tiles), per tile `attention` / `alert` (= thresholds), `age: {attention_h, alert_h}` (= format: age +
   thresholds in hours), `calm` (= zero_text).
   A tile is a button: a Plex Mono label, the count in Jost (a small unit beside it) and an optional sub line; a › mark top
   right when it does something. Tones: 0 = calm (a hollow dot and "All clear" in dim, no colour); a value under the
   attention threshold = plain; attention = the ochre left edge + an ochre-tinted hairline; alert = the red left edge + a red
   edge. format: age reads a timestamp state as a short relative time ("10 h ago"; core of jam-panel's jpAgo) and redraws
   every minute while attached. Offline (unavailable / missing) = a dashed hollow tile and the word Offline in the alert
   text colour; unknown = "—" in dim. Layout: auto-fit columns of at least 132px (seven tiles in one row from ~1000px), three
   per row in a card <= 600px wide (a phone). Tap: tap_action, else navigation_path, else more-info. */
const JA_TONES = new Set(["attention", "alert", "calm"]);
class JamAttention extends JamBase {
  validate(c) {
    const t = c.tiles || c.items;
    if (!Array.isArray(t) || !t.length) throw new Error("jam-attention: tiles is required");
    if (t.some(x => !x || typeof x !== "object" || !x.entity)) throw new Error("jam-attention: every tile needs an entity");
  }
  _tiles() { return (this._config.tiles || this._config.items).filter(t => t && t.entity); }
  watched() { return [...new Set(this._tiles().flatMap(t => (t.sub_entity ? [t.entity, t.sub_entity] : [t.entity])))]; }
  _lang() { const h = this._hass; return (h && h.locale && h.locale.language) || (h && h.language) || undefined; }
  _age(t) { return t.format === "age" || (t.format == null && !!t.age); }
  connectedCallback() {
    super.connectedCallback();
    clearInterval(this._tick);
    // age tiles: "10 h ago" moves on without a state change; redraw once a minute while on the page (released on detach)
    if (this._config && this._tiles().some(t => this._age(t))) this._tick = setInterval(() => { if (this._hass) { this._sig = null; this._render(false); } }, 60e3);
  }
  disconnectedCallback() { clearInterval(this._tick); this._tick = null; super.disconnectedCallback(); }
  css() { return `
    .host{container-type:inline-size}
    .wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px}
    .t{position:relative;box-sizing:border-box;width:100%;display:grid;align-content:start;gap:4px;min-height:96px;padding:12px 12px 12px 16px;text-align:left;
      background:var(--slab);border:1px solid var(--line);border-radius:12px;font-family:var(--body);color:var(--fg);min-width:0}
    .t.act{cursor:pointer}
    .t:focus-visible{outline:2px solid var(--fg);outline-offset:2px}
    .t::before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:5px;border-radius:0 3px 3px 0;background:transparent}
    .lb{font:500 12px/1.25 var(--cmono,"IBM Plex Mono",ui-monospace,monospace);letter-spacing:.12em;text-transform:uppercase;color:var(--dim);padding-right:12px;overflow-wrap:anywhere}
    .v{font:400 28px/1.05 var(--body);font-variant-numeric:tabular-nums;display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;min-width:0;overflow-wrap:anywhere}
    .v small{font-size:15px;color:var(--dim)}
    .s{font:400 13px/1.3 var(--body);color:var(--dim);overflow-wrap:anywhere}
    .calm .v,.unk .v{font-size:17px;color:var(--dim);padding-top:6px;flex-wrap:nowrap}
    .calm .v::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--dim);align-self:center}
    .attention::before{background:var(--ochre)}
    .attention{border-color:color-mix(in srgb,var(--ochre) 55%,var(--line))}
    .alert::before{background:var(--red)}
    .alert{border-color:var(--red);box-shadow:inset 0 0 0 1px var(--red)}
    .offline{background:transparent;border:1.5px dashed var(--dim)}
    .offline .v{font-size:17px;color:var(--alert-text);padding-top:6px}
    .go{position:absolute;right:10px;top:10px;font:500 12px/1.25 var(--cmono,"IBM Plex Mono",ui-monospace,monospace);color:var(--dim)}
    @container (max-width:600px){
      .wrap{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
      .t{min-height:76px;padding:10px 8px 10px 12px}
      .lb{letter-spacing:.06em}
      .v{font-size:24px}
      .calm .v,.unk .v,.offline .v{font-size:15px;padding-top:2px}
      .v small{font-size:13px}
    }`; }
  /* -> {tone: calm|ok|attention|alert|offline|unknown, text, unit} for one tile. */
  _read(t) {
    const s = stateObj(this._hass, t.entity);
    if (!s || s.state === "unavailable") return {tone: "offline", text: OFFLINE};
    const raw = t.attribute ? s.attributes[t.attribute] : s.state;
    if (raw == null || raw === "unknown" || raw === "") return {tone: "unknown", text: "—"};
    const th = t.thresholds || {}, A = th.attention != null ? th.attention : t.attention, L = th.alert != null ? th.alert : t.alert;
    if (this._age(t)) {
      const ms = Date.parse(String(raw));
      if (isNaN(ms)) return {tone: "ok", text: String(raw)};
      const hrs = (Date.now() - ms) / 3600e3, age = t.age || {};
      const aH = A != null ? A : age.attention_h, lH = L != null ? L : age.alert_h;
      const tone = JA_TONES.has(t.tone) && t.tone !== "calm" ? t.tone : lH != null && hrs >= +lH ? "alert" : aH != null && hrs >= +aH ? "attention" : "ok";
      return {tone, text: jpAgo(ms, this._lang())};
    }
    const n = typeof raw === "number" ? raw : Number(String(raw).trim());
    if (String(raw).trim() === "" || !isFinite(n)) return {tone: "ok", text: String(raw)};
    if (n === 0) return {tone: "calm", text: t.zero_text || t.calm || "All clear"};
    const tone = JA_TONES.has(t.tone) ? (t.tone === "calm" ? "ok" : t.tone)
      : L != null && n >= +L ? "alert" : n >= (A != null ? +A : 1) ? "attention" : "ok";
    return {tone, text: String(+n.toFixed(2)), unit: t.unit};
  }
  /* The sub line: a fixed text, or a value of sub_entity / the tile's entity (sub_attribute), sized with sub_format. */
  _sub(t) {
    if (t.sub != null && t.sub !== "") return String(t.sub);
    if (!t.sub_entity && !t.sub_attribute) return "";
    const s = stateObj(this._hass, t.sub_entity || t.entity);
    if (!s) return "";
    const v = t.sub_attribute ? s.attributes[t.sub_attribute] : s.state;
    if (v == null || UNAVAILABLE.has(String(v))) return "";
    const fmt = t.sub_format, n = Number(v);
    if ((fmt === "size" || fmt === "mb_gb") && isFinite(n)) {
      const unit = fmt === "mb_gb" ? "MB" : t.sub_unit || (!t.sub_attribute && s.attributes.unit_of_measurement) || "MB";
      return jaSize(n, unit);
    }
    const u = !t.sub_attribute && s.attributes.unit_of_measurement;
    return u ? `${v} ${u}` : String(v);
  }
  render(b) {
    const c = this._config, h = this._hass;
    const wrap = el("div", "wrap");
    wrap.setAttribute("role", "group"); wrap.setAttribute("aria-label", c.title || "Needs attention");
    for (const t of this._tiles()) {
      const r = this._read(t), name = t.name || friendly(h, t.entity), sub = this._sub(t);
      const act = t.tap_action || (t.navigation_path ? {action: "navigate", navigation_path: t.navigation_path} : {action: "more-info"});
      const tile = el(act.action === "none" ? "div" : "button", "t " + r.tone); // tap_action none: a plain tile, no control
      if (act.action !== "none") tile.type = "button";
      tile.dataset.tone = r.tone; tile.dataset.entity = t.entity;
      const v = el("div", "v num", r.text);
      if (r.unit) v.append(el("small", "", r.unit));
      tile.append(el("div", "lb", name), v);
      if (sub) tile.append(el("div", "s num", sub));
      if (act.action !== "none") {
        tile.classList.add("act");
        const go = el("span", "go", "›"); go.setAttribute("aria-hidden", "true"); tile.append(go);
        bindActions(tile, () => this._hass, {tap_action: act}, t.entity);
      }
      tile.setAttribute("aria-label", `${name}: ${r.text}${r.unit ? " " + r.unit : ""}${sub ? ", " + sub : ""}`);
      wrap.append(tile);
    }
    b.append(wrap);
  }
  getCardSize() { return 2; }
  getGridOptions() { return {columns: "full", rows: "auto"}; }
}
/* A size in its largest unit >= 1: 2400 MB -> "2.4 GB" (decimal units; KiB / MiB / GiB stay binary). */
function jaSize(n, unit) {
  const U = ["B", "kB", "MB", "GB", "TB"], BI = ["B", "KiB", "MiB", "GiB", "TiB"], u = String(unit || "MB");
  const bin = BI.indexOf(u) > 0, list = bin ? BI : U, f = bin ? 1024 : 1000;
  let i = list.findIndex(x => x.toLowerCase() === u.toLowerCase()), v = n;
  if (i < 0) return `${n} ${u}`;
  while (Math.abs(v) >= f && i < list.length - 1) { v /= f; i++; }
  return `${Math.abs(v) >= 10 ? Math.round(v) : +v.toFixed(1)} ${list[i]}`;
}
register("jam-attention", JamAttention, "Jam Attention", "A row of count tiles: calm when zero, ochre or red edge when something needs attention.");
