// Preview fixture: jam-whats-on (the House C "What's on" card of jam-home's Jam Control v2, approved round 7). Own wo_*
// entities shaped like the live house on 2026-11-17: the living room and kitchen lamps on (one dim WLED), the master bedroom
// and Marissa's room with two lights offline each, a tree / purifier / TV switch running, a dehumidifier on, a fan off.
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
const L = (name, extra) => ({friendly_name: name, supported_color_modes: ["color_temp", "hs"], min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500, ...extra});
const lit = (name, brightness, rgb, extra) => L(name, {brightness, color_mode: "hs", rgb_color: rgb, ...extra});
const T = (name, v) => st(`sensor.wo_${name}_temperature`, v, {friendly_name: `${name} temperature`, unit_of_measurement: "°F", device_class: "temperature"});
const H = (name, v) => st(`sensor.wo_${name}_humidity`, v, {friendly_name: `${name} humidity`, unit_of_measurement: "%", device_class: "humidity"});
jamPreview.add({
  states: [
    st("light.wo_living", "on", lit("Living room", 204, [255, 166, 87])),
    st("light.wo_tv_light", "on", lit("TV light", 60, [255, 170, 0])),
    st("light.wo_kitchen_lamp", "on", lit("Kitchen lamp", 230, [255, 160, 80])),
    st("light.wo_stove", "on", L("Stove lights", {brightness: 90, color_mode: "color_temp", color_temp_kelvin: 2700})),
    st("light.wo_master_ceiling", "unavailable", L("Ceiling")),
    st("light.wo_dresser", "off", L("Dresser")),
    st("light.wo_isaac_side", "off", L("Isaac's side")),
    st("light.wo_amber_side", "unavailable", L("Amber's side")),
    st("light.wo_ceiling_1", "unavailable", L("Ceiling 1")),
    st("light.wo_ceiling_2", "unavailable", L("Ceiling 2")),
    st("light.wo_torchiere", "off", L("Torchiere")),
    st("light.wo_left_sconce", "off", L("Left sconce")),
    st("light.wo_right_sconce", "off", L("Right sconce")),
    st("light.wo_carport", "off", L("Car port")),
    st("switch.wo_tree", "on", {friendly_name: "Tree"}),
    st("fan.wo_purifier", "on", {friendly_name: "Air purifier", percentage: 40}),
    st("switch.wo_tv_power", "on", {friendly_name: "TV power"}),
    st("switch.wo_ipad_screen", "on", {friendly_name: "iPad screen"}),
    st("switch.wo_dehumidifier", "on", {friendly_name: "Dehumidifier"}),
    st("switch.wo_bedroom_fan", "off", {friendly_name: "Bedroom fan"}),
    st("input_select.wo_living_screensaver", "Photos", {friendly_name: "iPad screensaver", options: ["Photos", "Clock", "Off"]}),
    T("living", "67.2"), H("living", "62"), T("kitchen", "68.3"), H("kitchen", "60.1"), T("master", "66.8"), H("master", "63.7"),
    T("marissa", "62.5"), H("marissa", "70.8"),
  ],
  sections: [
    ["", [{type: "custom:jam-whats-on", rooms: [
      {name: "Living room", temperature: "sensor.wo_living_temperature", humidity: "sensor.wo_living_humidity",
        lights: ["light.wo_living", {entity: "light.wo_tv_light", name: "TV light"}],
        others: [{entity: "switch.wo_tree", icon: "tree"}, "fan.wo_purifier", {entity: "switch.wo_tv_power", name: "TV", icon: "tv"},
          {entity: "switch.wo_ipad_screen", kind: "set"}],
        sheet: [{type: "custom:jam-choice", entity: "input_select.wo_living_screensaver", name: "iPad screensaver"}]},
      {name: "Kitchen", temperature: "sensor.wo_kitchen_temperature", humidity: "sensor.wo_kitchen_humidity",
        lights: ["light.wo_kitchen_lamp", "light.wo_stove"]},
      {name: "Master bedroom", temperature: "sensor.wo_master_temperature", humidity: "sensor.wo_master_humidity",
        lights: ["light.wo_master_ceiling", "light.wo_dresser", "light.wo_isaac_side", "light.wo_amber_side"], others: ["switch.wo_dehumidifier"]},
      {name: "Marissa's room", temperature: "sensor.wo_marissa_temperature", humidity: "sensor.wo_marissa_humidity",
        lights: ["light.wo_ceiling_1", "light.wo_ceiling_2", "light.wo_torchiere", "light.wo_left_sconce", "light.wo_right_sconce"],
        others: ["switch.wo_bedroom_fan"]},
      {name: "Outside", lights: ["light.wo_carport"]},
    ]}]],
  ],
});
}
