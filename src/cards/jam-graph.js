/* ---------- jam-graph: history chart from the recorder (line / step / bars), 1-5 series ----------
   {type: custom:jam-graph, title?, entities: [id | {entity, name?, color? (1.1.0: a CSS colour for this series, e.g.
    "var(--fg)"; default --s1..--s5 in order)}] (1-5), hours_to_show? (24), style?: line|step|bars,
    show_current? (true), min?, max?, refresh_minutes? (5), height? (1.1.0: the plot's px, default 140 / 170 with several
    series), accent? (loading placeholder only),
    Range options (round 7 of the control room, Isaac: outside temperature / humidity "with high and low ranges included"; PM2.5
    with the WHO guide):
    overlay?: id | {entity, name?, color?} | a list of them (1-3): extra series drawn dashed, in the same history call,
      each with its own legend entry (a dashed mark) and tooltip row, e.g. the house's average on the outside graph;
      bars cards draw an overlay as a line. Default colour: the series colour after the entities'.
    range?: true | {hours?}: a band between the low and the high of the first entity over the window (or its last
      `hours`), a dashed line at each, labelled "High 59.4° · 1:06 PM" / "Low 44.5° · 4:46 AM" from the raw history (no
      bucket means). A range card leaves out the y axis (the labels carry the scale); the domain gets room for the labels.
    guide? (alias guides): {value, label?, color?} | a list (1-4): a dashed horizontal reference line, labelled at the
      left (label, else the value and unit), e.g. [{value: 15, label: "WHO 15 µg/m³"}]; inside the domain unless min / max
      cut it off.
    footer?: {weather: weather.x, show?: [high_low, rain, humidity] (default [high_low, rain])}: today's daily forecast
      (weather.get_forecasts, type daily, refetched with the history) under the plot: "Today 59° / 42° · rain 80 %";
      humidity alone reads "Today 76 %". Nothing known = no footer.
    show_value?: true: the first entity's current value at the top right in the compact Hi-Fi size (round 7), title
      at the left; on a several-series card too (its legend stays).
    Titles keep their units' case (µg/m³ in "PM2.5 · µg/m³"): the series units and common mixed-case units in a
    title are wrapped like keepUnit does.}
   Axis text: --jam-graph-ax (a look may set it, 12px by default); the margins follow it.
   One history/history_during_period WS call for all entities. Numeric states only, unavailable dropped, ≤240 points per
   series (bucket mean; bars = time-weighted mean per hour). Refetch every refresh_minutes and when a watched state changes,
   at most once a minute for the same query. One y-axis, series colours --s1..--s5 in order, text never in series colour.
   Config errors (e.g. a 6th series) render in the card instead of throwing. Current value of an unavailable / unknown /
   non-numeric entity = "—" in --dim, no unit. */
const JAM_GRAPH_MAX_PTS = 240, JAM_GRAPH_GAP = 60e3, JAM_GRAPH_NS = "http://www.w3.org/2000/svg";
const JAM_GRAPH_STYLES = ["line", "step", "bars"];
/* HA time format (hass.locale.time_format): "12" | "24" force it; "language" lets Intl decide for hass.locale.language,
   "system" for the browser default. Returns {loc, h12} for toLocaleTimeString(loc, {hour12: h12}). */
function jamGraphTime(h) {
  const l = h && h.locale, tf = l && l.time_format;
  const loc = tf === "system" ? undefined : (l && l.language) || (h && h.language) || undefined;
  if (tf === "12" || tf === "24") return {loc, h12: tf === "12"};
  let h12;
  try { const o = new Intl.DateTimeFormat(loc, {hour: "numeric"}).resolvedOptions(); h12 = o.hourCycle ? /h1[12]/.test(o.hourCycle) : o.hour12; } catch (e) { h12 = undefined; }
  return {loc, h12};
}
/* Mixed-case units a title may carry besides its series' own (matched as whole words, µ / μ alike). */
const JAM_GRAPH_UNITS = ["µg/m³", "mg/m³", "ppm", "ppb", "kWh", "Wh", "kW", "hPa", "inHg", "mph", "km/h", "m/s", "mm", "dB"];
const JAM_GRAPH_FOOT = ["high_low", "rain", "humidity"];
/* A title node (div.label) whose units keep their case: each whole-word unit -> <span class="unit"> (core's keepUnit does a
   trailing unit; a graph title carries one in the middle too: "PM2.5 · µg/m³ · 24 h"). textContent stays the title. */
function jamGraphTitle(text, units) {
  const node = el("div", "label"), t = String(text), mu = s => s.replace(/µ/g, "μ"), T = mu(t), marks = [];
  const us = [...new Set(units.filter(u => typeof u === "string" && u.trim()).map(u => mu(u.trim())))].sort((a, b) => b.length - a.length);
  for (const u of us) {
    for (let i = T.indexOf(u); i >= 0; i = T.indexOf(u, i + u.length)) {
      const a = T[i - 1], b = T[i + u.length];
      if ((i === 0 || /[\s·(\d]/.test(a)) && (b === undefined || /[\s·),.:;]/.test(b)) && !marks.some(m => i < m[0] + m[1] && m[0] < i + u.length)) marks.push([i, u.length]);
    }
  }
  if (!marks.length) { node.textContent = t; return node; }
  marks.sort((a, b) => a[0] - b[0]);
  let p = 0;
  for (const [i, n] of marks) { if (i > p) node.append(t.slice(p, i)); node.append(el("span", "unit", t.slice(i, i + n))); p = i + n; }
  if (p < t.length) node.append(t.slice(p));
  return node;
}
/* A series item (string | {entity, name?, color?}) -> {entity, name, color} or null. */
function jamGraphItem(x) {
  const id = typeof x === "string" ? x : x && x.entity;
  if (typeof id !== "string" || !id.includes(".")) return null;
  return {entity: id, name: typeof x === "object" ? x.name : undefined, color: typeof x === "object" && typeof x.color === "string" && x.color ? x.color : undefined};
}
function jamGraphSvg(tag, attrs, cls) {
  const e = document.createElementNS(JAM_GRAPH_NS, tag);
  if (cls) e.setAttribute("class", cls);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  return e;
}
class JamGraph extends JamBase {
  constructor() { super(); this._tok = 0; this._last = 0; this._lastQ = null; this._data = null; this._hover = null; }
  /* Never throws: a broken config renders as an in-card error (one bad card must not break a dashboard). */
  validate(c) {
    this._err = null; this._ents = []; this._ovs = []; this._range = null; this._guides = []; this._foot = null;
    const list = c.entities;
    if (!Array.isArray(list) || !list.length) { this._err = "entities: list 1-5 sensors"; return; }
    if (list.length > 5) { this._err = `${list.length} series: max 5 — fold into fewer series`; return; }
    for (const x of list) {
      const it = jamGraphItem(x);
      if (!it) { this._err = "entities: each item is an entity id or {entity, name}"; return; }
      this._ents.push(it);
    }
    if (c.style !== undefined && !JAM_GRAPH_STYLES.includes(c.style)) { this._err = "style: line, step or bars"; return; }
    if (c.hours_to_show !== undefined && !(+c.hours_to_show > 0)) { this._err = "hours_to_show: a positive number"; return; }
    const many = v => v === undefined || v === null ? [] : Array.isArray(v) ? v : [v];
    const ov = many(c.overlay);
    if (ov.length > 3) { this._err = `overlay: ${ov.length} series, max 3`; return; }
    for (const x of ov) {
      const it = jamGraphItem(x);
      if (!it) { this._err = "overlay: an entity id or {entity, name, color} (or a list of them)"; return; }
      this._ovs.push(it);
    }
    if (c.range !== undefined && c.range !== null && c.range !== false) {
      const r = c.range;
      if (r !== true && !(typeof r === "object" && !Array.isArray(r) && (r.hours === undefined || +r.hours > 0))) { this._err = "range: true or {hours: a positive number}"; return; }
      this._range = {hours: r !== true && r.hours !== undefined ? +r.hours : null};
    }
    const gd = many(c.guide !== undefined ? c.guide : c.guides);
    if (gd.length > 4) { this._err = `guide: ${gd.length} lines, max 4`; return; }
    for (const x of gd) {
      const v = x && typeof x === "object" ? x.value : x;
      if (v === undefined || v === null || v === "" || typeof v === "boolean" || !isFinite(+v)) { this._err = "guide: {value: a number, label?} (or a list of them)"; return; }
      this._guides.push({value: +v, label: x && typeof x === "object" && x.label != null ? String(x.label) : "", color: x && typeof x.color === "string" && x.color ? x.color : ""});
    }
    if (c.footer !== undefined && c.footer !== null && c.footer !== false) {
      const f = c.footer, w = f && typeof f === "object" ? f.weather : null, show = f && f.show !== undefined ? many(f.show) : ["high_low", "rain"];
      if (typeof w !== "string" || !w.startsWith("weather.")) { this._err = "footer: {weather: weather.x, show?: [high_low, rain, humidity]}"; return; }
      if (!show.length || show.some(s => !JAM_GRAPH_FOOT.includes(s))) { this._err = "footer show: high_low, rain and / or humidity"; return; }
      this._foot = {weather: w, show: JAM_GRAPH_FOOT.filter(s => show.includes(s))};
    }
  }
  setConfig(c) {
    super.setConfig(c);
    // the query: entities, window, style (+ overlays, the range's span and the footer's weather when set: older configs keep their key)
    const ext = this._err ? [] : [this._ovs.map(e => e.entity), this._range ? this._rangeHours() : null, this._foot ? this._foot.weather : null];
    const q = this._err ? null : JSON.stringify([this._ents.map(e => e.entity), this._hours(), this._style(), ...(ext.some(x => x !== null && !(Array.isArray(x) && !x.length)) ? ext : [])]);
    if (q !== this._q) { this._q = q; this._data = null; this._fc = null; this._tok++; this._render(false); }
    if (this.isConnected) { this._arm(); this._kick(); }
  }
  set hass(h) {
    const first = !this._hass, before = this._sig;
    // The time format only changes with hass.locale (a new object): no Intl lookup on every state change.
    if (this._tf === undefined || !h || h.locale !== this._loc || h.language !== this._lng) { this._loc = h && h.locale; this._lng = h && h.language; this._tfNew = JSON.stringify(jamGraphTime(h)); }
    const tf = this._tfNew;
    super.hass = h;
    if (!first && tf !== this._tf && this._sig === before) this._render(false); /* time format changed: redraw the labels */
    this._tf = tf;
    if (first || this._sig !== before) this._kick(); /* a watched state changed: refetch (throttled) */
  }
  /* toLocaleTimeString(…) for axis + tooltip, following hass.locale.time_format. */
  _time(t) { const f = jamGraphTime(this._hass); return new Date(t).toLocaleTimeString(f.loc, {hour: f.h12 ? "numeric" : "2-digit", minute: "2-digit", hour12: f.h12}); }
  get hass() { return super.hass; }
  watched() { return this._err ? [] : [...this._ents, ...this._ovs].map(e => e.entity); }
  _hours() { return +this._config.hours_to_show > 0 ? +this._config.hours_to_show : 24; }
  _rangeHours() { return this._range && this._range.hours ? Math.min(this._range.hours, this._hours()) : this._hours(); }
  _style() { return this._config.style || "line"; }
  connectedCallback() {
    super.connectedCallback();
    if (!this._ro && window.ResizeObserver) this._ro = new ResizeObserver(() => { if (this._plot && Math.round(this._plot.clientWidth) !== this._w) this._draw(); });
    if (this._ro) this._ro.observe(this);
    this._arm();
    if (!this._data || Date.now() - this._last > this._every()) this._kick();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._iv); this._iv = null;
    clearTimeout(this._pending); this._pending = null;
    if (this._ro) this._ro.disconnect();
  }
  _every() { return Math.max(1, +this._config.refresh_minutes || 5) * 60e3; }
  _arm() {
    clearInterval(this._iv); this._iv = null;
    if (this._config && !this._err) this._iv = setInterval(() => this._kick(), this._every());
  }
  /* Fetch now, or once the one-minute gap since the last fetch of the same query has passed (coalesced). */
  _kick() {
    if (!this._hass || !this._config || this._err || !this.isConnected) return;
    const wait = this._q === this._lastQ ? this._last + JAM_GRAPH_GAP - Date.now() : 0;
    if (wait <= 0) { clearTimeout(this._pending); this._pending = null; this._fetch(); return; }
    if (!this._pending) this._pending = setTimeout(() => { this._pending = null; this._kick(); }, wait);
  }
  async _fetch() {
    const ids = this._ents.map(e => e.entity), ovs = this._ovs.map(e => e.entity), tok = ++this._tok, style = this._style();
    const t1 = Date.now(), t0 = t1 - this._hours() * 3600e3;
    this._last = t1; this._lastQ = this._q;
    if (this._foot) this._forecast(tok);
    let res;
    try {
      if (typeof this._hass.callWS !== "function") throw new Error("no callWS");
      res = await this._hass.callWS({type: "history/history_during_period", start_time: new Date(t0).toISOString(), end_time: new Date(t1).toISOString(),
        entity_ids: [...new Set([...ids, ...ovs])], minimal_response: true, no_attributes: true, significant_changes_only: false});
    } catch (e) { res = null; }
    if (tok !== this._tok) return; /* config changed meanwhile */
    const ovStyle = style === "bars" ? "line" : style;
    this._data = {t0, t1, o: JamGraph.origin(t0), series: ids.map(id => JamGraph.prep(res && res[id], t0, t1, style, this._hours())),
      ovStyle, ov: ovs.map(id => JamGraph.prep(res && res[id], t0, t1, ovStyle, this._hours())),
      range: this._range ? JamGraph.extremes(JamGraph.raw(res && res[ids[0]], t0, t1), Math.max(t0, t1 - this._rangeHours() * 3600e3), t1) : null};
    this._render(false);
  }
  /* Today's daily forecast for the footer: weather.get_forecasts (type daily) as a response action over callWS (any user
     may call it). A failure keeps the last answer (none at first: no footer). */
  async _forecast(tok) {
    const w = this._foot.weather;
    let f = null;
    try {
      const r = await this._hass.callWS({type: "call_service", domain: "weather", service: "get_forecasts", service_data: {type: "daily"}, target: {entity_id: w}, return_response: true});
      const list = r && r.response && r.response[w] && r.response[w].forecast;
      if (Array.isArray(list) && list.length) {
        const d = new Date(), key = x => { const t = new Date(x.datetime); return isFinite(+t) ? t.toDateString() : ""; };
        f = list.find(x => key(x) === d.toDateString()) || list[0];
      }
    } catch (e) { f = undefined; }
    if (tok !== this._tok || !this._foot || this._foot.weather !== w) return;
    if (f !== undefined) { this._fc = f; this._render(false); }
  }
  /* History rows -> [[ms, value]] sorted, numeric only, clamped to [t0, t1] (unavailable / non-numeric dropped). */
  static raw(rows, t0, t1) {
    const raw = [];
    for (const r of Array.isArray(rows) ? rows : []) {
      const s = r.s !== undefined ? r.s : r.state;
      if (typeof s !== "string" || s.trim() === "" || UNAVAILABLE.has(s)) continue;
      const v = Number(s);
      if (!isFinite(v)) continue;
      const ts = r.lu != null ? r.lu * 1000 : r.lc != null ? r.lc * 1000 : Date.parse(r.last_updated || r.last_changed);
      if (!isFinite(ts)) continue;
      raw.push([Math.min(t1, Math.max(t0, ts)), v]);
    }
    return raw.sort((a, b) => a[0] - b[0]);
  }
  /* Low and high of raw points over [from, to]: the value held at `from` counts (at `from`); ties keep the earliest.
     -> {from, to, lo: [ms, v], hi: [ms, v]} or null. */
  static extremes(raw, from, to) {
    let lo = null, hi = null, held = null;
    for (const p of raw) {
      if (p[0] < from) { held = p; continue; }
      if (p[0] > to) break;
      if (!lo || p[1] < lo[1]) lo = p;
      if (!hi || p[1] > hi[1]) hi = p;
    }
    if (held) { const h = [from, held[1]]; if (!lo || h[1] <= lo[1]) lo = h; if (!hi || h[1] >= hi[1]) hi = h; }
    return lo && hi ? {from, to, lo, hi} : null;
  }
  /* History rows -> [[ms, value]] sorted, numeric only, clamped to [t0, t1]; downsampled to ≤240 points. Line/step get a
     final point at t1 (the state holds until now); bars get one time-weighted mean per clock hour (null where nothing known). */
  static prep(rows, t0, t1, style, hours) {
    const raw = JamGraph.raw(rows, t0, t1);
    if (!raw.length) return [];
    if (style === "bars") {
      const per = JamGraph.per(hours), o = JamGraph.origin(t0), n = Math.max(1, Math.ceil((t1 - o) / per));
      const sum = new Array(n).fill(0), cov = new Array(n).fill(0);
      for (let j = 0; j < raw.length; j++) {
        let a = raw[j][0]; const b = j + 1 < raw.length ? raw[j + 1][0] : t1, v = raw[j][1];
        while (a < b) {
          const i = Math.min(n - 1, Math.floor((a - o) / per)), e = Math.min(b, o + (i + 1) * per);
          if (e <= a) break;
          sum[i] += v * (e - a); cov[i] += e - a; a = e;
        }
      }
      return sum.map((s, i) => [o + i * per, cov[i] ? s / cov[i] : null]);
    }
    let pts = raw;
    const cap = JAM_GRAPH_MAX_PTS - 1;
    if (raw.length > cap) {
      const w = (t1 - t0) / cap, acc = new Map();
      for (const [t, v] of raw) {
        const i = Math.min(cap - 1, Math.floor((t - t0) / w));
        const b = acc.get(i) || {n: 0, t: 0, v: 0, first: t};
        b.n++; b.t += t; b.v += v; acc.set(i, b);
      }
      pts = [...acc.values()].map(b => [style === "step" ? b.first : b.t / b.n, b.v / b.n]);
    }
    if (pts[pts.length - 1][0] < t1) pts = [...pts, [t1, pts[pts.length - 1][1]]];
    return pts;
  }
  /* Bars: bucket size (whole hours, ≤240 buckets) and origin (the local clock hour at or before the window start). */
  static per(hours) { return Math.max(1, Math.ceil((hours + 1) / JAM_GRAPH_MAX_PTS)) * 3600e3; }
  static origin(t0) { const o = new Date(t0); o.setMinutes(0, 0, 0); return +o; }
  /* Value of a series at time t: held (step), interpolated (line) or the bucket mean (bars). */
  static at(pts, t, style, o, per) {
    if (!pts.length) return null;
    if (style === "bars") { const i = Math.floor((t - o) / per); return pts[i] ? pts[i][1] : null; }
    if (t < pts[0][0]) return null;
    let lo = 0, hi = pts.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (pts[m][0] <= t) lo = m; else hi = m - 1; }
    const a = pts[lo], b = pts[lo + 1];
    if (style === "step" || !b || b[0] === a[0]) return a[1];
    return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
  }
  /* 3-4 nice ticks covering [lo, hi]. fixLo/fixHi (configured min/max) keep that end as the domain edge. */
  static ticks(lo, hi, fixLo, fixHi) {
    if (!(hi > lo)) { const d = Math.abs(lo) * .05 || 1; if (!fixLo) lo -= d; if (!fixHi) hi += d; if (!(hi > lo)) hi = lo + 2 * d; }
    const raw = (hi - lo) / 3, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    let step = mag * 10;
    for (const m of [1, 2, 2.5, 5, 10]) {
      const s = m * mag, n = Math.round(Math.ceil(hi / s - 1e-9) - Math.floor(lo / s + 1e-9)) + 1;
      if (n <= 4) { step = s; break; }
    }
    const a = (fixLo ? Math.ceil(lo / step - 1e-9) : Math.floor(lo / step + 1e-9)) * step;
    const b = (fixHi ? Math.floor(hi / step + 1e-9) : Math.ceil(hi / step - 1e-9)) * step;
    const ticks = [];
    for (let v = a; v <= b + step * 1e-6; v += step) ticks.push(+v.toPrecision(12));
    const dec = Math.min(3, ((String(+step.toPrecision(6)).split(".")[1]) || "").length);
    return {lo: fixLo ? lo : a, hi: fixHi ? hi : b, ticks, dec};
  }
  _lang() { const h = this._hass; return (h && h.locale && h.locale.language) || (h && h.language) || undefined; }
  /* raw (show_value): without a display precision the state's own decimals, up to the magnitude rule ("72" stays 72) */
  _num(id, v, raw) {
    const e = this._hass && this._hass.entities && this._hass.entities[id];
    const p = e && typeof e.display_precision === "number" ? e.display_precision : null;
    let d = p !== null ? p : Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
    if (p === null && typeof raw === "string") d = Math.min(d, (raw.trim().split(".")[1] || "").length);
    return v.toLocaleString(this._lang(), {minimumFractionDigits: d, maximumFractionDigits: d});
  }
  _unit(id) { const s = stateObj(this._hass, id); return (s && s.attributes.unit_of_measurement) || ""; }
  _name(e) { return e.name || friendly(this._hass, e.entity); }
  _col(i) { const e = this._ents[i]; return (e && e.color) || `var(--s${i + 1})`; }
  /* an overlay's colour: its own, else the series colour after the entities' (wrapping at --s5) */
  _ocol(j) { const e = this._ovs[j]; return (e && e.color) || `var(--s${(this._ents.length + j) % 5 + 1})`; }
  /* A range / guide label value: the display precision, else no trailing zeros ("59.4°", "96 %", "15 µg/m³"); a degree
     unit hugs the number and drops its letter. */
  _short(id, v) {
    const e = this._hass && this._hass.entities && this._hass.entities[id], u = this._unit(id);
    const p = e && typeof e.display_precision === "number" ? e.display_precision : null;
    const d = p !== null ? p : Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
    const n = v.toLocaleString(this._lang(), {minimumFractionDigits: p !== null ? p : 0, maximumFractionDigits: d});
    return u ? (u.startsWith("°") ? n + "°" : `${n} ${u}`) : n;
  }
  /* range label time: the clock time, with the weekday when the range spans more than a day */
  _when(t) { return (this._rangeHours() > 24 ? new Date(t).toLocaleDateString(this._lang(), {weekday: "short"}) + " " : "") + this._time(t); }
  /* The axis text size (px): --jam-graph-ax on the card (a look's), else 12. */
  _axPx() { try { const v = parseFloat(getComputedStyle(this).getPropertyValue("--jam-graph-ax")); return v >= 8 && v <= 40 ? v : 12; } catch (e) { return 12; } }
  css() { return `
    .g{display:grid;gap:10px}
    .top{display:flex;justify-content:space-between;align-items:flex-end;gap:6px 14px;flex-wrap:wrap;min-width:0}
    .top .label{overflow-wrap:anywhere}
    .cur{font-family:var(--num-font);font-weight:var(--disp-w);font-size:calc(3rem * var(--num-scale));line-height:calc(.86 * var(--disp-lead));letter-spacing:var(--jam-display-track,-.005em);cursor:pointer;white-space:nowrap}
    .cur.none{color:var(--dim)}
    .cur small{font:600 .9rem/1 var(--body);letter-spacing:.06em;color:var(--dim);margin-left:4px}
    .one{display:grid;gap:6px;min-width:0}
    .lg{display:flex;flex-wrap:wrap;gap:6px 14px}
    .lg button{display:inline-flex;align-items:center;gap:6px;font:var(--lbl-w) max(12px,.7rem)/1.2 var(--body);letter-spacing:calc(.12em * var(--lbl-track));text-transform:var(--lbl-case);color:var(--dim);max-width:100%}
    .lg button{position:relative} /* 44px hit area (audit 2026-11-03: the legend was a 13px target) */
    .lg button::after{content:"";position:absolute;left:0;right:0;top:50%;height:max(100%,44px);transform:translateY(-50%)}
    .lg .v{color:var(--fg);letter-spacing:calc(.04em * var(--lbl-track))}
    .sq{display:inline-block;width:10px;height:10px;flex:none;background:var(--c)}
    .plot{position:relative;min-width:0;outline:none}
    .plot:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
    .plot svg{display:block;width:100%;touch-action:pan-y}
    .ax{font:500 var(--jam-graph-ax,max(12px,.72rem)) var(--body);fill:var(--dim)}
    .rule{stroke:var(--line);stroke-width:1;shape-rendering:crispEdges}
    .ln{fill:none;stroke-width:3;stroke-linecap:square;stroke-linejoin:miter}
    .xh{stroke:var(--dim);stroke-width:1;shape-rendering:crispEdges}
    .mk{stroke:var(--slab);stroke-width:2}
    .empty{display:flex;align-items:center;justify-content:center}
    .empty .arm{--acc:var(--dim)}
    .tip{position:absolute;top:0;background:var(--slab2);color:var(--fg);padding:6px 9px;border:2px solid var(--line);
      pointer-events:none;font:500 max(12px,.74rem)/1.35 var(--body);display:grid;grid-template-columns:auto auto auto;gap:2px 8px;align-items:center;white-space:nowrap}
    .tip[hidden]{display:none}
    .tip .label{grid-column:1/-1}
    .tip .v{text-align:right;font-weight:600}
    .err{display:grid;gap:6px}
    .cur.val{font-size:calc(1.75rem * var(--num-scale));line-height:1}
    .cur.val small{font-size:max(12px,.82rem);margin-left:2px}
    .sq.dash{width:14px;height:0;background:none;border-top:2px dashed var(--c)}
    .band{fill-opacity:.14;stroke:none}
    .rl,.gd{stroke-width:1;stroke-dasharray:4 4;shape-rendering:crispEdges}
    .rl{stroke:var(--dim)}
    .ln.ov{stroke-dasharray:6 5;stroke-linecap:butt}
    .rlb,.gl{position:absolute;font:500 max(12px,.72rem)/1 var(--body);color:var(--dim);background:var(--slab);padding:1px 0 1px 4px;white-space:nowrap;pointer-events:none}
    .gl{padding:1px 4px 1px 0}
    .rlb b,.gl b{font-weight:600;color:var(--fg)}
    .ft{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--line)}
    .ft .fv{font:500 max(15px,.9rem)/1.3 var(--body);color:var(--fg)}`; }
  render(b) {
    const c = this._config, h = this._hass;
    this._plot = null;
    if (this._err) {
      const {root, face} = this.paper("error", {face: "err stripe s-alert"});
      face.append(el("div", "label", "Jam graph · config error"), el("div", "", this._err));
      b.append(root); return;
    }
    const {root, face} = this.paper(c.title || this._ents[0].entity, {face: "g"});
    const multi = this._ents.length > 1, show = c.show_current !== false, big = c.show_value === true, ovs = this._ovs;
    const units = [...this._ents, ...ovs].map(e => this._unit(e.entity)).concat(JAM_GRAPH_UNITS);
    /* the big current value of the first entity (single series: show_current; show_value: also on several series, compact) */
    const curOf = e => {
      const s = stateObj(h, e.entity);
      if (!s) return null;
      const v = Number(s.state), num = s.state !== "" && isFinite(v);
      const cur = el("button", "cur num" + (num ? "" : " none") + (big ? " val" : ""), num ? this._num(e.entity, v, big ? s.state : null) : "—");
      if (num && this._unit(e.entity)) cur.append(el("small", "", this._unit(e.entity)));
      cur.title = this._name(e); cur.onclick = () => moreInfo(this, e.entity);
      return cur;
    };
    /* a legend entry: series mark (an overlay's is dashed), name, current value (show_current; not beside the big one) */
    const entry = (e, col, dash, value) => {
      const s = stateObj(h, e.entity), btn = el("button");
      const sq = el("span", dash ? "sq dash" : "sq"); sq.style.setProperty("--c", col); sq.setAttribute("aria-hidden", "true");
      btn.append(sq, el("span", "", this._name(e)));
      if (value && s) {
        const v = Number(s.state);
        btn.append(keepUnit(el("span", "v num", s.state !== "" && isFinite(v) ? `${this._num(e.entity, v)}${this._unit(e.entity) ? " " + this._unit(e.entity) : ""}` : fmtState(h, s)), s));
      }
      btn.onclick = () => moreInfo(this, e.entity);
      return btn;
    };
    const legend = (list, first) => {
      const lg = el("div", "lg");
      list.forEach((e, i) => lg.append(entry(e, this._col(i), false, show && !(i === 0 && first))));
      ovs.forEach((e, j) => lg.append(entry(e, this._ocol(j), true, show)));
      return lg;
    };
    if (!multi) {
      const e = this._ents[0];
      const top = el("div", "top"), one = el("div", "one");
      one.append(jamGraphTitle(c.title || this._name(e), units));
      top.append(one);
      const cur = show || big ? curOf(e) : null;
      if (cur) top.append(cur);
      if (ovs.length) one.append(legend(this._ents, !!cur));
      face.append(top);
    } else {
      if (big) {
        const top = el("div", "top"), cur = curOf(this._ents[0]);
        top.append(jamGraphTitle(c.title || "", units));
        if (cur) top.append(cur);
        face.append(top);
      } else if (c.title) face.append(jamGraphTitle(c.title, units));
      face.append(legend(this._ents, false));
    }
    const H = +c.height > 0 ? Math.round(+c.height) : multi ? 170 : 140, plot = el("div", "plot");
    plot.style.height = H + "px";
    face.append(plot);
    const ft = this._footer();
    if (ft) face.append(ft);
    b.append(root);
    const d = this._data;
    if (!d) { plot.classList.add("empty"); plot.append(motif("empty", this, "jam-graph|" + this._q)); plot.setAttribute("aria-busy", "true"); return; }
    if (!d.series.some(s => s.some(p => p[1] !== null))) { plot.classList.add("empty"); plot.append(el("div", "label", "No data")); return; }
    this._plot = plot; this._H = H;
    plot.tabIndex = 0;
    plot.setAttribute("role", "img");
    const rg = d.range, id0 = this._ents[0].entity;
    plot.setAttribute("aria-label", `${c.title || this._ents.map(e => this._name(e)).join(", ")}: last ${this._hours()} h` +
      (rg ? `; high ${this._short(id0, rg.hi[1])} at ${this._when(rg.hi[0])}, low ${this._short(id0, rg.lo[1])} at ${this._when(rg.lo[0])}` : ""));
    plot.addEventListener("pointermove", e => this._point(e.clientX));
    plot.addEventListener("pointerdown", e => this._point(e.clientX));
    plot.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") this._hide(); });
    plot.addEventListener("blur", () => this._hide());
    plot.addEventListener("keydown", e => {
      const step = (d.t1 - d.t0) / 48;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const t = this._hover === null ? d.t1 : this._hover + (e.key === "ArrowLeft" ? -step : step);
        this._show(Math.min(d.t1, Math.max(d.t0, t)));
      } else if (e.key === "Escape") this._hide();
    });
    this._draw();
  }
  /* The forecast footer: "Today" + "59° / 42° · rain 80 %" (humidity alone: "76 %"), or null while nothing is known. */
  _footer() {
    const f = this._foot && this._fc;
    if (!f) return null;
    const n = v => v !== undefined && v !== null && v !== "" && isFinite(+v), r = v => Math.round(+v).toLocaleString(this._lang()), parts = [];
    for (const k of this._foot.show) {
      if (k === "high_low" && n(f.temperature)) parts.push(`${r(f.temperature)}°` + (n(f.templow) ? ` / ${r(f.templow)}°` : ""));
      if (k === "rain" && n(f.precipitation_probability)) parts.push(`rain ${r(f.precipitation_probability)} %`);
      if (k === "humidity" && n(f.humidity)) parts.push(this._foot.show.length > 1 ? `humidity ${r(f.humidity)} %` : `${r(f.humidity)} %`);
    }
    if (!parts.length) return null;
    const ft = el("div", "ft");
    ft.append(el("span", "label", "Today"), el("span", "fv num", parts.join(" · ")));
    return ft;
  }
  /* Geometry for the current width: margins, scales, bars bucket size. The domain covers the series, the overlays, the
     guides and the range; a range card has no y axis and keeps a label's height free above the high and below the low. */
  _geo() {
    const c = this._config, d = this._data, style = this._style(), W = this._w, H = this._H, rg = d.range;
    let lo = Infinity, hi = -Infinity;
    const take = v => { if (v !== null && isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } };
    for (const s of d.series) for (const p of s) take(p[1]);
    for (const s of d.ov || []) for (const p of s) take(p[1]);
    for (const gd of this._guides) take(gd.value);
    if (rg) { take(rg.lo[1]); take(rg.hi[1]); }
    if (style === "bars") { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    const num = v => v !== undefined && v !== null && v !== "" && isFinite(+v);
    const fixLo = num(c.min), fixHi = num(c.max);
    if (fixLo) lo = +c.min;
    if (fixHi) hi = +c.max;
    const fs = this._axPx(), mr = 4, mt = 8, mb = Math.round(fs + 8), L = Math.round(fs + 5); // L: a range / guide label's height
    let tk, ml;
    if (rg) {
      if (!(hi > lo)) { const dd = Math.abs(lo) * .05 || 1; if (!fixLo) lo -= dd; if (!fixHi) hi += dd; if (!(hi > lo)) hi = lo + 2 * dd; }
      const P = H - mt - mb;
      if (P > 3 * L) { const pad = (hi - lo) * L / (P - 2 * L); if (!fixLo) lo -= pad; if (!fixHi) hi += pad; }
      tk = {lo, hi, ticks: [], dec: 0}; ml = 4;
    } else {
      tk = JamGraph.ticks(lo, hi, fixLo, fixHi);
      ml = 8 + Math.max(...tk.ticks.map(v => v.toLocaleString(this._lang(), {minimumFractionDigits: tk.dec, maximumFractionDigits: tk.dec}).length)) * Math.round(fs * .75); // 9px a digit at 12px (type floor)
    }
    const fmt = v => v.toLocaleString(this._lang(), {minimumFractionDigits: tk.dec, maximumFractionDigits: tk.dec});
    const per = JamGraph.per(this._hours());
    const x = t => ml + (t - d.t0) / (d.t1 - d.t0) * (W - ml - mr);
    const y = v => mt + (tk.hi - Math.min(tk.hi, Math.max(tk.lo, v))) / (tk.hi - tk.lo) * (H - mt - mb);
    return {W, H, ml, mr, mt, mb, L, x, y, tk, fmt, per, style};
  }
  /* A line / step path through pts ([[ms, v]]) on the geometry g. */
  static path(pts, g, style) {
    let p = `M${g.x(pts[0][0]).toFixed(1)} ${g.y(pts[0][1]).toFixed(1)}`;
    for (let j = 1; j < pts.length; j++) {
      const xx = g.x(pts[j][0]).toFixed(1), yy = g.y(pts[j][1]).toFixed(1);
      p += style === "step" ? `H${xx}V${yy}` : `L${xx} ${yy}`;
    }
    if (pts.length === 1) p += `H${(g.x(pts[0][0]) + .1).toFixed(1)}`;
    return p;
  }
  _draw() {
    const plot = this._plot, d = this._data;
    if (!plot || !d) return;
    this._w = Math.round(plot.clientWidth);
    if (!this._w) return;
    const g = this._geo(), {W, H, ml, mr, mt, mb, L, x, y} = g, labels = [];
    const svg = jamGraphSvg("svg", {viewBox: `0 0 ${W} ${H}`, width: W, height: H, "aria-hidden": "true"});
    for (const v of g.tk.ticks) {
      const yy = Math.round(y(v)) + .5;
      svg.append(jamGraphSvg("line", {x1: ml, x2: W - mr, y1: yy, y2: yy}, "rule"));
      const t = jamGraphSvg("text", {x: ml - 8, y: yy, "text-anchor": "end", "dominant-baseline": "middle"}, "ax");
      t.textContent = g.fmt(v); svg.append(t);
    }
    /* x labels: 3-4 local-time marks (HH:00, or weekday for spans over two days). */
    const span = (d.t1 - d.t0) / 3600e3, xs = [1, 2, 3, 6, 12, 24, 48, 72, 168, 336].find(s => span / s <= 4) || 720;
    const m = new Date(d.t0); m.setMinutes(0, 0, 0);
    for (let k = 0; k < 800 && (xs < 24 ? m.getHours() % xs : m.getHours()) !== 0; k++) m.setHours(m.getHours() + 1);
    // a label is left out where it would touch the one before or stand past an edge (1.1.0: "6:00 PM12:00 AM" at 15px)
    const fs = this._axPx();
    let lastR = -Infinity;
    for (let k = 0; k < 8 && +m <= d.t1; k++, m.setHours(m.getHours() + xs)) {
      const xx = x(+m), txt = xs < 24 ? this._time(+m) : m.toLocaleDateString(this._lang(), {weekday: "short"}), half = txt.length * fs * .31 + 2;
      if (+m < d.t0 || xx - half < ml || xx + half > W - mr || xx - half < lastR + fs) continue;
      const t = jamGraphSvg("text", {x: xx, y: H - 4, "text-anchor": "middle"}, "ax");
      t.textContent = txt; lastR = xx + half;
      svg.append(t);
    }
    const id0 = this._ents[0].entity, top = H - mb;
    /* a label in the plot (HTML over the svg, on the paper colour): above its line, or below it where the top is near */
    const label = (cls, yy, at, below, parts) => {
      const s = el("span", cls);
      s.append(el("b", "", parts[0]));
      if (parts[1]) s.append(" · " + parts[1]);
      s.style.top = Math.round(below ? yy + 3 : yy - L + 2) + "px";
      s.style[at === "left" ? "left" : "right"] = (at === "left" ? ml + 4 : mr) + "px";
      labels.push(s); return s;
    };
    /* the range: the band from low to high over its span, a dashed line at each, "High 59.4° · 1:06 PM" / "Low …" */
    const rg = d.range;
    if (rg) {
      const col = this._col(0), x0 = x(rg.from), x1 = x(rg.to), yh = y(rg.hi[1]), yl = y(rg.lo[1]);
      svg.append(jamGraphSvg("rect", {x: x0.toFixed(1), y: yh.toFixed(1), width: Math.max(0, x1 - x0).toFixed(1), height: Math.max(0, yl - yh).toFixed(1), fill: col}, "band"));
      for (const yy of [yh, yl]) { const r = Math.round(yy) + .5; svg.append(jamGraphSvg("line", {x1: x0.toFixed(1), x2: x1.toFixed(1), y1: r, y2: r}, "rl")); }
      const hiBelow = yh - L < 0, loAbove = yl + L > top + 2;
      label("rlb hi", yh, "right", hiBelow, [`High ${this._short(id0, rg.hi[1])}`, this._when(rg.hi[0])]);
      // both labels pushed inside a band too thin for two: the low one goes to the left
      const lowAt = hiBelow && loAbove && yl - yh < 2 * L + 4 ? "left" : "right";
      label("rlb lo", yl, lowAt, !loAbove, [`Low ${this._short(id0, rg.lo[1])}`, this._when(rg.lo[0])]);
    }
    /* guides: a dashed reference line, labelled at the left (the label, else the value and unit) */
    for (const gd of this._guides) {
      if (gd.value < g.tk.lo || gd.value > g.tk.hi) continue;
      const yy = Math.round(y(gd.value)) + .5;
      svg.append(jamGraphSvg("line", {x1: ml, x2: W - mr, y1: yy, y2: yy, stroke: gd.color || "var(--dim)"}, "gd"));
      label("gl", yy, "left", yy - L < 0, [gd.label || this._short(id0, gd.value)]);
    }
    const n = d.series.length;
    /* overlays: dashed lines (under the series) */
    (d.ov || []).forEach((pts, j) => { if (pts.length) svg.append(jamGraphSvg("path", {d: JamGraph.path(pts, g, d.ovStyle), stroke: this._ocol(j), "data-ov": pts.length}, "ln ov")); });
    /* R10 hook: a look may draw the series itself (motif "graph": Pulsar's stacked ridge lines); it returns one y scale per
       series for the crosshair marks. Poster's motif returns null and the series are drawn here. */
    const own = motif("graph", this, svg, d, g);
    g.ys = own || null;
    if (!own) d.series.forEach((pts, i) => {
      const col = this._col(i);
      if (g.style === "bars") {
        const gp = jamGraphSvg("g", {fill: col, "data-n": pts.length}, "bars");
        const base = y(Math.min(g.tk.hi, Math.max(g.tk.lo, 0)));
        for (const [t, v] of pts) {
          if (v === null) continue;
          const x0 = x(Math.max(d.t0, t)), x1 = x(Math.min(d.t1, t + g.per)), bw = (x1 - x0 - 2) / n;
          if (bw <= 0) continue;
          const yv = y(v);
          gp.append(jamGraphSvg("rect", {x: (x0 + 1 + i * bw).toFixed(1), y: Math.min(yv, base).toFixed(1), width: bw.toFixed(1), height: Math.abs(base - yv).toFixed(1)}));
        }
        svg.append(gp); return;
      }
      if (!pts.length) return;
      svg.append(jamGraphSvg("path", {d: JamGraph.path(pts, g, g.style), stroke: col, "data-n": pts.length}, "ln"));
    });
    const xh = jamGraphSvg("g", {visibility: "hidden"}, "cross");
    xh.append(jamGraphSvg("line", {y1: mt, y2: H - mb}, "xh"));
    d.series.forEach((_, i) => xh.append(jamGraphSvg("rect", {width: 8, height: 8, fill: this._col(i)}, "mk")));
    (d.ov || []).forEach((_, j) => xh.append(jamGraphSvg("rect", {width: 8, height: 8, fill: this._ocol(j)}, "mk")));
    svg.append(xh);
    plot.textContent = "";
    plot.append(svg, ...labels);
    this._g = g; this._xh = xh;
    this._tip = el("div", "tip"); this._tip.hidden = true; this._tip.setAttribute("role", "status");
    plot.append(this._tip);
    if (this._hover !== null) this._show(this._hover);
  }
  _point(cx) {
    if (!this._g) return;
    const g = this._g, d = this._data, r = this._plot.getBoundingClientRect();
    const px = Math.min(g.W - g.mr, Math.max(g.ml, cx - r.left));
    this._show(d.t0 + (px - g.ml) / (g.W - g.ml - g.mr) * (d.t1 - d.t0));
  }
  _show(t) {
    const g = this._g, d = this._data;
    if (!g || !this._tip) return;
    if (g.style === "bars") { const a = d.o + Math.floor((t - d.o) / g.per) * g.per; t = (Math.max(d.t0, a) + Math.min(d.t1, a + g.per)) / 2; }
    this._hover = t;
    const xx = Math.round(g.x(t)) + .5;
    const line = this._xh.querySelector("line"); line.setAttribute("x1", xx); line.setAttribute("x2", xx);
    const tip = this._tip;
    tip.textContent = "";
    let when = this._time(t);
    if (g.style === "bars") { const a = d.o + Math.floor((t - d.o) / g.per) * g.per; when = `${this._time(a)}–${this._time(Math.min(d.t1, a + g.per))}`; }
    tip.append(el("div", "label num", when));
    const marks = this._xh.querySelectorAll("rect");
    // the series, then the overlays (a dashed mark; overlays are lines on a bars card, on the shared y scale)
    const rows = d.series.map((pts, i) => ({pts, e: this._ents[i], col: this._col(i), style: g.style, ys: g.ys ? g.ys[i] : g.y, dash: false}))
      .concat((d.ov || []).map((pts, j) => ({pts, e: this._ovs[j], col: this._ocol(j), style: d.ovStyle, ys: g.y, dash: true})));
    rows.forEach(({pts, e, col, style, ys, dash}, i) => {
      const v = JamGraph.at(pts, t, style, d.o, g.per);
      const sq = el("span", dash ? "sq dash" : "sq"); sq.style.setProperty("--c", col);
      tip.append(sq, el("span", "", this._name(e)), el("span", "v num", v === null ? "—" : `${this._num(e.entity, v)}${this._unit(e.entity) ? " " + this._unit(e.entity) : ""}`));
      if (!marks[i]) return;
      if (v === null) marks[i].setAttribute("visibility", "hidden");
      else { marks[i].removeAttribute("visibility"); marks[i].setAttribute("x", xx - 4); marks[i].setAttribute("y", Math.round(ys(v)) - 4); }
    });
    this._xh.setAttribute("visibility", "visible");
    tip.hidden = false;
    const tw = tip.offsetWidth, left = xx + 12 + tw <= g.W ? xx + 12 : Math.max(0, xx - 12 - tw);
    tip.style.left = left + "px";
  }
  _hide() {
    this._hover = null;
    if (this._xh) this._xh.setAttribute("visibility", "hidden");
    if (this._tip) this._tip.hidden = true;
  }
  getCardSize() { return (this._ents && this._ents.length > 1 ? 5 : 4) + (this._foot ? 1 : 0); }
  getGridOptions() { return {columns: 12, rows: "auto", min_columns: 6}; }
}
register("jam-graph", JamGraph, "Jam Graph", "History chart (line, step or bars) for 1-5 numeric sensors with a crosshair tooltip.");
