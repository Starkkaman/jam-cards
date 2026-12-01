// Preview fixture: plug power (1.5.0). TP-Link EP25 plugs as Home Assistant reports them (platform tplink; per device the
// switch, sensor.<x>_current_consumption (power, W), _today_s_consumption / _this_month_s_consumption / _total_consumption
// (energy, kWh), _voltage (V), _current (A)), tied together by the entity registry (hass.entities device_id, hass.devices,
// hass.areas). pp_server_pc_3d_printer works (420 W, Office); pp_serenity and pp_ipad_plug are unavailable (the firmware's
// new encryption): their sensors carry no attributes, so detection reads their ids; Serenity's history stops 5 h ago.
// pp_dehumidifier is the dehumidifier's plug (240 W), read by a jam-humidifier's power_entity. pp_lamp is a switch with no
// power sensor. A fake hass.callWS answers history/history_during_period for these sensors (seeded, every 60 s, every 15 s
// in the last 2 minutes; the daily energy rises through each day and resets at midnight) and records the messages in
// window.__plugWs; any other message goes to the earlier fakes. Cards on the preview: three jam-tiles (working, unavailable,
// power: false). The jam-switch-list and jam-humidifier configs are window.__plugPreview (preview/checks/99-plug-power.js
// mounts them on its own, so the switch-list / humidifier checks keep their card counts).
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
const DEVS = {pp_server_pc_3d_printer: ["Server/PC/3D Printer", "office"], pp_serenity: ["Serenity", "bedroom"], pp_ipad_plug: ["ipad Plug", "kitchen"],
  pp_dehumidifier: ["Dehumidifier", "bedroom"], pp_lamp: ["Hall lamp", null]};
const NOW = {pp_server_pc_3d_printer: {w: 420, today: 6.38, month: 182.4, total: 1534.2, v: 121.4, a: 3.47}, pp_dehumidifier: {w: 240, today: 3.12, month: 88.7, total: 912.5, v: 120.8, a: 2.01}};
const SFX = [["current_consumption", "power", "W", "measurement", "w"], ["today_s_consumption", "energy", "kWh", "total_increasing", "today"],
  ["this_month_s_consumption", "energy", "kWh", "total_increasing", "month"], ["total_consumption", "energy", "kWh", "total_increasing", "total"],
  ["voltage", "voltage", "V", "measurement", "v"], ["current", "current", "A", "measurement", "a"]];
const states = [], reg = {entities: {}, devices: {}, areas: {office: {area_id: "office", name: "Office"}, bedroom: {area_id: "bedroom", name: "Bedroom"}, kitchen: {area_id: "kitchen", name: "Kitchen"}}};
for (const [o, [name, area]] of Object.entries(DEVS)) {
  const dev = "dev_" + o, now = NOW[o], ids = ["switch." + o];
  reg.devices[dev] = {id: dev, name, area_id: area, manufacturer: "TP-Link", model: "EP25"};
  states.push(st("switch." + o, now || o === "pp_lamp" ? "on" : "unavailable", {friendly_name: name}));
  if (o !== "pp_lamp") for (const [sfx, dc, unit, sc, k] of SFX) {
    const id = `sensor.${o}_${sfx}`; ids.push(id);
    states.push(now ? st(id, String(now[k]), {friendly_name: `${name} ${sfx.replace(/_s_|_/g, " ")}`, device_class: dc, unit_of_measurement: unit, state_class: sc})
      : st(id, "unavailable", {friendly_name: `${name} ${sfx.replace(/_s_|_/g, " ")}`}));
  }
  for (const id of ids) reg.entities[id] = {entity_id: id, device_id: dev, area_id: null, platform: "tplink"};
}
states.push(st("humidifier.pp_bedroom_dehumidifier", "on", {friendly_name: "Bedroom dehumidifier", device_class: "dehumidifier", min_humidity: 35, max_humidity: 85,
  target_humidity_step: 5, available_modes: ["normal", "comfort"], mode: "normal", humidity: 50, current_humidity: 63, action: "drying", supported_features: 1}));
window.__plugPreview = {
  list: {type: "custom:jam-switch-list", title: "Plugs", entities: ["switch.pp_server_pc_3d_printer", "switch.pp_ipad_plug", "switch.pp_lamp", {entity: "switch.pp_dehumidifier", power: false}]},
  hum: {type: "custom:jam-humidifier", entity: "humidifier.pp_bedroom_dehumidifier", power_entity: "sensor.pp_dehumidifier_current_consumption"},
};
/* ---- fake history ---- */
const DAY = [9.8, 10.2, 9.5, 10.6, 9.9, 10.1, 10.4, 9.7];
function series(id, t0, t1) {
  const m = id.match(/^sensor\.(pp_[a-z0-9_]+?)_(current_consumption|today_s_consumption)$/);
  if (!m || !DEVS[m[1]]) return null;
  const o = m[1], J = window.JamCards, r = J.rng(J.seed("plug|" + id)), rows = [], end = Date.now(), drop = NOW[o] ? Infinity : end - 5 * 3600e3;
  const push = (t, s) => rows.push({s, lu: t / 1000});
  if (m[2] === "today_s_consumption") { // hourly, rising through each day, reset at midnight
    for (let t = t0 - (t0 % 3600e3); t <= t1; t += 3600e3) {
      const d = new Date(t), day = Math.floor(t / 864e5) % DAY.length, f = (d.getHours() + d.getMinutes() / 60) / 24;
      push(Math.max(t, t0), t > drop ? "unavailable" : (DAY[day] * f).toFixed(2));
    }
    return rows;
  }
  const base = o === "pp_dehumidifier" ? 235 : 380;
  for (let t = t0; t <= t1; t += t > end - 120e3 ? 15e3 : 60e3) {
    if (t > drop) { push(t, "unavailable"); continue; }
    const h = new Date(t).getHours(), job = (h >= 9 && h < 13) || (h >= 20 && h < 23); // the printer's jobs
    push(t, (base + (job ? 60 : 0) + (r() - .5) * 24).toFixed(1));
  }
  if (NOW[o] && rows.length) rows[rows.length - 1].s = String(NOW[o].w);
  return rows;
}
function install(h) {
  if (!h || h.__jamPlug) return;
  h.__jamPlug = true;
  h.entities = {...(h.entities || {}), ...reg.entities}; h.devices = {...(h.devices || {}), ...reg.devices}; h.areas = {...(h.areas || {}), ...reg.areas};
  window.__plugWs = [];
  const prev = h.callWS;
  h.callWS = function (msg) {
    if (msg && msg.type === "history/history_during_period" && (msg.entity_ids || []).every(id => series(id, 0, 0))) {
      window.__plugWs.push(JSON.parse(JSON.stringify(msg)));
      const t0 = Date.parse(msg.start_time), t1 = msg.end_time ? Date.parse(msg.end_time) : Date.now(), out = {};
      for (const id of msg.entity_ids) { const rows = series(id, t0, t1); if (rows && rows.length) out[id] = rows; }
      return new Promise(res => setTimeout(() => res(out), 30));
    }
    return prev ? prev.call(this, msg) : Promise.reject(new Error("unknown command " + (msg && msg.type)));
  };
}
const prevDesc = Object.getOwnPropertyDescriptor(window, "__hass");
let hv = prevDesc && !prevDesc.get ? prevDesc.value : undefined;
if (hv) install(hv);
Object.defineProperty(window, "__hass", {configurable: true, enumerable: true,
  get() { return prevDesc && prevDesc.get ? prevDesc.get.call(window) : hv; },
  set(h) { if (prevDesc && prevDesc.set) prevDesc.set.call(window, h); else hv = h; install(h); }}); // 30-light's later fake chains to this one
jamPreview.add({
  states,
  sections: [
    ["", [
      {type: "custom:jam-tile", entity: "switch.pp_server_pc_3d_printer"},
      {type: "custom:jam-tile", entity: "switch.pp_serenity"},
      {type: "custom:jam-tile", entity: "switch.pp_server_pc_3d_printer", name: "Server (no power)", power: false},
    ]],
  ],
});
}
