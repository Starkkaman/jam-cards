/* ---------- jam-humidifier: (de)humidifier with power, room readout, target − / +, modes, continuous, fan speed, tank alert ----------
   {type: custom:jam-humidifier, entity (humidifier.*, required), name?, fan_entity? (fan.*: its speed keys),
    continuous_entity? (switch.*: "runs non-stop"), tank_entity? (binary_sensor.*: on = tank full), problem_entity?
    (binary_sensor.*: on = a fault, its fault_code attribute in the band), mode_names? ({mode: name}; default the mode in
    title case), accent? (DESIGN "Colour system": the edge and the active keys), size?: "kiosk" (opt-in: bigger type and keys),
    power_entity? (1.5.0: the plug's power sensor, sensor.*: " · 240 W" on the status line while it reads; Hi-Fi: tapping the
    watts opens the plug pop-up of the switch on that sensor's device, when it has one)}
   Drawn by the Hi-Fi pack (R["jam-humidifier"] in src/looks/hifi.js; 2026-11-27, Isaac: "It should look similar to the air
   purifier"): jam-fan's purifier parts, grille, the room humidity on the seven-segment readout ("Room %"), name + "Running ·
   <mode>" + the small switch, then the bands, the target row (− / "Target 50%" over a groove / +) and the mode / fan rows in
   the purifier's key style (pressed = the pressed key; with accent: an accent underline + the accent groove), switch_accent?
   as jam-fan. The text below describes behaviour shared by both drawings; render() is the card's own fallback layout.
   Fallback layout (the master bedroom dehumidifier). Header: the name (tap = more-info) over a state word
   ("On · Dehumidify", "Off", "Offline"), POWER + core's small switch top right (humidifier.turn_on / turn_off). Bands under it
   while they hold: tank full = a red band with a tank glyph, "Tank full — empty it" (and the card's accent edge goes red);
   problem on = a smaller ochre band "Fault <fault_code> — check the unit's manual". Readout: the room humidity (current_humidity) in the big Jost 300
   numeral, labelled Room, and the target line "Target 50%", or "Continuous" while the continuous switch is on or the
   target reads below min_humidity (the device sets 15% in continuous mode). Target control: − / value / + stepping
   target_humidity_step within min_humidity..max_humidity (clamped; humidifier.set_humidity); the value sits over a groove
   (role=slider: drag anywhere = the value under the finger, sent on release; arrows ± step, Page ± 2 steps, Home / End).
   Keys and arrows show the value at once and send one call 250 ms after a burst (nothing when it equals the target set); the card holds what it sent for 2.5 s,
   and a state update never redraws the card under a drag or a pending burst (it waits). While continuous the control is
   dimmed; − / + then turn the continuous switch off (switch.turn_off) and, once that succeeded, set the target (from
   continuous both start at min_humidity). Mode row: one key per available_modes (humidifier.set_mode, names from
   mode_names) plus Continuous when continuous_entity is set (switch.turn_on / turn_off); the active key is filled with the
   accent and exactly one is active (Continuous while continuous; a mode key tapped while continuous turns the switch off
   first). Fan row (fan_entity): one key per speed from the fan's percentage_step (HA's ordered-list percentages:
   floor(i * 100 / n), so 33.3 -> 33 / 66 / 100), named Low / Mid / High (2: Low / High, 4: + Max, else "N %"),
   fan.set_percentage. Off: everything stays, quiet (dim text, the active key a pressed hairline key, a dim edge), the
   room humidity still reads. Offline (unavailable / unknown / missing): the dashed hollow face, "Offline" in the alert
   text, every control disabled. */
const JH_TANK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 4h12v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M6 9h12"/><path d="M12 12v4M12 18.2v.1"/></svg>';
const JH_HOLD_MS = 2500, JH_BURST_MS = 250;
const jhTitle = s => { const t = String(s == null ? "" : s).replace(/[_-]+/g, " ").trim(); return t ? t[0].toUpperCase() + t.slice(1) : t; };
const jhNum = (v, d) => { const n = Number(v); return v != null && v !== "" && isFinite(n) ? n : d; };
/* Speeds of a fan from its percentage_step, as HA orders them (ordered_list_item_to_percentage: (i + 1) * 100 // n). */
function jhFanSteps(a) {
  const step = jhNum(a && a.percentage_step, 0);
  let n = step > 0 && step < 100 ? Math.round(100 / step) : 3;
  if (n < 1 || n > 10) n = 3;
  return Array.from({length: n}, (_, i) => Math.floor(((i + 1) * 100) / n));
}
const JH_FAN_NAMES = {2: ["Low", "High"], 3: ["Low", "Mid", "High"], 4: ["Low", "Mid", "High", "Max"]};
class JamHumidifier extends JamBase {
  validate(c) {
    if (!c.entity || !String(c.entity).startsWith("humidifier.")) throw new Error("jam-humidifier: entity must be a humidifier");
    if (c.fan_entity && !String(c.fan_entity).startsWith("fan.")) throw new Error("jam-humidifier: fan_entity must be a fan");
    if (c.continuous_entity && !/^(switch|input_boolean)\./.test(String(c.continuous_entity))) throw new Error("jam-humidifier: continuous_entity must be a switch");
    if (c.mode_names != null && (typeof c.mode_names !== "object" || Array.isArray(c.mode_names))) throw new Error("jam-humidifier: mode_names must be a map (mode: name)");
    if (c.power_entity && !String(c.power_entity).startsWith("sensor.")) throw new Error("jam-humidifier: power_entity must be a sensor");
  }
  watched() { const c = this._config; return [c.entity, c.fan_entity, c.continuous_entity, c.tank_entity, c.problem_entity, c.power_entity, ...(this._cmPopIds || [])].filter(Boolean); }
  disconnectedCallback() { this._flush(false); this._drag = false; super.disconnectedCallback(); }
  /* No redraw under a drag or a pending key burst: the state that arrived meanwhile is drawn when it ends. */
  _render(force) {
    if (!force && (this._drag || this._timer)) { this._late = true; return; }
    this._late = false;
    super._render(force);
  }
  _settled() { if (this._late && !this._drag && !this._timer) { this._sig = null; this._render(false); } }
  css() { return `
    .host{container-type:inline-size}
    .hu{--p-t:14px;--p-r:16px;--p-b:16px;--p-l:22px;display:grid;gap:14px;align-content:start;font-family:var(--body);color:var(--fg)}
    .hu::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:5px;border-radius:0 3px 3px 0;background:var(--acc)}
    .hu.off::before{background:var(--line)}
    .hu.unavail::before{display:none}
    .hu.tank{border-color:var(--red);box-shadow:inset 0 0 0 1px var(--red)}
    .hu.tank::before{background:var(--red)}
    .hd{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;min-width:0}
    .nm{flex:1 1 auto;min-width:0;min-height:44px;cursor:pointer;border-radius:6px}
    .nm .n{display:block;font:500 17px/1.2 var(--body);overflow-wrap:anywhere}
    .lb,.nm .w{font:500 12px/1.25 var(--cmono,"IBM Plex Mono",ui-monospace,monospace);letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
    .nm .w{display:block;margin-top:4px;letter-spacing:.12em}
    .nm .w.al{color:var(--alert-text)}
    .pw{flex:none;display:flex;align-items:center;gap:10px;min-height:44px}
    .band{display:flex;align-items:center;gap:10px;border-radius:12px;background:var(--red);color:var(--on-fg);padding:12px 14px;min-height:48px;font:600 15px/1.25 var(--body);overflow-wrap:anywhere}
    .band svg{flex:none;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    .band.flt{background:var(--ochre);font:500 13px/1.25 var(--body);min-height:36px;padding:8px 12px}
    .main{display:grid;gap:14px;align-items:end}
    .ro{display:grid;gap:4px;min-width:0}
    .rv{display:flex;align-items:baseline;font:300 52px/1 var(--body);letter-spacing:-.01em;font-variant-numeric:tabular-nums}
    .rv .u{font-size:.5em;margin-left:2px;color:var(--dim)}
    .tl{font:400 15px/1.3 var(--body);color:var(--fg)}
    .tl .lb{margin-right:8px}
    .tc{display:grid;grid-template-columns:52px minmax(0,1fr) 52px;gap:8px;align-items:stretch}
    .k{position:relative;min-height:48px;min-width:44px;padding:8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--slab2);color:var(--fg);
      font:500 15px/1.15 var(--body);display:flex;align-items:center;justify-content:center;text-align:center;overflow-wrap:anywhere}
    .k:not(:disabled):hover{border-color:var(--dim)}
    .k[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:var(--acc-fg)}
    .k:disabled{cursor:default;background:transparent;border-style:dashed;color:var(--dim)}
    .k svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
    .tc .k{min-height:56px}
    .tv{position:relative;display:grid;align-content:center;justify-items:center;gap:8px;min-height:56px;padding:6px 12px;border-radius:12px;border:1px solid var(--line);
      background:var(--slab2);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;min-width:0}
    .tv:focus-visible{outline:3px solid var(--focus,var(--fg));outline-offset:2px}
    .tv .v{font:400 22px/1 var(--body);font-variant-numeric:tabular-nums;white-space:nowrap}
    .tv .gr{width:100%;height:8px;border-radius:4px;background:var(--jam-groove,var(--slab));box-shadow:inset 0 0 0 1px var(--line);overflow:hidden}
    .tv .gf{height:100%;border-radius:4px 0 0 4px;background:var(--acc)}
    .tc.cont .tv .v{font-size:15px;color:var(--dim)}
    .tc.cont .tv .gf{visibility:hidden}
    .tc.cont .k:not(:disabled){color:var(--dim)}
    .tv[aria-disabled=true]{cursor:default;background:transparent;border-style:dashed}
    .rw{display:grid;gap:6px;min-width:0}
    .seg{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:6px}
    .off .k:not(:disabled),.off .tv .v{color:var(--dim)}
    .off .k[aria-pressed=true]{background:var(--slab3,var(--slab2));border-color:var(--dim);color:var(--fg)}
    .off .tv .gf{background:var(--dim)}
    .unavail .rv,.unavail .tl{color:var(--dim)}
    @container (min-width:520px){.main{grid-template-columns:minmax(0,1fr) minmax(250px,1.15fr)}}
    /* size: kiosk (opt-in): 26px name, 15px labels, 60px keys with 18px text, the 72px numeral */
    .kio .hu{gap:18px}
    .kio .nm .n{font-size:26px}
    .kio .lb,.kio .nm .w{font-size:15px}
    .kio .k{min-height:60px;font-size:18px}
    .kio .tc{grid-template-columns:64px minmax(0,1fr) 64px}
    .kio .tc .k,.kio .tv{min-height:68px}
    .kio .tv .v{font-size:30px}
    .kio .tc.cont .tv .v{font-size:18px}
    .kio .rv{font-size:72px}
    .kio .tl,.kio .band{font-size:18px}
    .kio .band.flt{font-size:15px}`; }
  /* Target model: range, step, the shown target (a held / pending value first), continuous. */
  _model() {
    const c = this._config, h = this._hass, s = stateObj(h, c.entity), a = (s && s.attributes) || {};
    const min = jhNum(a.min_humidity, 0), max = Math.max(min, jhNum(a.max_humidity, 100)), st = jhNum(a.target_humidity_step, 0);
    const step = st > 0 ? st : 1, raw = jhNum(a.humidity, null);
    const cs = c.continuous_entity ? stateObj(h, c.continuous_entity) : null;
    const contOn = !!cs && cs.state === "on";
    let t = raw, cont = contOn || (raw != null && raw < min);
    const held = this._held;
    if (held && (Date.now() > held.until || (raw === held.v && !contOn))) this._held = null;
    if (this._pv != null) { t = this._pv; cont = false; }
    else if (this._held) { t = this._held.v; cont = false; }
    return {min, max, step, t, cont, contOn, raw};
  }
  /* Everything both drawings need (the card's own layout below and the Hi-Fi pack's, src/looks/hifi.js). */
  _view() {
    const c = this._config, h = this._hass, s = stateObj(h, c.entity), a = (s && s.attributes) || {};
    const bad = !s || UNAVAILABLE.has(s.state), on = !bad && s.state === "on";
    const tk = c.tank_entity ? stateObj(h, c.tank_entity) : null, pr = c.problem_entity ? stateObj(h, c.problem_entity) : null;
    const code = pr && pr.attributes ? pr.attributes.fault_code : null;
    const m = this._model(), name = c.name || friendly(h, c.entity), room = jhNum(a.current_humidity, null);
    const modeName = md => (c.mode_names && c.mode_names[md] != null ? String(c.mode_names[md]) : jhTitle(md));
    const word = bad ? OFFLINE : !on ? "Off" : m.cont && c.continuous_entity ? "On · Continuous" : a.mode ? `On · ${modeName(a.mode)}` : "On";
    this._bad = bad;
    // the plug it is measured by (power_entity): live watts while the sensor reads, its switch for the plug pop-up
    const watts = !bad && c.power_entity ? jamWatts(h, c.power_entity) : null, sw = watts ? jamPlugOf(h, c.power_entity) : null;
    const plug = sw ? jamPlugPower(h, sw, {power_entity: c.power_entity}) : null;
    return {c, s, a, bad, on, m, name, word, watts, plug, mode: m.cont && c.continuous_entity ? "Continuous" : a.mode ? modeName(a.mode) : "", kio: c.size === "kiosk", room: bad || room == null ? null : Math.round(room),
      tank: !!tk && tk.state === "on", fault: !!pr && pr.state === "on" ? (code != null && code !== "" && String(code) !== "0" ? `Fault ${code} — check the unit's manual` : "Fault — check the unit's manual") : null, // 1.9.1: what to do (no code meanings known)
      target: bad ? "—" : m.cont ? "Continuous" : m.t != null ? `${m.t}%` : "—",
      power: nv => jamCall(this, this._hass, "humidifier", nv ? "turn_on" : "turn_off", {entity_id: c.entity}, "toggle", `Couldn't switch ${name}`),
      modes: this._modeKeys(a, m, bad, modeName), fan: this._fanKeys(bad)};
  }
  /* Mode keys: available_modes + Continuous; exactly one pressed (Continuous while continuous). [{label, pressed, run, key, disabled}] */
  _modeKeys(a, m, bad, modeName) {
    const c = this._config, h = this._hass, modes = Array.isArray(a.available_modes) ? a.available_modes : [];
    const cs = c.continuous_entity ? stateObj(h, c.continuous_entity) : null, csBad = !cs || UNAVAILABLE.has(cs.state);
    const contAct = !!c.continuous_entity && m.cont && !csBad, out = [];
    for (const md of modes) out.push({label: modeName(md), pressed: !contAct && a.mode === md, key: "mode-" + md, disabled: bad, run: () => {
      const set = () => jamCall(this, this._hass, "humidifier", "set_mode", {entity_id: c.entity, mode: md}, "set");
      if (c.continuous_entity && m.contOn) jamCall(this, this._hass, "switch", "turn_off", {entity_id: c.continuous_entity}, "set").then(ok => (ok ? set() : false));
      else set();
    }});
    if (c.continuous_entity) out.push({label: "Continuous", pressed: contAct, key: "continuous", disabled: bad || csBad,
      run: () => jamCall(this, this._hass, "switch", m.contOn ? "turn_off" : "turn_on", {entity_id: c.continuous_entity}, "set")});
    return out;
  }
  /* Fan keys from the fan's percentage_step (null without fan_entity). */
  _fanKeys(bad) {
    const c = this._config;
    if (!c.fan_entity) return null;
    const fs = stateObj(this._hass, c.fan_entity), fa = (fs && fs.attributes) || {}, fBad = !fs || UNAVAILABLE.has(fs.state);
    const steps = jhFanSteps(fa), names = JH_FAN_NAMES[steps.length], now = jhNum(fa.percentage, 0);
    let act = null;
    if (!fBad && fs.state === "on" && now > 0) {
      act = steps.reduce((x, y) => (Math.abs(y - now) < Math.abs(x - now) ? y : x), steps[0]);
      const gap = steps.length > 1 ? Math.min(...steps.slice(1).map((y, i) => y - steps[i])) : 100;
      if (Math.abs(act - now) > gap / 2) act = null;
    }
    return steps.map((p, i) => ({label: names ? names[i] : `${p} %`, pressed: p === act, key: "fan-" + p, disabled: bad || fBad,
      aria: names ? `Fan ${names[i]} (${p} %)` : `Fan ${p} %`,
      run: () => jamCall(this, this._hass, "fan", "set_percentage", {entity_id: c.fan_entity, percentage: p}, "set")}));
  }
  _snap(m, v) {
    const n = m.min + Math.round((v - m.min) / m.step) * m.step;
    return Math.max(m.min, Math.min(m.max, Number(n.toFixed(4))));
  }
  /* A key / arrow step: shows at once, one call JH_BURST_MS after the burst. From continuous both keys start at min. */
  _bump(dir, mult = 1) {
    const m = this._model();
    if (this._bad) return;
    const base = this._pv != null ? this._pv : m.cont || m.t == null ? null : m.t;
    const v = base == null ? m.min : this._snap(m, base + dir * mult * m.step);
    this._queue(v);
  }
  _queue(v) {
    this._pv = v; this._show(v);
    clearTimeout(this._timer);
    this._timer = setTimeout(() => { this._timer = null; this._flush(true); }, JH_BURST_MS);
  }
  /* Send the pending value (send = false: drop it, e.g. on disconnect). */
  _flush(send) {
    clearTimeout(this._timer); this._timer = null;
    const v = this._pv; this._pv = null;
    const m = send && v != null ? this._model() : null; // a value equal to the target already set (clamped at min / max) sends nothing
    if (m && (v !== m.raw || m.contOn || this._held)) this._send(v);
    if (send) this._settled();
  }
  _send(v) {
    const c = this._config, m = this._model(), card = this;
    this._held = {v, until: Date.now() + JH_HOLD_MS};
    const failed = ok => { if (!ok) { card._held = null; card._sig = null; card._render(false); } return ok; };
    const set = () => jamCall(card, card._hass, "humidifier", "set_humidity", {entity_id: c.entity, humidity: v}, "set").then(failed);
    if (c.continuous_entity && m.contOn) jamCall(card, card._hass, "switch", "turn_off", {entity_id: c.continuous_entity}, "set").then(ok => (failed(ok) ? set() : false));
    else set();
  }
  /* Target refs of the drawing on screen: {tc (the row: class cont / c-cont while continuous), tv (role=slider), v (value text),
     gf? (groove fill), tl? (the readout's target line)}. Live update while dragging / during a burst (no redraw). */
  _show(v) {
    const r = this._tcRefs, m = this._model();
    if (!r) return;
    const pct = m.max > m.min ? ((v - m.min) / (m.max - m.min)) * 100 : 100;
    r.tc.classList.remove("cont", "c-cont");
    r.v.textContent = `${r.pre || ""}${v}%`;
    if (r.gf) r.gf.style.width = Math.max(0, Math.min(100, pct)) + "%";
    r.tv.setAttribute("aria-valuenow", String(v)); r.tv.setAttribute("aria-valuetext", `${v}%`);
    if (r.tl) { r.tl.textContent = ""; r.tl.append(el("span", "lb", "Target"), el("span", "num", `${v}%`)); }
  }
  /* The target slider (tv) over the groove gr: role, values, drag (the value under the finger, sent on release), keys. */
  _slider(tv, gr, v) {
    const m = v.m;
    tv.setAttribute("role", "slider"); tv.setAttribute("aria-label", `${v.name} target humidity`);
    tv.setAttribute("aria-valuemin", String(m.min)); tv.setAttribute("aria-valuemax", String(m.max));
    if (m.t != null && !m.cont && !v.bad) tv.setAttribute("aria-valuenow", String(m.t));
    tv.setAttribute("aria-valuetext", v.bad ? OFFLINE : v.target);
    if (v.bad) { tv.setAttribute("aria-disabled", "true"); return; }
    tv.tabIndex = 0;
    const at = e => { const r = gr.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1))); };
    const val = e => this._snap(m, m.min + at(e) * (m.max - m.min));
    tv.onpointerdown = e => {
      try { tv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
      clearTimeout(this._timer); this._timer = null;
      this._drag = true; this._pv = val(e); this._show(this._pv);
    };
    tv.onpointermove = e => { if (this._drag) { this._pv = val(e); this._show(this._pv); } };
    tv.onpointerup = e => { if (!this._drag) return; this._drag = false; this._pv = val(e); this._flush(true); };
    tv.onpointercancel = () => { if (!this._drag) return; this._drag = false; this._flush(false); this._settled(); };
    tv.onkeydown = e => {
      const k = {ArrowRight: [1, 1], ArrowUp: [1, 1], ArrowLeft: [-1, 1], ArrowDown: [-1, 1], PageUp: [1, 2], PageDown: [-1, 2]}[e.key];
      if (e.key === "Home" || e.key === "End") { e.preventDefault(); this._queue(e.key === "Home" ? m.min : m.max); return; }
      if (!k) return;
      e.preventDefault(); this._bump(k[0], k[1]);
    };
  }
  _key(d, cls) {
    const k = el("button", cls || "k");
    k.type = "button";
    if (d.label) k.textContent = d.label;
    if (d.svg) { const sp = el("span"); sp.innerHTML = d.svg; k.append(sp.firstChild); } // static markup only
    if (d.aria) k.setAttribute("aria-label", d.aria);
    if (d.pressed != null) k.setAttribute("aria-pressed", d.pressed ? "true" : "false");
    if (d.key) k.dataset.key = d.key;
    k.disabled = !!d.disabled;
    k.addEventListener("click", e => { e.stopPropagation(); if (!k.disabled) d.run(); });
    return k;
  }
  /* − / + (shared by both drawings). */
  _steps(bad) {
    return [{svg: '<svg viewBox="0 0 16 16"><path d="M3 8h10"/></svg>', aria: "Lower target", key: "minus", disabled: bad, run: () => this._bump(-1)},
      {svg: '<svg viewBox="0 0 16 16"><path d="M3 8h10M8 3v10"/></svg>', aria: "Raise target", key: "plus", disabled: bad, run: () => this._bump(1)}];
  }
  /* The card's own layout: the fallback when the Hi-Fi drawing (src/looks/hifi.js) throws. */
  render(b) {
    const v = this._view(), {c, bad, on, m, name} = v;
    jamState(this, bad ? "offline" : on ? "on" : "off");
    const {root, face} = this.paper(c.entity, {cls: v.kio ? "kio" : "", face: "hu" + (bad ? " unavail" : on ? "" : " off") + (v.tank ? " tank" : "")});
    face.dataset.st = bad ? "offline" : on ? "on" : "off";
    const hd = el("div", "hd"), nm = el("div", "nm");
    nm.append(el("span", "n", name), el("span", "w" + (bad ? " al" : ""), v.word + (v.watts ? " · " + v.watts : "")));
    asButton(nm, () => moreInfo(this, c.entity)); nm.setAttribute("aria-label", `${name}: details`);
    const pw = el("div", "pw");
    pw.append(el("span", "lb", "Power"), jamSwitch({on, offline: bad, kind: "climate", label: `${name} power`, onToggle: v.power}));
    hd.append(nm, pw); face.append(hd);
    if (v.tank) {
      const band = el("div", "band tank");
      band.dataset.band = "tank"; band.innerHTML = JH_TANK; // static glyph
      band.append(el("span", "", "Tank full — empty it"));
      face.append(band);
    }
    if (v.fault) { const f = el("div", "band flt", v.fault); f.dataset.band = "fault"; face.append(f); }
    const main = el("div", "main"), ro = el("div", "ro"), rv = el("div", "rv num");
    rv.append(el("span", "", v.room == null ? "—" : String(v.room)));
    if (v.room != null) rv.append(el("span", "u", "%"));
    const tl = el("div", "tl");
    if (!bad) {
      if (m.cont) tl.textContent = "Continuous";
      else if (m.t != null) tl.append(el("span", "lb", "Target"), el("span", "num", `${m.t}%`));
    }
    ro.append(el("span", "lb", "Room"), rv, tl);
    const tc = el("div", "tc" + (m.cont ? " cont" : ""));
    tc.setAttribute("role", "group"); tc.setAttribute("aria-label", "Target humidity");
    const [dn, up] = this._steps(bad).map(d => this._key(d));
    const tv = el("div", "tv"), val = el("span", "v", v.target), gr = el("div", "gr"), gf = el("div", "gf");
    gr.append(gf); tv.append(val, gr);
    gf.style.width = (m.cont || m.t == null || m.max <= m.min ? 0 : Math.max(0, Math.min(100, ((m.t - m.min) / (m.max - m.min)) * 100))) + "%";
    this._slider(tv, gr, v);
    tc.append(dn, tv, up);
    this._tcRefs = {tc, tv, v: val, gf, tl};
    main.append(ro, tc); face.append(main);
    const row = (label, keys) => {
      const rw = el("div", "rw"), seg = el("div", "seg");
      seg.setAttribute("role", "group"); seg.setAttribute("aria-label", label); seg.style.setProperty("--n", keys.length);
      for (const d of keys) seg.append(this._key(d));
      rw.append(el("span", "lb", label), seg); face.append(rw);
    };
    if (v.modes.length) row("Mode", v.modes);
    if (v.fan) row("Fan", v.fan);
    b.append(root);
  }
  getCardSize() { return 5; }
  getGridOptions() { return {columns: 12, rows: "auto", min_columns: 6}; }
}
register("jam-humidifier", JamHumidifier, "Jam Humidifier", "Dehumidifier / humidifier: power, room humidity, target − / +, modes, continuous, fan speed and a tank-full alert.");
