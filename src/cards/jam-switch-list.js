/* ---------- jam-switch-list: compact rows of on / off devices with the Hi-Fi small switch (Jam Control v2, 2026-11-17) ----------
   {type: custom:jam-switch-list, title?, only_on?: true, empty? (text when no row shows, default "Nothing on"),
    entities: [entity_id | {entity, name?, kind?: plug|climate|automation|setting|kiosk, sub? (the kicker word after the
    state, default the kind's word), accent? (the switch's colour, as jam-tile)}]}
   Ported from ../jam-home/preview/proto/jam-switch-list.js (Isaac: "use the toggle switches instead of on/off text";
   approved in the control-v2 rounds 6 + 7). One panel (the card paper) of rows split by hairlines: left the name (Jost 15px)
   over a small kicker (Plex Mono 12px uppercase: "On · plug", "Off · automation"), right core's small switch (jamSwitch,
   tinted by kind: plug blue, climate teal, automation violet, setting / kiosk steel; default by domain). Tap the switch =
   automation.toggle for an automation, else homeassistant.toggle (the switch flips at once, the next state settles it); tap
   the name = more-info. only_on: rows show only while on ("What's on"), the empty text when none is. Offline (unavailable /
   missing) = the dashed switch and the word Offline in the alert text colour; unknown = a hollow disabled switch, "Unknown".
   Plug power (1.5.0): a switch whose device has a power sensor (core jamPlugPower; per row power_entity / energy_entity /
   voltage_entity / current_entity override, power: false on the card or a row turns it off) writes its live watts in the
   kicker ("On · 420 W", "On · no power data" while the sensor is unavailable) and its name opens the look's plug pop-up
   (motif plugPop; more-info where a look has none). */
const JSL_KIND = Object.freeze({plug: ["plug", "plug"], climate: ["climate", "climate"], automation: ["auto", "automation"], auto: ["auto", "automation"],
  setting: ["set", "setting"], set: ["set", "setting"], kiosk: ["set", "kiosk"]});
const JSL_AUTO_ON = new Set(["climate", "humidifier", "water_heater"]); // on = any state but off
class JamSwitchList extends JamBase {
  validate(c) { if (!Array.isArray(c.entities) || !c.entities.length) throw new Error("jam-switch-list: entities is required"); }
  _rows() { return this._config.entities.map(e => (typeof e === "string" ? {entity: e} : e)).filter(r => r && r.entity); }
  _plug(r) { return jamPlugPower(this._hass, r.entity, {power: this._config.power, ...r}); }
  watched() { return [...this._rows().flatMap(r => { const p = this._plug(r); return p ? [r.entity, p.power] : [r.entity]; }), ...(this._cmPopIds || [])]; }
  css() { return `
    .sl{--p-t:4px;--p-b:4px;--p-l:16px;--p-r:16px;display:block}
    .ttl{font:500 12px/1.25 var(--cmono,"IBM Plex Mono",ui-monospace,monospace);letter-spacing:.14em;text-transform:uppercase;color:var(--dim);padding:10px 0 4px;margin:0}
    .r{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px;padding:6px 0}
    .r + .r{border-top:1px solid var(--line)}
    .n{flex:1 1 auto;min-width:0;font:400 15px/1.25 var(--body);color:var(--fg);overflow-wrap:anywhere;cursor:pointer;border-radius:6px}
    .w{display:block;font:500 12px/1.3 var(--cmono,"IBM Plex Mono",ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--dim);margin-top:2px}
    .w.al{color:var(--alert-text)}
    .e{font:400 15px/1.3 var(--body);color:var(--dim);padding:14px 0}
    .jsw{margin-right:2px}`; }
  render(b) {
    const c = this._config, h = this._hass;
    const {root, face} = this.paper(c.title || "switches", {face: "sl"});
    if (c.title) face.append(el("h3", "ttl", c.title));
    let shown = 0;
    for (const r of this._rows()) {
      const s = stateObj(h, r.entity), dom = r.entity.split(".")[0];
      const offline = !s || s.state === "unavailable", unknown = !offline && s.state === "unknown";
      const on = !offline && !unknown && (s.state === "on" || (JSL_AUTO_ON.has(dom) && s.state !== "off"));
      if (c.only_on && !on) continue;
      shown++;
      const [kind, kw] = JSL_KIND[r.kind] || (k => [k, {plug: "plug", climate: "climate", auto: "automation", set: "setting"}[k]])(jamSwitchKind(r.entity));
      const name = r.name || friendly(h, r.entity), pw = this._plug(r), word = pw ? jamWatts(h, pw.power) || "no power data" : r.sub || kw;
      const row = el("div", "r");
      row.dataset.entity = r.entity; row.dataset.st = offline ? "offline" : unknown ? "unknown" : on ? "on" : "off";
      const nm = el("div", "n", name);
      nm.append(el("span", "w" + (offline ? " al" : ""), offline ? OFFLINE : unknown ? "Unknown" : `${on ? "On" : "Off"} · ${word}`));
      asButton(nm, () => { if (!(pw && motif("plugPop", this, this, pw, name))) moreInfo(nm, r.entity); });
      const auto = dom === "automation";
      const sw = jamSwitch({on, offline, disabled: unknown, kind, accent: r.accent, label: `${name} power`,
        onToggle: () => jamCall(sw, this._hass, auto ? "automation" : "homeassistant", "toggle", {entity_id: r.entity}, "toggle", `Couldn't switch ${name}`)});
      row.append(nm, sw);
      face.append(row);
    }
    if (!shown) face.append(el("div", "e", c.empty || "Nothing on"));
    b.append(root);
    if (this._plugLive) this._plugLive(); // an open plug pop-up follows the states
  }
  getCardSize() { return 1 + Math.ceil(this._rows().length * .8); }
  getGridOptions() { return {columns: 12, rows: "auto", min_columns: 3}; }
}
register("jam-switch-list", JamSwitchList, "Jam Switch List", "Compact rows of plugs, appliances and automations, each with the small on / off switch.");
