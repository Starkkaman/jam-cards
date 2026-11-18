// Preview fixture: jam-graph range options (round 7 of the control room): outside temperature + humidity with the window's
// high / low band, today's forecast footer and the big value; the house average as a dashed overlay; PM2.5 inside / outside
// with the WHO guide line and a unit in the title; the rooms at 145 px.
// The series are the REAL history of 2026-11-16/17 (read-only, Pacific time, ../jam-home/preview/outside-history-2026-11-17.json
// and pm25-history-2026-11-17.json): each sensor's last 24 h, laid on the requested window by wall-clock time (day + hh:mm,
// the 17th = the window's last day) and repeated a day apart so any window is covered. At the shots' fixed clock (14:41) the
// temperature reads High 59.4° · 1:06 PM / Low 44.5° · 4:46 AM, humidity High 96 % · 2:16 AM / Low 71 % · 1:06 PM.
// Fakes onto window.__hass (chained after 40-data's): history/history_during_period rows for these sensors (others go on to
// 40-data's synthetic ones, merged into one answer) and the weather.get_forecasts response action (daily: today 59° / 42°,
// rain 80 %, humidity 76 %). Recorded for checks: window.__wsForecast (the get_forecasts messages).
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
// [ddhhmm, value]: dd 16 = the day before the window's last day, 17 = its last day
const REAL = {
  "sensor.bungalo_weather_temperature": [["161730",51.9],["161826",49.8],["161926",48.8],["162026",48.1],["162126",47.6],["162226",47.5],["162326",47.1],["170036",46.8],["170136",46.2],["170226",46.5],["170336",45.5],["170446",44.5],["170546",45.0],["170636",44.8],["170736",48.1],["170836",50.1],["170936",52.7],["171036",53.6],["171136",56.6],["171236",57.9],["171306",59.4],["171426",59.3],["171526",58.6],["171626",57.8],["171726",54.2],["171753",52.8]],
  "sensor.bungalo_weather_humidity": [["161730",92],["161816",94],["162116",95],["170036",94],["170216",96],["170426",93],["170516",96],["170736",91],["170836",96],["170936",92],["171036",89],["171136",81],["171236",74],["171306",71],["171426",72],["171526",75],["171626",77],["171706",82],["171753",87]],
  "sensor.airnow_pm2_5": [["161535",1.4],["161635",1.3],["161735",3.1],["161836",3.4],["161937",3.2],["162037",2.5],["162137",5.2],["162237",5.6],["162337",4.3],["170017",2.5],["170126",1.8],["170226",2.0],["170526",2.3],["170626",2.7],["170726",2.3],["170826",2.5],["170926",2.3],["171026",3.6],["171126",4.9],["171226",3.4],["171426",0.7],["171526",1.8]],
  "sensor.vital_200s_series_pm2_5": [["161530",1],["161753",2],["161805",8],["161821",24],["161833",49],["161845",3],["161908",11],["161916",106],["161920",50],["161931",46],["161942",9],["161958",1],["162010",87],["162018",128],["162026",124],["162038",82],["162053",45],["162105",29],["162117",18],["162139",16],["162205",13],["162225",11],["162244",6],["162308",3],["162333",1],["170120",3],["170631",2],["170817",11],["170829",8],["170856",1],["170915",12],["170927",1],["171050",20],["171105",28],["171133",35],["171141",29],["171153",12],["171209",11],["171229",8],["171249",1],["171359",7],["171403",10],["171411",1],["171435",1]],
};
const PM = {friendly_name: "AirNow PM2.5", device_class: "pm25", unit_of_measurement: "μg/m³", state_class: "measurement"};
jamPreview.add({
  states: [
    st("sensor.bungalo_weather_temperature", "59.3", {friendly_name: "Bungalo Weather Temperature", unit_of_measurement: "°F", device_class: "temperature", state_class: "measurement"}),
    st("sensor.bungalo_weather_humidity", "72", {friendly_name: "Bungalo Weather Humidity", unit_of_measurement: "%", device_class: "humidity", state_class: "measurement"}),
    st("sensor.airnow_pm2_5", "0.7", PM),
  ],
  sections: [
    ["", [
      {type: "custom:jam-graph", title: "Inside · by room", hours_to_show: 24, height: 145, entities: [
        {entity: "sensor.living_room_sensor_temperature", name: "Living"}, {entity: "sensor.kitchen_sensor_temperature", name: "Kitchen"},
        {entity: "sensor.office_sensor_temperature", name: "Master"}, {entity: "sensor.bedroom_sensor_temperature", name: "Marissa"}]},
      {type: "custom:jam-graph", title: "Outside · 24 h", height: 120, show_value: true, range: true,
        entities: [{entity: "sensor.bungalo_weather_temperature", name: "Outside"}],
        overlay: {entity: "sensor.home_temperature", name: "Inside avg"},
        footer: {weather: "weather.bungalo_weather", show: ["high_low", "rain"]}},
    ]],
    ["", [
      {type: "custom:jam-graph", title: "Inside · by room", hours_to_show: 24, height: 145, entities: [
        {entity: "sensor.living_room_sensor_humidity", name: "Living"}, {entity: "sensor.kitchen_sensor_humidity", name: "Kitchen"},
        {entity: "sensor.office_sensor_humidity", name: "Master"}, {entity: "sensor.bedroom_sensor_humidity", name: "Marissa"}]},
      {type: "custom:jam-graph", title: "Outside · 24 h", height: 120, show_value: true, range: {hours: 24},
        entities: [{entity: "sensor.bungalo_weather_humidity", name: "Outside", color: "var(--s2)"}],
        footer: {weather: "weather.bungalo_weather", show: ["humidity"]}},
    ]],
    ["wide", {type: "custom:jam-graph", title: "PM2.5 · µg/m³ · 24 h", hours_to_show: 24, height: 130,
      entities: [{entity: "sensor.vital_200s_series_pm2_5", name: "Inside"}, {entity: "sensor.airnow_pm2_5", name: "Outside"}],
      guide: [{value: 15, label: "WHO 15 µg/m³"}]}],
  ],
});

/* ---- fake history: the real rows laid on the window by wall-clock time ---- */
const DAY = 864e5;
function rows(id, t0, t1) {
  const src = REAL[id];
  if (!src) return null;
  const end = new Date(t1), at = (code, k) => new Date(end.getFullYear(), end.getMonth(), end.getDate() + (+code.slice(0, 2) - 17) + k, +code.slice(2, 4), +code.slice(4, 6)).getTime();
  const last = at(src[src.length - 1][0], 0); // the source's end on the window's last day
  const cycle = src.filter(([c]) => at(c, 0) > last - DAY); // one day of the source
  const pts = [];
  for (let k = -Math.ceil((t1 - t0) / DAY) - 1; k <= 1; k++) for (const [c, v] of cycle) pts.push([at(c, k), v]);
  pts.sort((a, b) => a[0] - b[0]);
  const before = pts.filter(p => p[0] < t0).pop(), out = [];
  if (before) out.push({s: String(before[1]), lu: t0 / 1000, a: {}}); // the state at the window start, like HA
  for (const [t, v] of pts) if (t >= t0 && t <= t1) out.push({s: String(v), lu: t / 1000});
  return out;
}
/* ---- fake weather.get_forecasts (daily) ---- */
function forecasts(entity_id) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  if (entity_id !== "weather.bungalo_weather") return {forecast: []};
  return {forecast: [
    {datetime: new Date(+d0 + 12 * 36e5).toISOString(), condition: "rainy", temperature: 59, templow: 42, precipitation_probability: 80, humidity: 76},
    {datetime: new Date(+d0 + 36 * 36e5).toISOString(), condition: "pouring", temperature: 59, templow: 51, precipitation_probability: 100, humidity: 90},
  ]};
}
function install(h) {
  if (!h || h.__jamRange) return;
  h.__jamRange = true;
  window.__wsForecast = window.__wsForecast || [];
  const prevWS = h.callWS;
  h.callWS = function (msg) {
    if (msg && msg.type === "history/history_during_period") {
      const t0 = Date.parse(msg.start_time), t1 = msg.end_time ? Date.parse(msg.end_time) : Date.now(), mine = {}, rest = [];
      for (const id of msg.entity_ids) { const r = rows(id, t0, t1); if (r) { if (r.length) mine[id] = r; } else rest.push(id); }
      if (!Object.keys(mine).length && rest.length === msg.entity_ids.length) return prevWS.call(this, msg);
      if (window.__ws) window.__ws.push(msg);
      const inner = rest.length && prevWS ? prevWS.call(this, {...msg, entity_ids: rest, __inner: true}) : Promise.resolve({});
      return inner.then(o => ({...(o || {}), ...mine}));
    }
    if (msg && msg.type === "call_service" && msg.domain === "weather" && msg.service === "get_forecasts") {
      window.__wsForecast.push(msg);
      const ids = [].concat((msg.target && msg.target.entity_id) || []), response = {};
      for (const id of ids) response[id] = forecasts(id);
      return new Promise(res => setTimeout(() => res({context: {id: "fake"}, response}), 20));
    }
    return prevWS ? prevWS.call(this, msg) : Promise.reject(new Error("unknown command " + (msg && msg.type)));
  };
}
/* index.html assigns window.__hass right before it creates the cards: hook that assignment (chaining 40-data's hook). */
const prev = Object.getOwnPropertyDescriptor(window, "__hass");
let val = prev && "value" in prev ? prev.value : undefined;
if (val) install(val);
try {
  Object.defineProperty(window, "__hass", {configurable: true, enumerable: true,
    get() { return prev && prev.get ? prev.get.call(window) : val; },
    set(h) { if (prev && prev.set) prev.set.call(window, h); else val = h; install(h); }});
} catch (e) { console.warn("42-graph-range: cannot hook window.__hass", e); }
}
