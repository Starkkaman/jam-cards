// Preview fixture: jam-light (group in its colour, kitchen lamp at 2000 K, WLED with presets (violet: label plates), off,
// brightness-only, unavailable; round 3: a 3-bulb "Stove lights" group with one bulb off as member_bands full (V2) and
// corner (V1), a deep-blue light (paper text), a pink light (ink text)) + a jam-popup opened by "#livingroom-popup".
// Fakes hass.callWS for frontend/{get,set}_user_data.
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
const LR = ["light.kajplats_e26_cws_globe_1100lm", "light.living_room_floor_lamp"];
jamPreview.add({
  states: [
    st("light.living_room", "on", {friendly_name: "Living room", entity_id: LR, supported_color_modes: ["color_temp", "hs", "xy"],
      color_mode: "xy", brightness: 191, rgb_color: [255, 159, 71], hs_color: [28.9, 72.3], xy_color: [0.546, 0.389],
      min_color_temp_kelvin: 1801, max_color_temp_kelvin: 6535}),
    st("light.kajplats_e26_cws_globe_1100lm", "on", {friendly_name: "Table Lamp", supported_color_modes: ["color_temp", "xy"],
      color_mode: "color_temp", brightness: 191, color_temp_kelvin: 2500, min_color_temp_kelvin: 1801, max_color_temp_kelvin: 6535,
      rgb_color: [255, 159, 70], xy_color: [0.546, 0.389], hs_color: [28.874, 72.522]}),
    // Kept off: preview/checks/00-tv.js uses it as an off light.
    st("light.living_room_floor_lamp", "off", {friendly_name: "Floor Lamp", supported_color_modes: ["color_temp", "hs", "xy"],
      color_mode: null, brightness: null, color_temp_kelvin: null, min_color_temp_kelvin: 1801, max_color_temp_kelvin: 6535, rgb_color: null}),
    st("light.kitchen_lamp", "on", {friendly_name: "Kitchen lamp", supported_color_modes: ["color_temp"], color_mode: "color_temp",
      brightness: 143, color_temp_kelvin: 2000, min_color_temp_kelvin: 2000, max_color_temp_kelvin: 5000, rgb_color: [255, 137, 14]}),
    st("light.wled", "on", {friendly_name: "TV light", supported_color_modes: ["color_temp", "rgbww"], color_mode: "rgbww", brightness: 82,
      rgb_color: [140, 60, 255], hs_color: [266, 76.5], min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6535}),
    st("select.wled_preset", "Vibes", {friendly_name: "TV light Preset",
      options: ["Bright Vibes", "Halloween", "Movie Time", "Rainbow", "Spring", "Standard", "Vibes", "Vibes (warm)"]}),
    st("light.tree", "off", {friendly_name: "Tree", supported_color_modes: ["color_temp", "hs"], color_mode: null, brightness: null,
      min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500}),
    st("light.garage", "on", {friendly_name: "Garage", supported_color_modes: ["brightness"], color_mode: "brightness", brightness: 128}),
    st("light.hall", "unavailable", {friendly_name: "Hall", supported_color_modes: ["brightness"]}),
    st("script.jam_light_off_in", "off", {friendly_name: "Jam light off in"}),
    st("light.porch", "on", {friendly_name: "Porch", supported_color_modes: ["color_temp"], color_mode: "color_temp", brightness: 200, color_temp_kelvin: 2700}),
    st("switch.mood_lighting", "on", {friendly_name: "Mood Lighting"}),
    // Round 3: group with vertical member bands (one bulb off), single colour lights on light / dark faces.
    st("light.stove_lights", "on", {friendly_name: "Stove lights", entity_id: ["light.stove_1", "light.stove_2", "light.stove_3"],
      supported_color_modes: ["hs"], color_mode: "hs", brightness: 153, rgb_color: [255, 140, 70]}),
    st("light.stove_1", "on", {friendly_name: "Stove 1", supported_color_modes: ["hs"], color_mode: "hs", brightness: 153, rgb_color: [255, 106, 61]}),
    st("light.stove_2", "on", {friendly_name: "Stove 2", supported_color_modes: ["hs"], color_mode: "hs", brightness: 153, rgb_color: [255, 179, 71]}),
    st("light.stove_3", "off", {friendly_name: "Stove 3", supported_color_modes: ["hs"], color_mode: null, brightness: null, rgb_color: null}),
    st("light.night", "on", {friendly_name: "Night light", supported_color_modes: ["hs"], color_mode: "hs", brightness: 60, rgb_color: [0, 0, 255]}),
    st("light.bedside", "on", {friendly_name: "Bedside", supported_color_modes: ["hs", "color_temp"], color_mode: "hs", brightness: 230, rgb_color: [255, 100, 180],
      min_color_temp_kelvin: 2200, max_color_temp_kelvin: 6500}),
    // 2026-12-01, group member selection (states only; preview/checks/99-hifi-light-group.js opens them on scratch cards):
    // gs_sconces = 2 members on at the same white; the group reports xy only (groups can disagree with their members), the
    // members color_temp + xy, so the whites must come from the members. gs_stove = 1 on (hs) + 1 off. gs_hall = 1 on +
    // 1 unavailable. gs_lamp = a single light in hs mode that also has color_temp (the whites + kelvin slider must show).
    st("light.gs_sconces", "on", {friendly_name: "Sconces", entity_id: ["light.gs_sconce_l", "light.gs_sconce_r"], supported_color_modes: ["xy"],
      color_mode: "xy", brightness: 128, rgb_color: [255, 196, 137], xy_color: [0.46, 0.41], hs_color: [30, 46]}),
    st("light.gs_sconce_l", "on", {friendly_name: "Sconces Left", supported_color_modes: ["color_temp", "xy"], color_mode: "color_temp", brightness: 102,
      color_temp_kelvin: 2700, min_color_temp_kelvin: 2202, max_color_temp_kelvin: 6535, rgb_color: [255, 167, 87]}),
    st("light.gs_sconce_r", "on", {friendly_name: "Sconces Right", supported_color_modes: ["color_temp", "xy"], color_mode: "color_temp", brightness: 153,
      color_temp_kelvin: 2700, min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6000, rgb_color: [255, 167, 87]}),
    st("light.gs_stove", "on", {friendly_name: "Stove pair", entity_id: ["light.gs_stove_1", "light.gs_stove_2"], supported_color_modes: ["color_temp", "hs"],
      color_mode: "hs", brightness: 204, hs_color: [12, 80], rgb_color: [255, 85, 51], min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500}),
    st("light.gs_stove_1", "on", {friendly_name: "Stove pair 1", supported_color_modes: ["color_temp", "hs"], color_mode: "hs", brightness: 204,
      hs_color: [12, 80], rgb_color: [255, 85, 51], min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500}),
    st("light.gs_stove_2", "off", {friendly_name: "Stove pair 2", supported_color_modes: ["color_temp", "hs"], color_mode: null, brightness: null,
      min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500}),
    st("light.gs_hall", "on", {friendly_name: "Hall pair", entity_id: ["light.gs_hall_1", "light.gs_hall_2"], supported_color_modes: ["color_temp"],
      color_mode: "color_temp", brightness: 76, color_temp_kelvin: 4000, min_color_temp_kelvin: 2200, max_color_temp_kelvin: 6500}),
    st("light.gs_hall_1", "on", {friendly_name: "Hall pair 1", supported_color_modes: ["color_temp"], color_mode: "color_temp", brightness: 76,
      color_temp_kelvin: 4000, min_color_temp_kelvin: 2200, max_color_temp_kelvin: 6500}),
    st("light.gs_hall_2", "unavailable", {friendly_name: "Hall pair 2", supported_color_modes: ["color_temp"]}),
    st("light.gs_lamp", "on", {friendly_name: "Reading lamp", supported_color_modes: ["color_temp", "hs"], color_mode: "hs", brightness: 178,
      hs_color: [200, 70], rgb_color: [77, 190, 255], color_temp_kelvin: null, min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500}),
    // 2026-12-02 (preview/checks/99-hifi-light-fit.js): an on / off-only light (no brightness, no colour) next to light.kitchen_lamp
    // (colour temperature only) and light.garage (brightness only).
    st("light.gs_onoff", "on", {friendly_name: "Porch post", supported_color_modes: ["onoff"], color_mode: "onoff"}),
    // Used by preview/fixtures/60-house.js (jam-scenes current_entity) and the jam-popup below.
    st("input_select.light_scenes", "Movie Time", {friendly_name: "Light Scenes", options: ["Normal", "Movie Time", "Vibes"]}),
  ],
  sections: [
    ["", jamPreview.room("living", [
      {type: "custom:jam-heading", kicker: "Lights", title: "Living room"},
      ["half", {type: "custom:jam-light", entity: "light.living_room", kicker: "Living room"}],
      ["half", {type: "custom:jam-light", entity: "light.kitchen_lamp", whites: [{name: "Cozy", kelvin: 2200}, {name: "Daylight", kelvin: 6500}],
        tap_action: {action: "perform-action", perform_action: "light.toggle", target: {entity_id: "light.kitchen_lamp"},
          data: {color_temp_kelvin: 2700, brightness_pct: 80}},
        presets: [{name: "Reading", color_temp_kelvin: 4000, brightness_pct: 100}]}],
      ["half", {type: "custom:jam-light", entity: "light.wled", preset_entity: "select.wled_preset", kicker: "Living room"}],
      ["half", {type: "custom:jam-light", entity: "light.tree"}],
      ["half", {type: "custom:jam-light", entity: "light.garage"}],
      ["half", {type: "custom:jam-light", entity: "light.hall"}],
      // 0.3.5: a switch key (size normal) next to a light card is exactly as tall (84 px).
      ["half", {type: "custom:jam-button", entity: "switch.mood_lighting", name: "Tree", size: "normal"}],
      ["half", {type: "custom:jam-light", entity: "light.porch"}],
      ["half", {type: "custom:jam-light", entity: "light.stove_lights"}],
      ["half", {type: "custom:jam-light", entity: "light.stove_lights", name: "Stove V1", member_bands: "corner"}],
      ["half", {type: "custom:jam-light", entity: "light.night"}],
      ["half", {type: "custom:jam-light", entity: "light.bedside"}],
      // Opener: a tile whose tap navigates to the pop-up hash.
      {type: "custom:jam-tile", entity: "input_select.light_scenes", name: "Open living room pop-up", control: "none",
        tap_action: {action: "navigate", navigation_path: "#livingroom-popup"}},
      {type: "custom:jam-popup", hash: "#livingroom-popup", kicker: "Pop-up", title: "Living room", cards: [
        {type: "custom:jam-light", entity: "light.kajplats_e26_cws_globe_1100lm"},
        {type: "custom:jam-light", entity: "light.living_room_floor_lamp"},
        {type: "custom:jam-choice", entity: "input_select.light_scenes"},
      ]},
    ])],
  ],
});
// Fake per-user frontend storage (hass is created after the fixtures; DOMContentLoaded runs after that script).
window.__userData = {jam_colors: [[255, 60, 140], [90, 160, 255], [255, 120, 40], [140, 60, 255]]};
window.__ws = [];
document.addEventListener("DOMContentLoaded", () => {
  // other messages go to the fake installed before (40-data's history, 1.1.0: replacing it lost the history after load)
  const prev = window.__hass.callWS;
  window.__hass.callWS = function (msg) {
    if (msg.type === "frontend/get_user_data" || msg.type === "frontend/set_user_data") window.__ws.push(JSON.parse(JSON.stringify(msg)));
    if (msg.type === "frontend/get_user_data") return Promise.resolve({value: window.__userData[msg.key] ?? null});
    if (msg.type === "frontend/set_user_data") { window.__userData[msg.key] = msg.value; return Promise.resolve(null); }
    if (prev) return prev.call(this, msg);
    window.__ws.push(JSON.parse(JSON.stringify(msg)));
    return Promise.reject(new Error("unknown command " + msg.type));
  };
});
}
