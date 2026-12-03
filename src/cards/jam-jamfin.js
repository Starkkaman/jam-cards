/* ---------- jam-jamfin (1.8.0): Jamfin (the household's Jellyfin client on the living room TV) through jamfin-ha 0.3.0 ----------
   {type: custom:jam-jamfin, entity (media_player.*, required: Jamfin's player, e.g. media_player.phoster_3), name?, kicker?
    (the pop-up's eyebrow; default "Jamfin · <the player's area or device>"), tv_entity? (media_player.*: the TV itself, default
    media_player.living_room_phoster_android_tv; turned on before Jamfin is launched), launch_select? (select.*: the TV's app
    launcher, default select.hisense_tv_launch_app), launch_option? (default "Jamfin TV"), launch_wait? (ms after the launch
    before the one retry, default 3000), config_entry_id? (the jamfin config entry the jamfin.* actions need; default the
    player's device's entry), themes? (movie night theme presets, default Anything / Comfort films / Christmas / Animated /
    Cult classics), the sibling overrides <key>_entity (playback, media_kind, chapter, segment, profile, film_colour,
    movie_night, audio, subtitles, chapter_select, next_chapter, previous_chapter, skip_segment, go_home, start_movie_night,
    poster, backdrop, logo, thumbnail, moments), size? ("kiosk": the phone layout, centred; a kiosk layout is a follow-up)}
   Siblings: the player's device's entities in hass.entities (by translation key, else the entity id's ending), config wins.
   Drawn by the Hi-Fi pack (src/looks/hifi-jamfin.js through R["jam-jamfin"] in src/looks/hifi.js, after the owner's
   prototype jamfin-dash Prototype.dc.html). The card keeps the model and the calls:
   - _jf(): one view of the TV: playing / paused media (film, episode, trailer) or a preview (player.preview: trailer / pre-show),
     the position extrapolated from media_position + media_position_updated_at while playing, the film colour, chapter,
     segment (an action = the Skip key), the audio / subtitle / chapter selects, the movie night sensor (phase + attributes),
     the artwork images (entity_picture);
   - _call(domain, service, data, node, head): every Jamfin action. When it fails with not_in_foreground (or not_connected:
     the TV is off or Jamfin is not running) the card turns the TV on if it is off, launches Jamfin (select.select_option on
     launch_select), shows "Opening Jamfin on the TV…", waits launch_wait and retries once; a second failure shows the error;
   - browse / search over the websocket (media_player/browse_media, media_player/search_media; cached a minute), Continue
     watching = the first browse folder whose title says continue / resume (none: the row is hidden);
   - the 1 s tick (progress, countdowns) only while something moves; released on disconnect.
   jamfin-ha 0.4.0 (each with the older behaviour when it is missing): the chapter select's chapters [{start, name}] (every
   scrubber tick, the picker's start times), the movie night sensor's themes [{id, name, group}] (setup sends theme: <id>;
   none = free text), matchup.a / b.poster and champion.poster (HA URLs with a per-run token: read from the state on each
   render, never kept; null = the colour tile), jamfin.browse with return_response (path continue: the Continue watching row,
   artwork from the answer) and play_item from_start (Resume false, Play from the start true; before: start_position 0).
   join_url (movie night's secret token) only ever becomes an <a href> the user taps: never text, an attribute or a log. */
const JF_TV = "media_player.living_room_phoster_android_tv", JF_LAUNCH = "select.hisense_tv_launch_app", JF_LAUNCH_OPT = "Jamfin TV";
const JF_THEMES = ["Anything", "Comfort films", "Christmas", "Animated", "Cult classics"];
const JF_RATINGS = ["any", "G", "PG", "PG-13", "R", "NC-17"];
const JF_LENGTHS = [[0, "Any"], [120, "Under 2 h"], [150, "Under 2 h 30"]];
const JF_ACTIVE = new Set(["playing", "paused", "buffering"]);
const JF_BROWSE = 131072, JF_SEARCH = 4194304; // MediaPlayerEntityFeature.BROWSE_MEDIA / SEARCH_MEDIA
/* key -> [domain, translation keys..., id endings...] (the real ids differ from the keys: select.phoster_subtitles) */
const JF_SIBS = {
  playback: ["sensor", "playback"], media_kind: ["sensor", "media_kind"], chapter: ["sensor", "chapter"], segment: ["sensor", "segment"],
  profile: ["sensor", "profile"], film_colour: ["sensor", "film_colour"], movie_night: ["sensor", "movie_night"],
  audio: ["select", "audio_track"], subtitles: ["select", "subtitle_track", "subtitles"], chapter_select: ["select", "chapter"],
  next_chapter: ["button", "next_chapter"], previous_chapter: ["button", "previous_chapter"], skip_segment: ["button", "skip_segment"],
  go_home: ["button", "go_home"], start_movie_night: ["button", "start_movie_night"],
  poster: ["image", "poster"], backdrop: ["image", "backdrop"], logo: ["image", "logo"], thumbnail: ["image", "thumb", "thumbnail"],
  moments: ["event", "moments", "jamfin_moments"],
};
/* 0:42 / 1:02:03 (long: 01:02:03). */
function jfFmt(s, long) {
  s = Math.max(0, Math.floor(Number(s) || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60, mm = String(m).padStart(2, "0"), xx = String(x).padStart(2, "0");
  return long ? `${String(h).padStart(2, "0")}:${mm}:${xx}` : h ? `${h}:${mm}:${xx}` : `${m}:${xx}`;
}
const jfHex = v => (/^#[0-9a-f]{6}$/i.test(String(v || "").trim()) ? String(v).trim() : null);
const jfNum = v => (v != null && v !== "" && isFinite(Number(v)) ? Number(v) : null);
/* A Jamfin error that needs Jamfin on screen (or running): the integration's translation keys, else the code / message. */
function jfNeedsFront(err) {
  const k = String((err && (err.translation_key || (err.error && err.error.translation_key))) || "");
  if (/not_in_foreground|not_connected/.test(k)) return true;
  const m = String((err && (err.message || err.code || (err.error && err.error.message))) || err || "");
  return /not_in_foreground|not_foreground|has to be on screen|is not connected/i.test(m);
}
/* media_content_id "item:<id>" / "channel:<id>" -> [kind, id] */
function jfItem(cid) {
  const s = String(cid || ""), m = /^(item|channel):(.+)$/.exec(s);
  return m ? [m[1], m[2]] : [null, null];
}

class JamJamfin extends JamBase {
  validate(c) {
    if (!c.entity || !/^media_player\./.test(c.entity)) throw new Error("jam-jamfin: entity must be Jamfin's media_player");
    if (c.tv_entity != null && !/^media_player\./.test(c.tv_entity)) throw new Error("jam-jamfin: tv_entity must be a media_player");
    if (c.launch_select != null && !/^(input_)?select\./.test(c.launch_select)) throw new Error("jam-jamfin: launch_select must be a select");
    if (c.launch_wait != null && !(Number(c.launch_wait) >= 0 && Number(c.launch_wait) <= 30000)) throw new Error("jam-jamfin: launch_wait must be 0-30000 ms");
    if (c.themes != null && !(Array.isArray(c.themes) && c.themes.every(t => typeof t === "string" && t.trim()))) throw new Error("jam-jamfin: themes must be a list of names");
    if (c.size != null && c.size !== "kiosk" && c.size !== "normal") throw new Error('jam-jamfin: size must be "normal" or "kiosk"');
    for (const k of Object.keys(JF_SIBS)) {
      const v = c[k + "_entity"];
      if (v != null && !new RegExp("^" + JF_SIBS[k][0] + "\\.[a-z0-9_]+$").test(v)) throw new Error(`jam-jamfin: ${k}_entity must be a ${JF_SIBS[k][0]}`);
    }
  }
  watched() {
    const c = this._config, ids = [c.entity, c.tv_entity || JF_TV];
    for (const k of Object.keys(JF_SIBS)) { const id = this._sib(k); if (id) ids.push(id); }
    return ids;
  }
  /* The sibling entity id of key k (config <k>_entity, else the device's entity by translation key / id ending), or null. */
  _sib(k) {
    const c = this._config, h = this._hass;
    if (c[k + "_entity"]) return c[k + "_entity"];
    const ents = (h && h.entities) || {};
    let m = this._jfSibs;
    if (!m || m.ents !== ents || m.id !== c.entity) {
      const e = ents[c.entity], dev = e && e.device_id, list = dev ? Object.values(ents).filter(x => x && x.device_id === dev && x.entity_id !== c.entity) : [];
      m = this._jfSibs = {ents, id: c.entity, map: {}};
      for (const key of Object.keys(JF_SIBS)) {
        const [dom, ...names] = JF_SIBS[key], own = list.filter(x => String(x.entity_id).startsWith(dom + "."));
        const hit = own.find(x => names.includes(x.translation_key)) || own.find(x => names.some(n => x.entity_id.endsWith("_" + n)));
        m.map[key] = hit ? hit.entity_id : null;
      }
    }
    return m.map[k] || null;
  }
  _s(k) { const id = this._sib(k); return id ? stateObj(this._hass, id) : null; }
  _tvId() { return this._config.tv_entity || JF_TV; }
  /* The jamfin config entry: config, else the player's device's (primary) entry. */
  _entryId() {
    const c = this._config, h = this._hass;
    if (c.config_entry_id) return c.config_entry_id;
    const e = h && h.entities && h.entities[c.entity], d = e && e.device_id && h.devices ? h.devices[e.device_id] : null;
    if (e && e.config_entry_id) return e.config_entry_id;
    if (!d) return null;
    if (d.primary_config_entry) return d.primary_config_entry;
    return Array.isArray(d.config_entries) && d.config_entries.length ? d.config_entries[0] : null;
  }
  _name() { const c = this._config; return c.name || "Jamfin"; }
  _place() {
    const c = this._config, h = this._hass, e = h && h.entities && h.entities[c.entity];
    let a = e && e.area_id;
    const d = e && e.device_id && h.devices ? h.devices[e.device_id] : null;
    if (!a && d) a = d.area_id;
    const tv = friendly(h, this._tvId());
    return (a && h.areas && h.areas[a] && h.areas[a].name ? h.areas[a].name + " TV" : "") || (stateObj(h, this._tvId()) ? tv : "") || (d && (d.name_by_user || d.name)) || "";
  }
  _kicker() { const c = this._config; return c.kicker || ["Jamfin", this._place()].filter(Boolean).join(" · "); }
  _pic(k) { const s = this._s(k), u = s && !UNAVAILABLE.has(s.state) && s.attributes.entity_picture; return u ? this._url(u) : null; }
  _url(u) { const h = this._hass; return u && /^\//.test(u) && h && typeof h.hassUrl === "function" ? h.hassUrl(u) : u; }
  /* One view of the TV (see the header). */
  _jf() {
    const h = this._hass, mp = stateObj(h, this._config.entity), a = (mp && mp.attributes) || {}, now = Date.now();
    const pb = this._s("playback"), pa = (pb && pb.attributes) || {}, mk = this._s("media_kind");
    const st = mp ? mp.state : "unavailable", tv = stateObj(h, this._tvId());
    const media = JF_ACTIVE.has(st) && (a.media_title || a.media_content_id) ? true : false;
    const prevState = JF_ACTIVE.has(pa.preview_state) ? pa.preview_state : null, preview = !media && !!prevState;
    let kind = media ? a.kind || (mk && mk.state) || ({movie: "film", episode: "episode", video: "trailer"})[a.media_content_type] || "film" : preview ? pa.preview_kind || "trailer" : null;
    if (kind === "preshow") kind = "trailer";
    const playing = media ? st === "playing" || st === "buffering" : preview ? prevState !== "paused" : false;
    const dur = media ? jfNum(a.media_duration) : null;
    let pos = media ? jfNum(a.media_position) : null;
    if (pos != null && playing && a.media_position_updated_at) {
      const t = Date.parse(a.media_position_updated_at);
      if (isFinite(t)) pos += Math.max(0, (now - t) / 1000);
    }
    if (pos != null && dur) pos = Math.min(dur, Math.max(0, pos));
    const fc = this._s("film_colour"), colour = fc ? jfHex(fc.state) || jfHex(fc.attributes.accent) : null;
    const ch = this._s("chapter"), chA = (ch && ch.attributes) || {}, chs = this._s("chapter_select");
    const chOpts = chs && !UNAVAILABLE.has(chs.state) && Array.isArray(chs.attributes.options) ? chs.attributes.options : [];
    const chIdx = jfNum(chA.index), chCount = jfNum(chA.count) || chOpts.length || 0;
    const chapter = media && ch && !UNAVAILABLE.has(ch.state) && ch.state !== "none" ? {name: ch.state, index: chIdx, count: chCount, start: jfNum(chA.start)} : null;
    const sg = this._s("segment"), sgA = (sg && sg.attributes) || {};
    const segment = media && sg && !UNAVAILABLE.has(sg.state) && sg.state !== "none" && sgA.action ? {kind: sg.state === "unknown" ? "" : sg.state, start: jfNum(sgA.start), end: jfNum(sgA.end), action: sgA.action} : null;
    const sel = k => { const s = this._s(k); return s && !UNAVAILABLE.has(s.state) && Array.isArray(s.attributes.options) && s.attributes.options.length ? {id: s.entity_id, options: s.attributes.options, cur: s.state} : null; };
    const mnS = this._s("movie_night"), mnA = (mnS && mnS.attributes) || {};
    const mn = mnS && !UNAVAILABLE.has(mnS.state) && mnS.state !== "idle" ? Object.assign({phase: mnS.state}, mnA) : null;
    // the scrubber's ticks: 0.4.0 lists every chapter (select chapter's `chapters` [{start, name}]); before, the starts seen so far
    const chList = chs && Array.isArray(chs.attributes.chapters) ? chs.attributes.chapters.filter(x => x && jfNum(x.start) != null).map(x => ({start: Number(x.start), name: String(x.name || "")})) : [];
    const key = a.media_content_id || a.media_title || "";
    if (!this._jfTicks || this._jfTicks.key !== key) this._jfTicks = {key, starts: new Map()};
    if (chapter && chapter.index != null && chapter.start != null) this._jfTicks.starts.set(chapter.index, chapter.start);
    // movie night themes (0.4.0: [{id, name, group}] on the sensor, whatever the phase); [] = free text
    const themes = Array.isArray(mnA.themes) ? mnA.themes.filter(t => t && t.id != null && t.name).map(t => ({id: String(t.id), name: String(t.name), group: t.group ? String(t.group) : ""})) : [];
    return {mp, st, off: !mp || UNAVAILABLE.has(st), tvOn: !!tv && !UNAVAILABLE.has(tv.state) && tv.state !== "off", media, preview, active: media || preview, kind, playing,
      title: media ? a.media_title || "" : preview ? pa.preview_title || "" : "", series: a.media_series_title || "", season: a.media_season, episode: a.media_episode,
      dur, pos, colour, chapter, chapterStarts: chList.length ? chList.map(x => x.start) : [...this._jfTicks.starts.values()], chapterList: chList, themes, segment, audio: sel("audio"), subs: sel("subtitles"), chapters: sel("chapter_select"),
      mn, features: Number(a.supported_features) || 0, privateProfile: a.private === true || pa.private === true,
      poster: this._pic("poster") || (media && a.entity_picture ? this._url(a.entity_picture) : null), backdrop: this._pic("backdrop"), logo: this._pic("logo")};
  }
  /* Position now (for the 1 s tick). */
  _pos() { const j = this._jf(); return {pos: j.pos, dur: j.dur, playing: j.playing}; }

  /* ---------- calls ---------- */
  _status(text) {
    this._jfBusy = text || null;
    this._sig = null; this._render(false);
  }
  /* Every Jamfin action (see the header). Resolves true / false. */
  async _call(domain, service, data, node, head) {
    const h = this._hass;
    if (!h) return false;
    const fail = err => { actionError(node || this, errorBox(node || this), err, head || "Couldn't reach Jamfin"); return false; };
    try { await h.callService(domain, service, data); return true; } catch (err) {
      if (!jfNeedsFront(err)) return fail(err);
    }
    // Jamfin is not on screen: TV on (if off), launch Jamfin, wait, retry once
    const c = this._config, wait = c.launch_wait != null ? Number(c.launch_wait) : 3000, sleep = ms => new Promise(r => setTimeout(r, ms));
    try {
      const tv = stateObj(this._hass, this._tvId());
      if (tv && tv.state === "off") { this._status("Turning on the TV…"); await this._hass.callService("media_player", "turn_on", {entity_id: this._tvId()}); await sleep(Math.min(wait, 2000)); }
      this._status("Opening Jamfin on the TV…");
      await this._hass.callService("select", "select_option", {entity_id: c.launch_select || JF_LAUNCH, option: c.launch_option || JF_LAUNCH_OPT});
      await sleep(wait);
      await this._hass.callService(domain, service, data);
      this._status(null);
      return true;
    } catch (err) { this._status(null); return fail(err); }
  }
  /* jamfin.<service> with the config entry (null entry: false + an error). */
  _jfAction(service, data, node, head) {
    const id = this._entryId();
    if (!id) return Promise.resolve(this._noEntry(node));
    return this._call("jamfin", service, Object.assign({config_entry_id: id}, data || {}), node, head);
  }
  _noEntry(node) { actionError(node || this, errorBox(node || this), {message: "Set config_entry_id: the Jamfin config entry was not found."}, "Couldn't reach Jamfin"); return false; }
  _mp(service, data, node) { return this._call("media_player", service, Object.assign({entity_id: this._config.entity}, data || {}), node); }
  _press(k, node, fallback) {
    const id = this._sib(k);
    if (id) return this._call("button", "press", {entity_id: id}, node);
    return fallback ? fallback() : Promise.resolve(false);
  }
  playPause(node) { return this._mp("media_play_pause", null, node); }
  seek(pos, node) {
    const p = Math.max(0, Math.round(Number(pos) || 0));
    return this._entryId() ? this._jfAction("seek", {position: p}, node, "Couldn't seek") : this._mp("media_seek", {seek_position: p}, node);
  }
  pick(k, option, node) { const id = this._sib(k); return id ? this._call("select", "select_option", {entity_id: id, option}, node) : Promise.resolve(false); }
  nextChapter(node) { return this._press("next_chapter", node, () => this._mp("media_next_track", null, node)); }
  prevChapter(node) { return this._press("previous_chapter", node, () => this._mp("media_previous_track", null, node)); }
  skipSegment(node) { return this._press("skip_segment", node); }
  async stopHome(node) { await this._mp("media_stop", null, node); return this._press("go_home", node); }
  /* jamfin-ha 0.4.0 (jamfin.browse with a response, play_item from_start): the service is listed. */
  _jf04() { const s = this._hass && this._hass.services; return !!(s && s.jamfin && s.jamfin.browse); }
  /* Browse item -> play: play_item with the Jellyfin id; mode "resume" / "start" (0.4.0: from_start false / true; before:
     no start_position / start_position 0); a channel goes through play_media. */
  playItem(item, mode, node) {
    const [kind, id] = jfItem(item && item.media_content_id);
    if (kind === "item" && this._entryId()) {
      const d = {jellyfin_item_id: id};
      if (mode && this._jf04()) d.from_start = mode === "start"; else if (mode === "start") d.start_position = 0;
      return this._jfAction("play_item", d, node, "Couldn't play it");
    }
    return this._mp("play_media", {media_content_id: item.media_content_id, media_content_type: item.media_content_type || "video"}, node);
  }
  playId(id, node) { return this._jfAction("play_item", {jellyfin_item_id: String(id)}, node, "Couldn't play it"); }
  startNight(f, node) {
    const data = {picks_per_player: f.picks, max_rating: JF_RATINGS[f.rating] || "any", max_minutes: (JF_LENGTHS[f.length] || JF_LENGTHS[0])[0], unwatched_only: !!f.unwatched};
    if (this._jf().themes.length) { if (f.themeId) data.theme = f.themeId; } // 0.4.0: the theme's id (none = anything)
    else { const th = String(f.theme || "").trim().slice(0, 80); if (th && !/^anything$/i.test(th)) data.theme = th; }
    if (!this._entryId()) return this._press("start_movie_night", node, () => Promise.resolve(this._noEntry(node)));
    return this._jfAction("start_movie_night", data, node, "Couldn't start movie night");
  }
  night(command, node) { return this._jfAction("movienight_control", {command}, node, "Couldn't reach movie night"); }
  trailer(side, node) { return this._jfAction("movienight_trailer", {side}, node, "Couldn't play the trailer"); }
  /* Opens Jamfin on the TV without a command (the Browse tab before Jamfin said hello). */
  async launch(node) {
    const c = this._config, h = this._hass;
    try {
      const tv = stateObj(h, this._tvId());
      if (tv && tv.state === "off") await h.callService("media_player", "turn_on", {entity_id: this._tvId()});
      await h.callService("select", "select_option", {entity_id: c.launch_select || JF_LAUNCH, option: c.launch_option || JF_LAUNCH_OPT});
      return true;
    } catch (err) { actionError(node || this, errorBox(node || this), err, "Couldn't open Jamfin"); return false; }
  }

  /* ---------- browse / search (websocket, cached a minute) ---------- */
  _ws(msg) {
    const h = this._hass, key = JSON.stringify(msg), m = this._jfWs || (this._jfWs = new Map()), hit = m.get(key);
    if (hit && Date.now() - hit.t < 60000) return hit.p;
    if (!h || typeof h.callWS !== "function") return Promise.reject(new Error("No websocket"));
    const p = h.callWS(msg);
    m.set(key, {t: Date.now(), p});
    p.catch(() => m.delete(key));
    if (m.size > 60) m.delete(m.keys().next().value);
    return p;
  }
  browse(id, type) {
    const msg = {type: "media_player/browse_media", entity_id: this._config.entity};
    if (id) { msg.media_content_id = id; msg.media_content_type = type || "directory"; }
    return this._ws(msg);
  }
  search(q) { return this._ws({type: "media_player/search_media", entity_id: this._config.entity, search_query: String(q).slice(0, 100)}); }
  /* jamfin.browse (0.4.0) answers {items: [{id, title, year, kind, position, runtime, played, poster, thumb, backdrop}]}:
     items as browse children (media_content_id item:<id>, thumbnail = poster / thumb) + position / runtime / played. */
  _browseSvc(path) {
    const h = this._hass, id = this._entryId();
    if (!h || typeof h.callWS !== "function") return Promise.reject(new Error("No websocket"));
    const data = Object.assign({path}, id ? {config_entry_id: id} : {});
    return h.callWS({type: "call_service", domain: "jamfin", service: "browse", service_data: data, return_response: true}).then(r => {
      const res = (r && r.response) || {}, list = Array.isArray(res) ? res : res.items || res.children || [];
      return list.filter(x => x && (x.id || x.item_id)).map(x => ({title: x.year && !/\(\d{4}\)$/.test(x.title || "") ? `${x.title} (${x.year})` : String(x.title || ""), media_class: x.kind === "episode" ? "episode" : "movie",
        media_content_type: x.kind === "episode" ? "episode" : "movie", media_content_id: "item:" + (x.id || x.item_id), can_play: true, can_expand: false,
        thumbnail: x.poster || x.thumb || null, backdrop: x.backdrop || null, position: jfNum(x.position), runtime: jfNum(x.runtime), played: !!x.played}));
    });
  }
  /* Continue watching: [] while unknown / none. Loads once a minute at most, redraws when it arrives. 0.4.0: jamfin.browse
     path "continue" (artwork URLs from the answer, never kept past the minute); before: the browse folder titled continue. */
  continueList() {
    const j = this._jfCont;
    if (j && Date.now() - j.t < 60000) return j.items;
    const mp = stateObj(this._hass, this._config.entity);
    if (!mp || !((Number(mp.attributes.supported_features) || 0) & JF_BROWSE) || UNAVAILABLE.has(mp.state) || mp.state === "off") return j ? j.items : [];
    const keep = j ? j.items : [];
    this._jfCont = {t: Date.now(), items: keep};
    const legacy = () => this.browse().then(root => {
      const f = ((root && root.children) || []).find(x => x && x.can_expand && /continue|resume|in progress/i.test(String(x.title || "")));
      return f ? this.browse(f.media_content_id, f.media_content_type).then(r => ((r && r.children) || []).filter(x => x && x.can_play).slice(0, 3)) : [];
    });
    (this._jf04() ? this._browseSvc("continue").then(items => items.slice(0, 3), legacy) : legacy()).then(items => {
      this._jfCont = {t: Date.now(), items};
      if (items.length !== keep.length || items.some((x, i) => x.media_content_id !== (keep[i] || {}).media_content_id || x.thumbnail !== (keep[i] || {}).thumbnail)) { this._sig = null; if (this.isConnected) this._render(false); }
    }, () => { this._jfCont = {t: Date.now(), items: []}; });
    return keep;
  }

  /* ---------- the 1 s tick (progress, countdowns): only while the look registered something that moves ---------- */
  _arm() {
    const on = this.isConnected && ((this._jfLive && this._jfLive.length) || (this._jfPopLive && this._jfPopLive.length));
    if (on && !this._jfTimer) this._jfTimer = setInterval(() => this._tick(), 1000);
    else if (!on && this._jfTimer) { clearInterval(this._jfTimer); this._jfTimer = null; }
  }
  _tick() {
    for (const f of [...(this._jfLive || []), ...(this._jfPopLive || [])]) { try { f(); } catch (e) { /* a node went away */ } }
  }
  connectedCallback() { super.connectedCallback(); this._arm(); }
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._jfTimer) { clearInterval(this._jfTimer); this._jfTimer = null; }
    clearTimeout(this._jfQt); this._jfPopLive = null;
  }
  _render(force) { super._render(force); this._arm(); }
  /* Fallback layout (another look): the kicker, the title and the state word. */
  render(b) {
    const j = this._jf(), box = el("div", "jfb");
    box.append(el("div", "label", this._kicker()), el("div", "title", j.active ? j.title || "Jamfin" : j.mn ? "Movie night" : "Nothing on"),
      el("div", "label", j.off ? OFFLINE : j.active ? (j.playing ? "Playing" : "Paused") : j.mn ? j.mn.phase : j.st));
    b.append(box);
  }
  css() { return ".jfb{display:grid;gap:4px;padding:12px}"; }
  getCardSize() { return 4; }
}

register("jam-jamfin", JamJamfin, "Jam Jamfin", "Jamfin on the TV: now playing with chapters, audio and subtitles, browse and search, and the movie night bracket game.");
