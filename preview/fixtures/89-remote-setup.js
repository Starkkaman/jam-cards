// Astrion Remote setup (jam-remote-setup): the Sanytron HA100's setup as the remote ran it on 2026-11-17 (options.config,
// the entity ids as they are), behind a fake of the astrion_remote 0.6.0 websocket API: config/get · validate · set (stale
// version = stale_config) · reset · undo_reset, tv_keys, the astrion_remote_config_changed event (subscribeEvents).
// Entry preview_astrion_old answers unknown_command (an integration before 0.6: the cards are read-only).
// window.__rsFake: {ws: [messages], db, change(entry) (a save elsewhere + its event), bump(entry) (a save elsewhere, no event)}.
{
const {st} = jamPreview;
const CONFIG = {"schema_version":1,"theme":{"calm":false,"mode":"night"},"timings":{"double_ms":350,"hold_ms":450,"keepalive_ms":300},"tv":{"context_entity":"sensor.hisense_tv_current_app","keytopic":"controlfreak/hisense_tv/key/set"},"keys":{"back":{"tap":{"hold":"passthrough","key":"BACK","type":"tv_key"}},"blue":{"tap":{"entity":"select.hisense_tv_picture_mode","title":"Picture","type":"choose"}},"down":{"tap":{"hold":"passthrough","key":"DPAD_DOWN","type":"tv_key"}},"green":{"tap":{"key":"MEDIA_AUDIO_TRACK","type":"tv_key"}},"home":{"hold":{"page":"now","type":"page"},"tap":{"key":"HOME","type":"tv_key"}},"left":{"tap":{"hold":"passthrough","key":"DPAD_LEFT","type":"tv_key"}},"menu":{"hold":{"cmd":"settings","type":"app"},"tap":{"hold":"passthrough","key":"MENU","type":"tv_key"}},"mute":{"tap":{"action":"button.press","target":{"entity_id":["button.stereo_volume_mute"]},"type":"ha"}},"ok":{"tap":{"hold":"passthrough","key":"DPAD_CENTER","type":"tv_key"}},"page_down":{"tap":{"page":"next","type":"page"}},"page_up":{"tap":{"page":"prev","type":"page"}},"power":{"tap":{"key":"POWER","type":"tv_key"}},"red":{"tap":{"key":"CAPTIONS","type":"tv_key"}},"right":{"tap":{"hold":"passthrough","key":"DPAD_RIGHT","type":"tv_key"}},"sc1":{"tap":{"page":"room","type":"page"}},"sc2":{"tap":{"type":"none"}},"sc3":{"tap":{"page":"music","type":"page"}},"sc4":{"tap":{"action":"scene.turn_on","type":"ha"}},"up":{"tap":{"hold":"passthrough","key":"DPAD_UP","type":"tv_key"}},"voice":{"hold":{"target":"tv","type":"voice"},"tap":{"target":"ha","type":"voice"}},"vol_down":{"hold":{"action":"script.turn_on","repeat":true,"target":{"entity_id":["script.stereo_volume_down"]},"type":"ha"},"tap":{"action":"script.turn_on","target":{"entity_id":["script.stereo_volume_down"]},"type":"ha"}},"vol_up":{"hold":{"action":"script.turn_on","repeat":true,"target":{"entity_id":["script.stereo_volume_up"]},"type":"ha"},"tap":{"action":"script.turn_on","target":{"entity_id":["script.stereo_volume_up"]},"type":"ha"}},"yellow":{"tap":{"entity":"input_select.light_scenes","title":"Scene","type":"choose"}}},"pages":[{"id":"now","sections":[{"buttons":[{"entity":"select.phoster_subtitles","icon":"mdi:subtitles","label":"Subtitles","title":"Subtitles","type":"choose"},{"entity":"select.phoster_audio_track","icon":"mdi:translate","label":"Audio","title":"Audio","type":"choose"},{"action":"button.press","icon":"mdi:skip-previous","label":"Prev chapter","target":{"entity_id":["button.phoster_previous_chapter"]},"type":"ha"},{"action":"button.press","icon":"mdi:skip-next","label":"Next chapter","target":{"entity_id":["button.phoster_next_chapter"]},"type":"ha"},{"action":"media_player.media_play_pause","icon":"mdi:play-pause","label":"Play / Pause","target":{"entity_id":["media_player.phoster_3"]},"type":"ha"}],"entity":"media_player.phoster_3","type":"now_playing","visible_if":{"entity":"media_player.phoster_3","state_not":["off","idle","unavailable","standby"]}},{"entity":"select.hisense_tv_picture_mode","title":"Picture","type":"segmented"},{"entity":"select.hisense_tv_audio_output","title":"Sound out","type":"segmented"},{"columns":2,"items":[{"action":{"action":"select.select_option","data":{"option":"Jamfin TV"},"target":{"entity_id":["select.hisense_tv_launch_app"]},"type":"ha"},"entity":"select.hisense_tv_launch_app","label":"Jamfin TV","size":"quick"},{"action":{"action":"select.select_option","data":{"option":"YouTube"},"target":{"entity_id":["select.hisense_tv_launch_app"]},"type":"ha"},"entity":"select.hisense_tv_launch_app","label":"YouTube","size":"quick"},{"action":{"action":"select.select_option","data":{"option":"Netflix"},"target":{"entity_id":["select.hisense_tv_launch_app"]},"type":"ha"},"entity":"select.hisense_tv_launch_app","label":"Netflix","size":"quick"},{"action":{"action":"script.turn_on","target":{"entity_id":["script.nintendo_input"]},"type":"ha"},"icon":"mdi:nintendo-switch","label":"Switch","size":"quick"}],"title":"Quick","type":"tiles","visible_if":{"entity":"media_player.phoster_3","state_in":["off","idle","unavailable","standby"]}}],"title":"Now"},{"id":"watch","sections":[{"columns":3,"items":[{"action":{"action":"select.select_option","data":{"option":"Jamfin TV"},"target":{"entity_id":["select.hisense_tv_launch_app"]},"type":"ha"},"entity":"select.hisense_tv_launch_app","label":"Jamfin TV"},{"action":{"action":"select.select_option","data":{"option":"YouTube"},"target":{"entity_id":["select.hisense_tv_launch_app"]},"type":"ha"},"entity":"select.hisense_tv_launch_app","label":"YouTube"},{"action":{"action":"select.select_option","data":{"option":"Netflix"},"target":{"entity_id":["select.hisense_tv_launch_app"]},"type":"ha"},"entity":"select.hisense_tv_launch_app","label":"Netflix"},{"action":{"action":"select.select_option","data":{"option":"Dropout"},"target":{"entity_id":["select.hisense_tv_launch_app"]},"type":"ha"},"entity":"select.hisense_tv_launch_app","label":"Dropout"},{"action":{"action":"select.select_option","data":{"option":"Corridor TV"},"target":{"entity_id":["select.hisense_tv_launch_app"]},"type":"ha"},"entity":"select.hisense_tv_launch_app","label":"Corridor TV"}],"title":"Apps","type":"tiles"},{"columns":3,"items":[{"action":{"action":"script.turn_on","target":{"entity_id":["script.nintendo_input"]},"type":"ha"},"icon":"mdi:nintendo-switch","label":"Nintendo"},{"action":{"action":"script.turn_on","target":{"entity_id":["script.batocera_input_2"]},"type":"ha"},"icon":"mdi:gamepad-variant","label":"Batocera"},{"action":{"action":"select.select_option","data":{"option":"HDMI 2"},"target":{"entity_id":["select.hisense_tv_input"]},"type":"ha"},"entity":"select.hisense_tv_input","icon":"mdi:video-input-hdmi","label":"HDMI 2"}],"title":"Inputs","type":"tiles"},{"items":[{"action":{"action":"switch.toggle","target":{"entity_id":["switch.hisense_tv_power"]},"type":"ha"},"icon":"mdi:power","label":"Power"},{"action":{"hold":"none","key":"HOME","type":"tv_key"},"icon":"mdi:home","label":"Home"}],"title":"TV","type":"keys"},{"action":{"action":"number.set_value","target":{"entity_id":["number.hisense_tv_backlight"]},"type":"ha"},"entity":"number.hisense_tv_backlight","title":"Backlight","type":"slider"}],"title":"Watch"},{"id":"room","sections":[{"entity":"input_select.light_scenes","title":"Scene","type":"segmented"},{"entity":"light.living_room_floor_lamp","type":"rocker"},{"entity":"light.kajplats_e26_cws_globe_1100lm","type":"rocker"},{"entity":"light.living_room","type":"rocker"},{"entity":"light.wled","type":"switch"},{"items":[{"action":{"action":"script.turn_on","target":{"entity_id":["script.stereo_volume_down"]},"type":"ha"},"icon":"mdi:volume-minus","label":"Vol -"},{"action":{"action":"script.turn_on","target":{"entity_id":["script.stereo_volume_up"]},"type":"ha"},"icon":"mdi:volume-plus","label":"Vol +"},{"action":{"action":"button.press","target":{"entity_id":["button.stereo_volume_mute"]},"type":"ha"},"icon":"mdi:volume-mute","label":"Mute"},{"action":{"action":"script.turn_on","target":{"entity_id":["script.stereo_power"]},"type":"ha"},"icon":"mdi:power","label":"Power"}],"title":"Stereo","type":"keys"},{"items":[{"action":{"action":"script.turn_on","target":{"entity_id":["script.stereo_input_select_video"]},"type":"ha"},"label":"Video"},{"action":{"action":"script.turn_on","target":{"entity_id":["script.stereo_input_select_turntable"]},"type":"ha"},"label":"Turntable"},{"action":{"action":"script.turn_on","target":{"entity_id":["script.stereo_input_select_music_sync"]},"type":"ha"},"label":"Music sync"}],"title":"Stereo input","type":"keys"}],"title":"Room"},{"id":"music","sections":[{"buttons":[{"action":"media_player.media_previous_track","icon":"mdi:skip-previous","label":"Previous","target":{"entity_id":["media_player.oneplus_speaker_2"]},"type":"ha"},{"action":"media_player.media_play_pause","icon":"mdi:play-pause","label":"Play / Pause","target":{"entity_id":["media_player.oneplus_speaker_2"]},"type":"ha"},{"action":"media_player.media_next_track","icon":"mdi:skip-next","label":"Next","target":{"entity_id":["media_player.oneplus_speaker_2"]},"type":"ha"}],"entity":"media_player.oneplus_speaker_2","type":"now_playing"},{"columns":2,"items":[{"action":{"action":"media_player.media_play_pause","target":{"entity_id":["media_player.oneplus_speaker_2"]},"type":"ha"},"entity":"media_player.oneplus_speaker_2","icon":"mdi:speaker","label":"OnePlus speaker"},{"action":{"action":"media_player.media_play_pause","target":{"entity_id":["media_player.kitchen"]},"type":"ha"},"entity":"media_player.kitchen","icon":"mdi:speaker","label":"Kitchen"},{"action":{"action":"media_player.media_play_pause","target":{"entity_id":["media_player.house"]},"type":"ha"},"entity":"media_player.house","icon":"mdi:speaker","label":"House"},{"action":{"action":"media_player.media_play_pause","target":{"entity_id":["media_player.phoster_2"]},"type":"ha"},"entity":"media_player.phoster_2","icon":"mdi:speaker","label":"Phoster"}],"title":"Players","type":"tiles"}],"title":"Music"}]};
const ENTRY = "preview_astrion", OLD = "preview_astrion_old";
const hex = () => Array.from({length: 16}, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
const clone = v => JSON.parse(JSON.stringify(v));
const DEFAULTS = {schema_version: 1, theme: {calm: false, mode: "night"}, timings: {double_ms: 350, hold_ms: 450, keepalive_ms: 300},
  tv: clone(CONFIG.tv), keys: Object.fromEntries([["up", "DPAD_UP"], ["down", "DPAD_DOWN"], ["left", "DPAD_LEFT"], ["right", "DPAD_RIGHT"], ["ok", "DPAD_CENTER"],
    ["back", "BACK"], ["home", "HOME"], ["menu", "MENU"], ["power", "POWER"]].map(([k, key]) => [k, {tap: {type: "tv_key", key}}])),
  pages: [{id: "now", title: "Now", sections: []}]};
const LABELS = {power: "Power", voice: "Mic", up: "Up", down: "Down", left: "Left", right: "Right", ok: "OK", back: "Back", home: "Home", menu: "Menu",
  mute: "Mute", vol_up: "Vol +", vol_down: "Vol −", page_up: "Page up", page_down: "Page down", red: "Red", green: "Green", blue: "Blue", yellow: "Yellow",
  sc1: "SC1", sc2: "SC2", sc3: "SC3", sc4: "SC4"};
const TV_KEYS = ["POWER", "HOME", "BACK", "MENU", "DPAD_UP", "DPAD_DOWN", "DPAD_LEFT", "DPAD_RIGHT", "DPAD_CENTER", "VOLUME_UP", "VOLUME_DOWN", "MUTE",
  "CHANNEL_UP", "CHANNEL_DOWN", "CAPTIONS", "MEDIA_AUDIO_TRACK", "MEDIA_PLAY_PAUSE", "MEDIA_FAST_FORWARD", "MEDIA_REWIND", "INFO", "INPUT", "SETTINGS"];
const db = {[ENTRY]: {config: clone(CONFIG), version: hex(), prev: null}};
/* The integration's checks: errors block a save, warnings are shown (an HA action with nothing to act on). */
function lint(c) {
  const errors = [], warnings = [], pages = new Set((c.pages || []).map(p => p.id));
  for (const [id, k] of Object.entries(c.keys || {})) for (const slot of ["tap", "hold", "double"]) {
    const a = k && k[slot], path = `keys.${id}.${slot}`;
    if (!a) continue;
    if (a.type === "tv_key" && !a.key) errors.push({path, msg: "TV key missing"});
    if (a.type === "page" && !a.page) errors.push({path, msg: "page missing"});
    if (a.type === "page" && a.page && !["next", "prev"].includes(a.page) && !pages.has(a.page)) errors.push({path, msg: `no page "${a.page}"`});
    if (a.type === "choose" && !a.entity) errors.push({path, msg: "list entity missing"});
    if (a.type === "ha" && !a.action) errors.push({path, msg: "action missing"});
    if (a.type === "ha" && a.action && /^(scene|script|light|switch|button)\./.test(a.action) && !(a.target && a.target.entity_id && [].concat(a.target.entity_id).length))
      warnings.push({path, msg: `${a.action} has no target`});
  }
  for (const [i, p] of (c.pages || []).entries()) if (!p.id) errors.push({path: `pages.${i}`, msg: "page id missing"});
  return {ok: !errors.length, errors, warnings};
}
const subs = new Set();
const fire = entry_id => { for (const s of [...subs]) if (s.type === "astrion_remote_config_changed") setTimeout(() => s.cb({event_type: s.type, data: {entry_id, version: db[entry_id].version}}), 10); };
const fail = (code, message) => Promise.reject({code, message});
const later = v => new Promise(r => setTimeout(() => r(clone(v)), 15));
function ws(msg) {
  window.__rsFake.ws.push(clone(msg));
  const t = msg.type.slice("astrion_remote/".length), e = db[msg.entry_id];
  if (msg.entry_id === OLD) return fail("unknown_command", "Unknown command.");
  if (t === "tv_keys") return later({keys: TV_KEYS});
  if (!e) return fail("not_found", "Config entry not found.");
  if (t === "config/get") return later({config: e.config, version: e.version, schema_version: 1, keys: Object.entries(LABELS).map(([id, label]) => ({id, label, group: /^(sc|red|green|blue|yellow)/.test(id) ? "shortcut" : "nav"})),
    context_values: ["Home", "Jamfin TV", "YouTube", "Netflix", "HDMI 1", "HDMI 2"], can_undo: !!e.prev, warnings: lint(e.config).warnings});
  if (t === "config/validate") return later(lint(msg.config));
  if (t === "config/set") {
    if (msg.version && msg.version !== e.version) return fail("stale_config", "The config changed since it was read.");
    const l = lint(msg.config);
    if (!l.ok) return fail("invalid_config", l.errors.map(x => x.path + ": " + x.msg).join("; "));
    e.prev = e.config; e.config = clone(msg.config); e.version = hex(); fire(msg.entry_id);
    return later({config: e.config, version: e.version});
  }
  if (t === "config/reset") { e.prev = e.config; e.config = clone(DEFAULTS); e.version = hex(); fire(msg.entry_id); return later({version: e.version}); }
  if (t === "config/undo_reset") {
    if (!e.prev) return fail("no_undo", "Nothing to undo.");
    [e.config, e.prev] = [e.prev, null]; e.version = hex(); fire(msg.entry_id); return later({version: e.version});
  }
  return fail("unknown_command", "Unknown command.");
}
window.__rsFake = {ws: [], db, ENTRY, OLD,
  change(entry = ENTRY) { const e = db[entry]; e.prev = e.config; e.config = clone(e.config); e.config.timings.hold_ms += 10; e.version = hex(); fire(entry); },
  bump(entry = ENTRY) { db[entry].version = hex(); }};
function install(h) {
  if (!h || h.__jamRemoteSetup) return;
  h.__jamRemoteSetup = true;
  const prevWS = h.callWS;
  h.callWS = function (msg) {
    if (msg && typeof msg.type === "string" && msg.type.startsWith("astrion_remote/")) return ws(msg);
    if (msg && msg.type === "config_entries/get" && msg.domain === "astrion_remote")
      return later([{entry_id: ENTRY, domain: "astrion_remote", title: "Astrion Remote", state: "loaded"}, {entry_id: OLD, domain: "astrion_remote", title: "Astrion Remote (0.5)", state: "loaded"}]);
    return prevWS ? prevWS.call(this, msg) : Promise.reject(new Error("unknown command " + (msg && msg.type)));
  };
  const conn = h.connection || (h.connection = {});
  const prevEv = conn.subscribeEvents;
  conn.subscribeEvents = function (cb, type) {
    if (type !== "astrion_remote_config_changed") return prevEv ? prevEv.call(this, cb, type) : Promise.reject(new Error("unknown event " + type));
    const s = {cb, type};
    subs.add(s);
    return Promise.resolve(() => { subs.delete(s); return Promise.resolve(); });
  };
  window.__rsFake.subs = subs;
}
const prev = Object.getOwnPropertyDescriptor(window, "__hass");
let val = prev && "value" in prev ? prev.value : undefined;
if (val) install(val);
try {
  Object.defineProperty(window, "__hass", {configurable: true, enumerable: true,
    get() { return prev && prev.get ? prev.get.call(window) : val; },
    set(h) { if (prev && prev.set) prev.set.call(window, h); else val = h; install(h); }});
} catch (e) { console.warn("89-remote-setup: cannot hook window.__hass", e); }

// The remote's entities (live 2026-11-17) and the ones its setup names that no earlier fixture has.
const ago = m => new Date(Date.now() - m * 60000).toISOString();
const add = [
  st("sensor.astrion_remote_page", "now", {friendly_name: "Astrion Remote Page"}),
  st("binary_sensor.astrion_remote_connected", "on", {friendly_name: "Astrion Remote Connected", device_class: "connectivity"}),
  st("select.astrion_remote_assistant", "preferred", {friendly_name: "Astrion Remote Assistant", options: ["preferred", "Focused local assistant", "Home Assistant", "Wheatley"]}),
  st("select.astrion_remote_finished_speaking_detection", "default", {friendly_name: "Astrion Remote Finished speaking detection", options: ["default", "relaxed", "aggressive"]}),
  st("sensor.astrion_remote_app_version", "0.4.1", {friendly_name: "Astrion Remote App version"}),
  st("update.astrion_remote_app", "off", {friendly_name: "Astrion Remote app", title: "Astrion Remote app", installed_version: "0.4.1", latest_version: "0.4.1", supported_features: 3}),
  st("button.astrion_remote_reload_config", "unknown", {friendly_name: "Astrion Remote Reload config"}),
  st("button.astrion_remote_go_to_home_page", ago(42), {friendly_name: "Astrion Remote Go to home page"}),
  st("media_player.phoster_3", "playing", {friendly_name: "Phoster"}),
  st("light.living_room_floor_lamp", "on", {friendly_name: "Floor lamp", brightness: 180}),
  st("light.kajplats_e26_cws_globe_1100lm", "off", {friendly_name: "Globe"}),
  st("input_select.light_scenes", "Evening", {friendly_name: "Light scenes", options: ["Bright", "Evening", "Movie", "Off"]}),
  st("button.stereo_volume_mute", "unknown", {friendly_name: "Stereo mute"}),
  st("script.stereo_volume_up", "off", {friendly_name: "Stereo volume up"}),
  st("script.stereo_volume_down", "off", {friendly_name: "Stereo volume down"}),
  st("scene.movie_night", "unknown", {friendly_name: "Movie night"}),
].filter(s => !states[s.entity_id]);
const card = (section, more) => ({type: "custom:jam-remote-setup", section, entry_id: ENTRY, ...more});
jamPreview.add({states: add, sections: [
  ["full", card("keys")],
  ["full", card("pages")],
  ["wide", [card("settings")]],
  ["", [card("maintenance")]],
  ["", [card("keys", {entry_id: OLD})]],
]});
}
