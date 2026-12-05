// Preview fixture (states + registry + services only, no cards): Jamfin on the living room TV for jam-tv's Jamfin
// (1.9.0, jamfin_entity), as jamfin-ha 0.4.0 names it: device "Phoster" (dev_phoster, config entry 01JFENTRY0PHOSTER),
// media_player.phoster_3 and its siblings (sensor.phoster_chapter / _segment, select.phoster_audio_track / _subtitles /
// _chapter, button.phoster_next_chapter / _previous_chapter / _skip_segment, image.phoster_poster); the TV
// media_player.living_room_phoster_android_tv on device "Phoster - Android TV" (its state stays 70-tv's), and a second
// Jamfin player (media_player.bedroom_shield_jamfin, device "Bedroom Shield") so auto-detect has to match by name.
// Artwork = flat colour blocks (data: SVG, no network). The base Jamfin states are idle (every jam-tv on the page stays as
// it was); preview/checks/99-hifi-tv-jamfin.js mounts its own cards with a variant:
//   window.__jamfin = {variants, entry, apply(hass, name) -> a new hass with that variant's states (fresh position stamps)}:
//   idle (base), playing (Arrival, chapter 5 of 12 "The Heptapods", no segment), paused (chapter 2, a skippable intro),
//   credits (playing, a skippable credits segment), offline (playing but jamfin_online false), legacy (playing, before 0.4.0:
//   no chapters list on the chapter select), single (the bedroom player gone: the only Jamfin player).
{
const {st} = jamPreview;
const MP = "media_player.phoster_3", DEV = "dev_phoster", ENTRY = "01JFENTRY0PHOSTER", TV = "media_player.living_room_phoster_android_tv";
const MP2 = "media_player.bedroom_shield_jamfin", DEV2 = "dev_bedroom_shield";
const block = (c, w = 200, h = 300) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${c}"/><rect x="12%" y="62%" width="76%" height="6%" fill="#ffffff" opacity=".35"/></svg>`);
const ISO = s => new Date(Date.now() + s * 1000).toISOString();
const CHAPTERS = ["Opening", "The Shells", "Abbott and Costello", "Non-zero Sum", "The Heptapods", "Time", "Hannah", "Weapon", "The Call", "Twelve", "Sapir–Whorf", "Louise"];
const CH_STARTS = [0, 410, 905, 1520, 2280, 2890, 3420, 4010, 4620, 5240, 5880, 6420];
const FEAT = 1 | 2 | 16 | 32 | 512 | 4096 | 16384 | 131072 | 4194304;
const mp = (state, extra) => st(MP, state, {friendly_name: "Phoster", media_title: "Arrival", media_content_id: "a1", media_content_type: "movie",
  media_duration: 6960, media_position: 2541, media_position_updated_at: ISO(-4), entity_picture: block("#40535a"), source: "Jamfin TV", jamfin_online: true,
  supported_features: FEAT, ...(extra || {})});
const chap = i => st("sensor.phoster_chapter", CHAPTERS[i], {friendly_name: "Phoster Chapter", index: i, start: CH_STARTS[i], count: 12});
const chapSel = (i, list) => st("select.phoster_chapter", CHAPTERS[i], {friendly_name: "Phoster Chapter", options: CHAPTERS, ...(list ? {chapters: CHAPTERS.map((name, k) => ({start: CH_STARTS[k], name}))} : {})});
const noSeg = st("sensor.phoster_segment", "none", {friendly_name: "Phoster Segment"});
const VARIANTS = {
  idle: [],
  playing: [mp("playing"), chap(4), chapSel(4, true), noSeg],
  paused: [mp("paused", {media_position: 95, media_position_updated_at: ISO(-60)}), chap(1), chapSel(1, true),
    st("sensor.phoster_segment", "intro", {friendly_name: "Phoster Segment", start: 60, end: 150, action: "skip"})],
  credits: [mp("playing", {media_position: 6500}), chap(11), chapSel(11, true),
    st("sensor.phoster_segment", "credits", {friendly_name: "Phoster Segment", start: 6480, end: 6960, action: "skip"})],
  offline: [mp("playing", {jamfin_online: false}), chap(4), chapSel(4, true), noSeg],
  legacy: [mp("playing"), chap(4), chapSel(4, false), noSeg],
  single: [mp("playing"), chap(4), chapSel(4, true), noSeg],
};
jamPreview.add({states: [
  st(MP, "idle", {friendly_name: "Phoster", source: "Jamfin TV", jamfin_online: true, supported_features: FEAT}),
  st(MP2, "idle", {friendly_name: "Bedroom Shield", jamfin_online: true, supported_features: FEAT}),
  st("sensor.phoster_chapter", "none", {friendly_name: "Phoster Chapter"}), noSeg,
  chapSel(0, true),
  st("select.phoster_audio_track", "English · Dolby Atmos 7.1", {friendly_name: "Phoster Audio track", options: ["English · Dolby Atmos 7.1", "English · Stereo", "Director’s commentary"]}),
  st("select.phoster_subtitles", "Off", {friendly_name: "Phoster Subtitles", options: ["Off", "English", "English SDH", "Français"]}),
  ...["next_chapter", "previous_chapter", "skip_segment"].map(k => st("button.phoster_" + k, "unknown", {})),
  st("image.phoster_poster", "2026-12-03T19:00:00+00:00", {entity_picture: block("#5d7178")}),
  st("select.hisense_tv_launch_app", "Jamfin TV", {friendly_name: "TV app", options: ["Jamfin TV", "YouTube", "Netflix", "Live TV"]}),
]});
const ENT = {};
const reg = (id, tk) => { ENT[id] = {entity_id: id, device_id: DEV, platform: "jamfin", translation_key: tk, config_entry_id: ENTRY}; };
reg(MP, null);
reg("sensor.phoster_chapter", "chapter"); reg("sensor.phoster_segment", "segment");
reg("select.phoster_audio_track", "audio_track"); reg("select.phoster_subtitles", "subtitle_track"); reg("select.phoster_chapter", "chapter");
for (const k of ["next_chapter", "previous_chapter", "skip_segment"]) reg("button.phoster_" + k, k);
reg("image.phoster_poster", "poster");
ENT[MP2] = {entity_id: MP2, device_id: DEV2, platform: "jamfin", translation_key: null, config_entry_id: "01JFENTRY0BEDROOM"};
ENT[TV] = {entity_id: TV, device_id: "dev_lr_tv", platform: "androidtv_remote", area_id: "living_room"};
ENT["select.hisense_tv_launch_app"] = {entity_id: "select.hisense_tv_launch_app", device_id: "dev_lr_tv", platform: "template"};
const SERVICES = {jamfin: {seek: {}}, select: {select_option: {}}, button: {press: {}}, media_player: {media_play_pause: {}, media_seek: {}, turn_on: {}}};
window.__jamfin = {
  entry: ENTRY, variants: Object.keys(VARIANTS),
  apply(h, name) {
    const base = window.__jamfin.base, states = {...h.states};
    for (const id in base) states[id] = base[id];
    for (const s of VARIANTS[name] || []) states[s.entity_id] = {...s, attributes: {...s.attributes}, last_changed: new Date().toISOString()};
    // a fresh position stamp each time (the position extrapolates from it)
    const m = states[MP];
    if (m.attributes.media_position_updated_at) states[MP] = {...m, attributes: {...m.attributes, media_position_updated_at: name === "paused" ? ISO(-60) : ISO(-4)}};
    const out = Object.assign(Object.create(Object.getPrototypeOf(h)), h, {states});
    if (name === "single") { const ents = {...h.entities}; delete ents[MP2]; delete states[MP2]; out.entities = ents; }
    return out;
  },
};
const install = h => {
  if (!h || h.__jamJamfin) return;
  h.__jamJamfin = true;
  h.entities = {...(h.entities || {}), ...ENT};
  h.devices = {...(h.devices || {}), [DEV]: {id: DEV, name: "Phoster", manufacturer: "Jamfin", config_entries: [ENTRY], primary_config_entry: ENTRY, area_id: "living_room"},
    [DEV2]: {id: DEV2, name: "Bedroom Shield", manufacturer: "Jamfin", config_entries: ["01JFENTRY0BEDROOM"], primary_config_entry: "01JFENTRY0BEDROOM"},
    dev_lr_tv: {id: "dev_lr_tv", name: "Phoster - Android TV", area_id: "living_room"}};
  h.areas = {living_room: {area_id: "living_room", name: "Living room"}, ...(h.areas || {})};
  const sv = h.services || {};
  for (const d in SERVICES) sv[d] = {...(sv[d] || {}), ...SERVICES[d]};
  h.services = sv;
  const base = {};
  for (const id of Object.keys(h.states || {})) if (/^(media_player\.phoster_3|media_player\.bedroom_shield_jamfin|[a-z]+\.phoster_)/.test(id)) base[id] = h.states[id];
  window.__jamfin.base = base;
};
/* index.html assigns window.__hass right before it creates the cards: hook that assignment (chaining any earlier hook). */
const prev = Object.getOwnPropertyDescriptor(window, "__hass");
let val = prev && "value" in prev ? prev.value : undefined;
if (val) install(val);
try {
  Object.defineProperty(window, "__hass", {configurable: true, enumerable: true,
    get() { return prev && prev.get ? prev.get.call(window) : val; },
    set(h) { if (prev && prev.set) prev.set.call(window, h); else val = h; install(h); }});
} catch (e) { console.warn("65-tv-jamfin: cannot hook window.__hass", e); }
}
