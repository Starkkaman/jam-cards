// Preview fixture (states + registry + services + websocket only, no cards): Jamfin on the living room TV for jam-jamfin
// (1.8.0), as jamfin-ha 0.3.0 names it: device "Phoster" (dev_phoster, config entry 01JFENTRY0PHOSTER), media_player.phoster_3
// and its siblings (sensor.phoster_playback / _media_kind / _chapter / _segment / _profile / _film_colour / _movie_night,
// select.phoster_audio_track / _subtitles / _chapter, button.phoster_next_chapter / _previous_chapter / _skip_segment / _go_home /
// _start_movie_night, image.phoster_poster / _backdrop / _logo / _thumbnail, event.phoster_jamfin_moments), the TV
// media_player.living_room_phoster_android_tv and its launcher select.hisense_tv_launch_app. Artwork = flat colour blocks
// (data: SVG, no network). preview/checks/99-hifi-jamfin.js mounts its own cards.
//   window.__jamfin = {variants: {playing, paused, trailer, idle, setup, lobby, reveal, match, countdown, tie, bracket, champion},
//     apply(hass, name) -> a new hass with that variant's states, token (the join_url's secret, for the leak check)};
//   the base states are "playing" (Arrival, chapter 5 of 12, segment intermission with a skip action) as jamfin-ha 0.4.0 reports
//   them: the chapter select's chapters [{start, name}], the movie night sensor's themes [{id, name, group}], matchup / champion
//   posters (/api/jamfin/<entry>/art/poster/<id>?token=…; match = none, tie = a private side's null), jamfin.browse
//   (call_service with return_response, path continue: items with position / runtime / poster); legacy / setup_old / idle_old
//   = the same without them (pre-0.4.0: no chapters list, no themes, no browse service: the Continue folder of browse_media);
//   hass.callWS answers media_player/browse_media (root: Continue watching, Films, Series; their items) and
//   media_player/search_media (films whose title matches), and records each message in window.__ws.
{
const {st} = jamPreview;
const MP = "media_player.phoster_3", DEV = "dev_phoster", ENTRY = "01JFENTRY0PHOSTER", TV = "media_player.living_room_phoster_android_tv";
const TOKEN = "jf9c2e7a41tok";
const block = (c, w = 200, h = 300) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${c}"/><rect x="12%" y="62%" width="76%" height="6%" fill="#ffffff" opacity=".35"/></svg>`);
const hex = n => n.toString(16).padStart(2, "0").repeat(16);
const FILMS = [["Arrival", 2016, "#5d7178"], ["Paddington 2", 2017, "#b4553a"], ["The Iron Giant", 1999, "#3b5a7a"], ["Spirited Away", 2001, "#6b8d5a"],
  ["Hot Fuzz", 2007, "#8a6b2f"], ["Moon", 2009, "#555a66"], ["Amélie", 2001, "#8f3b3b"], ["The Princess Bride", 1987, "#7a5a8a"], ["Heat", 1995, "#2f4f63"],
  ["Arrietty", 2010, "#5b7d4d"], ["Elf", 2003, "#3f7a4f"], ["Klaus", 2019, "#9a5a2a"]];
const item = ([t, y, c], i) => ({title: `${t} (${y})`, media_class: "movie", media_content_type: "movie", media_content_id: "item:" + hex(i + 1), can_play: true, can_expand: false, thumbnail: block(c)});
const ITEMS = FILMS.map(item);
const BROWSE = {
  "": {title: "Jamfin", media_class: "directory", media_content_id: "", can_expand: true, can_play: false, children: [
    {title: "Continue watching", media_class: "directory", media_content_type: "directory", media_content_id: "continue", can_expand: true, can_play: false},
    {title: "Films", media_class: "directory", media_content_type: "directory", media_content_id: "films", can_expand: true, can_play: false},
    {title: "Series", media_class: "directory", media_content_type: "directory", media_content_id: "series", can_expand: true, can_play: false}]},
  continue: {title: "Continue watching", media_class: "directory", media_content_id: "continue", can_expand: true, children: [ITEMS[5], ITEMS[1], ITEMS[8]]},
  films: {title: "Films", media_class: "directory", media_content_id: "films", can_expand: true, children: ITEMS},
  series: {title: "Series", media_class: "directory", media_content_id: "series", can_expand: true, children: [
    {title: "Bluey (2018)", media_class: "tv_show", media_content_type: "tv_show", media_content_id: "series:bluey", can_play: false, can_expand: true, thumbnail: block("#4f86b0")}]},
  "series:bluey": {title: "Bluey", media_class: "tv_show", media_content_id: "series:bluey", can_expand: true, children: [
    {title: "Sleepytime", media_class: "episode", media_content_type: "episode", media_content_id: "item:" + hex(40), can_play: true, can_expand: false, thumbnail: block("#4f86b0")}]},
};
const ISO = s => new Date(Date.now() + s * 1000).toISOString();
const ART = id => `/api/jamfin/${ENTRY}/art/poster/${id}?token=run1a7`; // 0.4.0 art URLs (HA-relative, a per-run token); checks route /api/jamfin/**
const THEMES = [{id: "comfort", name: "Comfort films", group: "Mood"}, {id: "feelgood", name: "Feel-good", group: "Mood"}, {id: "xmas", name: "Christmas", group: "Season"},
  {id: "halloween", name: "Halloween", group: "Season"}, {id: "animated", name: "Animated", group: "Style"}, {id: "cult", name: "Cult classics", group: "Style"}];
const CHAPTERS = ["Opening", "The Shells", "Abbott and Costello", "Non-zero Sum", "The Heptapods", "Time", "Hannah", "Weapon", "The Call", "Twelve", "Sapir–Whorf", "Louise"];
const FEAT = 1 | 2 | 16 | 32 | 512 | 4096 | 16384 | 131072 | 4194304;
const mpPlaying = (state, extra) => st(MP, state, {friendly_name: "Phoster", media_title: "Arrival", media_content_id: hex(1), media_content_type: "movie", kind: "film",
  media_duration: 6960, media_position: 2541, media_position_updated_at: ISO(-4), entity_picture: block("#5d7178"), source: "Jamfin TV", private: false, supported_features: FEAT, ...(extra || {})});
const PLAYERS = (picked) => [{name: "Isaac", emoji: "", colour: "#e0773a", picked: picked[0], of: 3, away: false, host: true},
  {name: "Mara", emoji: "", colour: "#6aa6d8", picked: picked[1], of: 3, away: false, host: false},
  {name: "Theo", emoji: "", colour: "#9ccc65", picked: picked[2], of: 3, away: false, host: false},
  {name: "Juno", emoji: "", colour: "#c78bd6", picked: picked[3], of: 3, away: false, host: false}];
const MN = (phase, a) => st("sensor.phoster_movie_night", phase, {friendly_name: "Phoster Movie night", theme: "Comfort films", picks_per_player: 3, auto_advance: true, host: "Isaac",
  join_url: `https://jamfin.example/join/${TOKEN}`, players: PLAYERS([3, 3, 3, 3]), round: 1, round_name: "Quarter-finals", match: 2, matches_in_round: 4, ...(a || {})});
const PAIR = {a: {id: hex(2), title: "Paddington 2", year: 2017}, b: {id: hex(3), title: "The Iron Giant", year: 1999}};
const PAIRP = {a: {...PAIR.a, poster: ART(hex(2))}, b: {...PAIR.b, poster: ART(hex(3))}}; // 0.4.0 posters (match = the fallback: none)
const idleMp = st(MP, "idle", {friendly_name: "Phoster", source: "Jamfin TV", supported_features: FEAT});
const none = id => st(id, "none", {});
const offSeg = [st("sensor.phoster_segment", "none", {}), st("sensor.phoster_chapter", "none", {})];
const CH_STARTS = [0, 410, 905, 1520, 2280, 2890, 3420, 4010, 4620, 5240, 5880, 6420];
const CD = {reveal: 9, countdown: 7, tie: 5, bracket: 8}; // countdown_ends_at: seconds after apply()
const VARIANTS = {
  playing: [],
  // before 0.4.0: no chapters list (ticks = the starts seen so far), no themes, no posters, no jamfin.browse (see apply)
  legacy: [st("select.phoster_chapter", "The Heptapods", {options: CHAPTERS})],
  paused: [mpPlaying("paused", {media_position: 2702, media_position_updated_at: ISO(-60)}), st("sensor.phoster_playback", "paused", {app_state: "playing", title: "Arrival", kind: "film"}),
    st("sensor.phoster_segment", "none", {})],
  trailer: [idleMp, st("sensor.phoster_playback", "preview", {app_state: "browsing", preview_state: "playing", preview_kind: "trailer", preview_title: "Dune: Part Two"}),
    st("sensor.phoster_media_kind", "trailer", {}), ...offSeg],
  idle: [idleMp, st("sensor.phoster_playback", "idle", {app_state: "home"}), st("sensor.phoster_media_kind", "none", {}), ...offSeg],
  setup: [idleMp, ...offSeg],
  setup_old: [idleMp, ...offSeg, st("sensor.phoster_movie_night", "idle", {players: [], join_url: null})],
  idle_old: [idleMp, st("sensor.phoster_playback", "idle", {app_state: "home"}), st("sensor.phoster_media_kind", "none", {}), ...offSeg],
  lobby: [idleMp, ...offSeg, MN("lobby", {players: PLAYERS([3, 2, 3, 0])})],
  reveal: [idleMp, ...offSeg, MN("reveal", {auto_advance: false, countdown_kind: "reveal", countdown_ends_at: ISO(9)})],
  match: [idleMp, ...offSeg, MN("match", {matchup: {...PAIR, voted: ["Isaac", "Theo"]}})],
  countdown: [idleMp, ...offSeg, MN("countdown", {countdown_kind: "result", countdown_ends_at: ISO(7), matchup: {...PAIRP, voted: ["Isaac", "Mara", "Theo", "Juno"], winner: "a", votes_a: 3, votes_b: 1, coin_flip: false}})],
  tie: [idleMp, ...offSeg, MN("tie", {countdown_kind: "coin", countdown_ends_at: ISO(5), matchup: {a: {...PAIRP.a, poster: null}, b: PAIRP.b, voted: ["Isaac", "Mara", "Theo", "Juno"], votes_a: 2, votes_b: 2}})],
  bracket: [idleMp, ...offSeg, MN("bracket", {round: 2, round_name: "Semi-finals", countdown_kind: "next", countdown_ends_at: ISO(8), matchup: {...PAIR, winner: "a", votes_a: 3, votes_b: 1}})],
  champion: [idleMp, ...offSeg, MN("champion", {round: 3, round_name: "Final", champion: {id: hex(2), title: "Paddington 2", year: 2017, poster: ART(hex(2))}, matchup: {a: {id: hex(2), title: "Paddington 2", year: 2017}, b: {id: hex(9), title: "Heat", year: 1995}, winner: "a", votes_a: 3, votes_b: 1, coin_flip: false}})],
};
jamPreview.add({states: [
  mpPlaying("playing"),
  st(TV, "on", {friendly_name: "Living room TV", source: "Jamfin TV"}),
  st("select.hisense_tv_launch_app", "Jamfin TV", {friendly_name: "TV app", options: ["Jamfin TV", "YouTube", "Netflix", "Live TV"]}),
  st("sensor.phoster_playback", "playing", {friendly_name: "Phoster Playback", private: false, source: "Jamfin TV", app_state: "playing", title: "Arrival", kind: "film", series: null, preview_state: null}),
  st("sensor.phoster_media_kind", "film", {}),
  st("sensor.phoster_chapter", "The Heptapods", {index: 4, start: 2280, count: 12}),
  st("sensor.phoster_segment", "intermission", {start: 2520, end: 2700, action: "skip"}),
  st("sensor.phoster_profile", "Family", {}),
  st("sensor.phoster_film_colour", "#6f8a91", {accent: "#c9a46a", palette: ["#6f8a91", "#2c3438", "#c9a46a"], source: "backdrop"}),
  st("sensor.phoster_movie_night", "idle", {players: [], join_url: null, themes: THEMES}),
  st("select.phoster_audio_track", "English · Dolby Atmos 7.1", {options: ["English · Dolby Atmos 7.1", "English · Stereo", "Director’s commentary"]}),
  st("select.phoster_subtitles", "Off", {options: ["Off", "English", "English SDH", "Français"]}),
  st("select.phoster_chapter", "The Heptapods", {options: CHAPTERS, chapters: CHAPTERS.map((name, i) => ({start: CH_STARTS[i], name}))}),
  ...["next_chapter", "previous_chapter", "skip_segment", "go_home", "start_movie_night"].map(k => st("button.phoster_" + k, "unknown", {})),
  st("image.phoster_poster", "2026-12-03T19:00:00+00:00", {entity_picture: block("#5d7178")}),
  st("image.phoster_backdrop", "2026-12-03T19:00:00+00:00", {entity_picture: block("#40535a", 640, 360)}),
  st("event.phoster_jamfin_moments", "unknown", {event_types: ["chapter", "segment", "movie_night"]}),
]});
const ENT = {};
const reg = (id, tk) => { ENT[id] = {entity_id: id, device_id: DEV, platform: "jamfin", translation_key: tk, config_entry_id: ENTRY}; };
reg(MP, null);
for (const k of ["playback", "media_kind", "chapter", "segment", "profile", "film_colour", "movie_night"]) reg("sensor.phoster_" + k, k);
reg("select.phoster_audio_track", "audio_track"); reg("select.phoster_subtitles", "subtitle_track"); reg("select.phoster_chapter", "chapter");
for (const k of ["next_chapter", "previous_chapter", "skip_segment", "go_home", "start_movie_night"]) reg("button.phoster_" + k, k);
reg("image.phoster_poster", "poster"); reg("image.phoster_backdrop", "backdrop"); reg("image.phoster_logo", "logo"); reg("image.phoster_thumbnail", "thumb");
reg("event.phoster_jamfin_moments", "moments");
ENT[TV] = {entity_id: TV, device_id: "dev_lr_tv", platform: "androidtv_remote", area_id: "living_room"};
ENT["select.hisense_tv_launch_app"] = {entity_id: "select.hisense_tv_launch_app", device_id: "dev_lr_tv", platform: "template"};
const SERVICES = {jamfin: {play_item: {}, seek: {}, start_movie_night: {}, movienight_control: {}, movienight_trailer: {}, browse: {}}, select: {select_option: {}},
  button: {press: {}}, media_player: {media_play_pause: {}, media_seek: {}, media_stop: {}, turn_on: {}, play_media: {}}};
const ws = msg => {
  (window.__ws = window.__ws || []).push(msg);
  if (msg.type === "media_player/browse_media") {
    const r = BROWSE[msg.media_content_id || ""];
    return r ? Promise.resolve(JSON.parse(JSON.stringify(r))) : Promise.reject(Object.assign(new Error("Media not found"), {code: "browse_media_failed"}));
  }
  if (msg.type === "media_player/search_media") {
    const q = String(msg.search_query || "").toLowerCase();
    return Promise.resolve({version: 1, result: ITEMS.filter(x => x.title.toLowerCase().includes(q))});
  }
  if (msg.type === "call_service" && msg.domain === "jamfin" && msg.service === "browse" && msg.return_response) {
    const d = msg.service_data || {};
    if (d.path !== "continue") return Promise.resolve({context: {}, response: {items: []}});
    const it = (i, pos, run) => ({id: hex(i + 1), title: FILMS[i][0], year: FILMS[i][1], kind: "film", position: pos, runtime: run, played: false, poster: ART(hex(i + 1)), thumb: null, backdrop: null});
    return Promise.resolve({context: {}, response: {items: [it(5, 3140, 5820), it(1, 2210, 6180), it(8, 7020, 10260)]}});
  }
  return Promise.reject(new Error("Unknown command"));
};
window.__jamfin = {
  token: TOKEN, entry: ENTRY, variants: Object.keys(VARIANTS),
  apply(h, name) {
    const base = window.__jamfin.base, states = {...h.states};
    for (const id in base) states[id] = base[id];
    for (const s of VARIANTS[name] || []) states[s.entity_id] = {...s, attributes: {...s.attributes}, last_changed: new Date().toISOString()};
    // a fresh position stamp each time (the progress extrapolates from it)
    const mn = states["sensor.phoster_movie_night"];
    if (mn && mn.attributes.countdown_ends_at) states["sensor.phoster_movie_night"] = {...mn, attributes: {...mn.attributes, countdown_ends_at: ISO(CD[name] || 8)}};
    if (states[MP].attributes.media_position_updated_at) states[MP] = {...states[MP], attributes: {...states[MP].attributes, media_position_updated_at: ISO(-4)}};
    const out = Object.assign(Object.create(Object.getPrototypeOf(h)), h, {states});
    if (name === "legacy" || name === "idle_old") { const sv = {...h.services, jamfin: {...h.services.jamfin}}; delete sv.jamfin.browse; out.services = sv; } // jamfin-ha < 0.4.0
    return out;
  },
};
const install = h => {
  if (!h || h.__jamJamfin) return;
  h.__jamJamfin = true;
  h.entities = {...(h.entities || {}), ...ENT};
  h.devices = {...(h.devices || {}), [DEV]: {id: DEV, name: "Phoster", manufacturer: "Jamfin", config_entries: [ENTRY], primary_config_entry: ENTRY, area_id: "living_room"},
    dev_lr_tv: {id: "dev_lr_tv", name: "Living room TV", area_id: "living_room"}};
  h.areas = {living_room: {area_id: "living_room", name: "Living room"}, ...(h.areas || {})};
  const sv = h.services || {};
  for (const d in SERVICES) sv[d] = {...(sv[d] || {}), ...SERVICES[d]};
  h.services = sv;
  const prevWS = h.callWS;
  h.callWS = msg => (msg && ((/^media_player\/(browse|search)_media$/.test(msg.type) && msg.entity_id === MP) || (msg.type === "call_service" && msg.domain === "jamfin")) ? ws(msg) : prevWS ? prevWS.call(h, msg) : Promise.reject(new Error("Unknown command")));
  const base = {};
  for (const id of Object.keys(h.states || {})) if (/phoster|hisense_tv_launch_app/.test(id)) base[id] = h.states[id];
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
} catch (e) { console.warn("65-jamfin: cannot hook window.__hass", e); }
}
