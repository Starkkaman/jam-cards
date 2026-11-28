// Preview fixture: jam-humidifier (2026-11-27) on the master bedroom dehumidifier as Home Assistant reports it (humidifier
// device_class dehumidifier, target 35-85 in 5s, modes normal / comfort; fan 33 / 66 / 100 = low / mid / high, percentage_step
// 33.3; the continuous switch, which sets the target to 15; tank full + problem binary sensors). Six cards: running (room 67,
// target 50, normal, fan low), continuous (target 15), comfort (title-case mode names, teal accent), tank full, off (with a
// fault), offline. Check: preview/checks/66-humidifier.js.
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
const HU = (id, state, o = {}) => st(`humidifier.${id}`, state, state === "unavailable" ? {friendly_name: o.name} : {
  friendly_name: o.name, device_class: "dehumidifier", min_humidity: 35, max_humidity: 85, target_humidity_step: 5,
  available_modes: ["normal", "comfort"], mode: o.mode || "normal", humidity: o.target ?? 50, current_humidity: o.room ?? 67,
  action: state === "on" ? "drying" : "off", supported_features: 1});
const FAN = (id, state, pct) => st(`fan.${id}`, state, state === "unavailable" ? {} : {friendly_name: "Dehumidifier fan",
  percentage: state === "on" ? pct : 0, percentage_step: 33.333333333333336, preset_modes: null, supported_features: 1});
const set = id => ({
  fan_entity: `fan.${id}`, continuous_entity: `switch.${id}_continuous`,
  tank_entity: `binary_sensor.${id}_tank`, problem_entity: `binary_sensor.${id}_problem`});
const sib = (id, {cont = "off", tank = "off", problem = "off", code = 0} = {}) => [
  st(`switch.${id}_continuous`, cont, {friendly_name: "Continuous"}),
  st(`binary_sensor.${id}_tank`, tank, {friendly_name: "Tank full", device_class: "problem"}),
  st(`binary_sensor.${id}_problem`, problem, {friendly_name: "Problem", device_class: "problem", fault_code: code})];
const NAMES = {normal: "Dehumidify", comfort: "Comfort"};
jamPreview.add({
  states: [
    HU("master_bedroom_dehumidifier", "on", {name: "Master Bedroom Dehumidifier"}), FAN("master_bedroom_dehumidifier", "on", 33), ...sib("master_bedroom_dehumidifier"),
    HU("hu_cont", "on", {name: "Basement dehumidifier", target: 15, room: 72}), FAN("hu_cont", "on", 66), ...sib("hu_cont", {cont: "on"}),
    HU("hu_comfort", "on", {name: "Office dehumidifier", mode: "comfort", target: 55, room: 58}), FAN("hu_comfort", "on", 100), ...sib("hu_comfort"),
    HU("hu_tank", "on", {name: "Laundry dehumidifier", target: 45, room: 64}), FAN("hu_tank", "on", 33), ...sib("hu_tank", {tank: "on"}),
    HU("hu_off", "off", {name: "Guest room dehumidifier", target: 50, room: 61}), FAN("hu_off", "off", 0), ...sib("hu_off", {problem: "on", code: "E3"}),
    HU("hu_gone", "unavailable", {name: "Garage dehumidifier"}), FAN("hu_gone", "unavailable"),
    st("switch.hu_gone_continuous", "unavailable", {}), st("binary_sensor.hu_gone_tank", "unavailable", {}), st("binary_sensor.hu_gone_problem", "unavailable", {}),
  ],
  sections: [
    ["wide", [
      {type: "custom:jam-humidifier", entity: "humidifier.master_bedroom_dehumidifier", name: "Bedroom dehumidifier", mode_names: NAMES, ...set("master_bedroom_dehumidifier")},
      {type: "custom:jam-humidifier", entity: "humidifier.hu_cont", mode_names: NAMES, ...set("hu_cont")},
      {type: "custom:jam-humidifier", entity: "humidifier.hu_comfort", accent: "teal", ...set("hu_comfort")},
    ]],
    ["wide", [
      {type: "custom:jam-humidifier", entity: "humidifier.hu_tank", mode_names: NAMES, ...set("hu_tank")},
      {type: "custom:jam-humidifier", entity: "humidifier.hu_off", mode_names: NAMES, ...set("hu_off")},
      {type: "custom:jam-humidifier", entity: "humidifier.hu_gone", mode_names: NAMES, ...set("hu_gone")},
    ]],
  ],
});
}
