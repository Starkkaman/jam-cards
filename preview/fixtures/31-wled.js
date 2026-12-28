// Preview fixture (states + registry + services only, no cards): a WLED strip for the jam-light WLED pop-up (2026-12-01),
// modelled on the live strip (WLED 16.0.1, 44 LEDs, one segment; segment 0 then: fx 115 Blends, pal 4 "* Color Gradient",
// col [[255,175,84],[255,106,0],[255,0,85]], sx 54, ix 10). preview/checks/99-hifi-wled.js mounts its own cards.
//   - light.wl_strip (platform wled, device dev_wl_strip): effect_list (40 WLED effects), effect Blends, rgbww;
//   - its device's siblings as HA's WLED integration names them: select.wl_strip_color_palette (24 palettes in WLED's order,
//     the four "* Color…" ones at 2-5), number.wl_strip_speed / _intensity (0-255), select.wl_strip_preset, plus the
//     playlist / live override selects and a segment-1 palette (never picked);
//   - sensor.wl_strip_segment "TV strip segment" (1.6.1): the strip's segment 0 as a REST sensor on WLED's /json/state reports
//     it (state = fx; attributes col (3 x [r, g, b, w]), pal, fx, sx, ix, c1, o1, o2, o3), found by jam-light's readback:
//     here the still gradient the pop-up sends (fx 65 "Palette", pal 4); window.__jamWledSeg = {still, blends} = the
//     attributes of that state and of the strip's state before 1.6.1 (fx 115 Blends, sx 54, ix 10), for the checks;
//     1.6.2: every state reports frz (false); __jamWledSeg.frozen = the strip after the Huey add-on painted a 5-colour
//     gradient LED by LED (frz true; col / fx / pal stale: the Blends state it froze over);
//   - light.wl_bare: a WLED light whose device has no siblings (no palette, speed or intensity);
//   - hass.services: light / select / number / script and rest_command.wled_json (the checks delete and restore it).
{
const {st} = jamPreview;
const FX = ["Solid", "Blink", "Breathe", "Wipe", "Wipe Random", "Random Colors", "Sweep", "Dynamic", "Colorloop", "Rainbow",
  "Scan", "Scan Dual", "Fade", "Theater", "Theater Rainbow", "Running", "Saw", "Twinkle", "Dissolve", "Dissolve Rnd",
  "Sparkle", "Sparkle Dark", "Sparkle+", "Strobe", "Strobe Rainbow", "Strobe Mega", "Blink Rainbow", "Android", "Chase",
  "Chase Random", "Chase Rainbow", "Aurora", "Stream", "Scanner", "Lighthouse", "Fireworks", "Rain", "Fire 2012", "Pacifica", "Blends"];
const PAL = ["Default", "* Random Cycle", "* Color 1", "* Colors 1&2", "* Color Gradient", "* Colors Only", "Party", "Cloud", "Lava",
  "Ocean", "Forest", "Rainbow", "Rainbow Bands", "Sunset", "Rivendell", "Breeze", "Red & Blue", "Yellowout", "Analogous", "Splash",
  "Pastel", "Sunset 2", "Beach", "Vintage"].sort(); // as HA lists them: alphabetical, not WLED's id order
jamPreview.add({
  states: [
    st("light.wl_strip", "on", {friendly_name: "TV strip", supported_color_modes: ["color_temp", "rgbww"], color_mode: "rgbww", brightness: 128,
      rgb_color: [255, 175, 84], rgbww_color: [255, 175, 84, 0, 0], hs_color: [31.6, 67.1], min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6535,
      effect: "Blends", effect_list: FX}),
    st("select.wl_strip_color_palette", "* Color Gradient", {friendly_name: "TV strip Color palette", options: PAL}),
    st("number.wl_strip_speed", "54", {friendly_name: "TV strip Speed", min: 0, max: 255, step: 1, mode: "slider"}),
    st("number.wl_strip_intensity", "10", {friendly_name: "TV strip Intensity", min: 0, max: 255, step: 1, mode: "slider"}),
    st("select.wl_strip_preset", "unknown", {friendly_name: "TV strip Preset", options: ["Movie", "Sunset", "Party", "Night light"]}),
    st("select.wl_strip_playlist", "unknown", {friendly_name: "TV strip Playlist", options: ["Evening"]}),
    st("select.wl_strip_live_override", "0", {friendly_name: "TV strip Live override", options: ["0", "1", "2"]}),
    st("select.wl_strip_segment_1_color_palette", "Party", {friendly_name: "TV strip Segment 1 color palette", options: PAL}),
    st("light.wl_bare", "on", {friendly_name: "Shelf strip", supported_color_modes: ["rgb"], color_mode: "rgb", brightness: 200,
      rgb_color: [90, 160, 255], effect: "Solid", effect_list: FX.slice(0, 12)}),
  ],
});
const SEG = {
  still: {friendly_name: "TV strip segment", col: [[255, 175, 84, 0], [255, 106, 0, 0], [255, 0, 85, 0]], pal: 4, fx: 65, sx: 0, ix: 112, c1: 0, o1: false, o2: false, o3: false, frz: false},
  blends: {friendly_name: "TV strip segment", col: [[255, 175, 84, 0], [255, 106, 0, 0], [255, 0, 85, 0]], pal: 4, fx: 115, sx: 54, ix: 10, c1: 128, o1: false, o2: false, o3: false, frz: false},
  frozen: {friendly_name: "TV strip segment", col: [[255, 175, 84, 0], [255, 106, 0, 0], [255, 0, 85, 0]], pal: 4, fx: 115, sx: 54, ix: 10, c1: 128, o1: false, o2: false, o3: false, frz: true},
};
window.__jamWledSeg = SEG;
jamPreview.add({states: [st("sensor.wl_strip_segment", "65", SEG.still)]});
const ENT = {};
const reg = (id, dev, tk) => { ENT[id] = {entity_id: id, device_id: dev, platform: "wled", translation_key: tk}; };
reg("light.wl_strip", "dev_wl_strip", null);
reg("select.wl_strip_color_palette", "dev_wl_strip", "color_palette");
reg("number.wl_strip_speed", "dev_wl_strip", "speed");
reg("number.wl_strip_intensity", "dev_wl_strip", "intensity");
reg("select.wl_strip_preset", "dev_wl_strip", "preset");
reg("select.wl_strip_playlist", "dev_wl_strip", "playlist");
reg("select.wl_strip_live_override", "dev_wl_strip", "live_override");
reg("select.wl_strip_segment_1_color_palette", "dev_wl_strip", "segment_color_palette");
reg("light.wl_bare", "dev_wl_bare", null);
const SERVICES = {light: {turn_on: {}, turn_off: {}, toggle: {}}, select: {select_option: {}}, number: {set_value: {}}, script: {turn_on: {}},
  homeassistant: {update_entity: {}}, rest_command: {wled_json: {}}};
const install = h => {
  if (!h || h.__jamWled) return;
  h.__jamWled = true;
  h.entities = {...(h.entities || {}), ...ENT};
  h.devices = {...(h.devices || {}), dev_wl_strip: {id: "dev_wl_strip", name: "TV strip", manufacturer: "WLED"}, dev_wl_bare: {id: "dev_wl_bare", name: "Shelf strip", manufacturer: "WLED"}};
  const sv = h.services || {};
  for (const d in SERVICES) sv[d] = {...(sv[d] || {}), ...SERVICES[d]};
  h.services = sv;
};
/* index.html assigns window.__hass right before it creates the cards: hook that assignment (chaining any earlier hook). */
const prev = Object.getOwnPropertyDescriptor(window, "__hass");
let val = prev && "value" in prev ? prev.value : undefined;
if (val) install(val);
try {
  Object.defineProperty(window, "__hass", {configurable: true, enumerable: true,
    get() { return prev && prev.get ? prev.get.call(window) : val; },
    set(h) { if (prev && prev.set) prev.set.call(window, h); else val = h; install(h); }});
} catch (e) { console.warn("31-wled: cannot hook window.__hass", e); }
}
