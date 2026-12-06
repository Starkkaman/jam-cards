/* ---------- jam-tv + Jamfin (1.9.0): Jamfin's now playing inside the TV card; not a card ----------
   JamTvJamfin(Base) is the mixin jam-tv's class takes (class JamTv extends JamTvJamfin(JamSheetHost(JamBase))). It holds the
   model and the calls of Jamfin (the household's Jellyfin client on the TV, through jamfin-ha); the Hi-Fi pack draws it
   (src/looks/hifi-tv-jamfin.js through R["jam-tv"], tvPop and tvKioskBody in src/looks/hifi.js). Until 1.8.0 this lived in
   its own card, jam-jamfin (retired in 1.9.0: src/cards/jam-jamfin.js is a stub now; browse and movie night moved to the
   Jamfin add-on).
   - jamfin_entity (jam-tv option): Jamfin's media_player (platform jamfin), or false (no Jamfin). Default (auto): the
     jamfin media_players of hass.entities; the one on the TV's device or whose device / name matches the TV's (the part
     before " - ": "Phoster" for "Phoster - Android TV", or a part of the card's name "TV · Phoster"); else the only one;
     else none.
   - _jfNow(): null unless Jamfin is active (its player playing / paused / buffering and its jamfin_online attribute not
     false); then {id, playing, title, series, season, episode, dur, pos (extrapolated while playing), chapter {name, index,
     count, start}, chapterList [{start, name}] (0.4.0: the chapter select's chapters), chapterStarts (ticks; before 0.4.0
     the starts seen so far), segment {kind, start, end, action} (a skippable intro / credits ...), audio / subs / chapters
     (the selects: {id, options, cur}), poster (image poster entity, else the player's entity_picture)}. While it is null
     jam-tv behaves exactly as without Jamfin.
   - Siblings of the Jamfin player (chapter / segment sensors, the audio_track / subtitle_track / chapter selects, the
     next_chapter / previous_chapter / skip_segment buttons, the poster image): its device's entities in hass.entities by
     translation key, else the entity id's ending.
   - _jfCall(domain, service, data, node, head): every Jamfin action (jam-jamfin's _call). When it fails with
     not_in_foreground / not_connected (Jamfin is not on screen or not running) the card turns the TV on if it is off
     (media_player.turn_on), opens Jamfin (the source whose name or match.app says Jamfin: its tap_action; else the
     select.hisense_tv_launch_app option that says Jamfin), shows "Opening Jamfin on the TV…", waits 3 s and retries once;
     a second failure shows the error strip.
   - The 1 s tick (position, progress, scrubber) runs only while the drawing registered something that moves
     (_jfLive: the face; _jfPopLive: the pop-up) and the card is on the page. */
const JF_ACTIVE = new Set(["playing", "paused", "buffering"]);
const JF_LAUNCH = "select.hisense_tv_launch_app", JF_WAIT = 3000;
/* key -> [domain, translation keys / id endings...] */
const JF_SIBS = {
  chapter: ["sensor", "chapter"], segment: ["sensor", "segment"],
  audio: ["select", "audio_track"], subtitles: ["select", "subtitle_track", "subtitles"], chapter_select: ["select", "chapter"],
  next_chapter: ["button", "next_chapter"], previous_chapter: ["button", "previous_chapter"], skip_segment: ["button", "skip_segment"],
  poster: ["image", "poster"],
};
/* 0:42 / 1:02:03 (long: 01:02:03). */
function jfFmt(s, long) {
  s = Math.max(0, Math.floor(Number(s) || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60, mm = String(m).padStart(2, "0"), xx = String(x).padStart(2, "0");
  return long ? `${String(h).padStart(2, "0")}:${mm}:${xx}` : h ? `${h}:${mm}:${xx}` : `${m}:${xx}`;
}
const jfNum = v => (v != null && v !== "" && isFinite(Number(v)) ? Number(v) : null);
/* A Jamfin error that needs Jamfin on screen (or running): the integration's translation keys, else the code / message. */
function jfNeedsFront(err) {
  const k = String((err && (err.translation_key || (err.error && err.error.translation_key))) || "");
  if (/not_in_foreground|not_connected/.test(k)) return true;
  const m = String((err && (err.message || err.code || (err.error && err.error.message))) || err || "");
  return /not_in_foreground|not_foreground|has to be on screen|is not connected/i.test(m);
}
function JamTvJamfin(Base) {
  return class extends Base {
    /* Jamfin's player id (see the header), or null. */
    _jfId() {
      const c = this._config, h = this._hass;
      if (!c || c.jamfin_entity === false) return null;
      if (typeof c.jamfin_entity === "string" && c.jamfin_entity) return c.jamfin_entity;
      if (!h || !h.entities) return null;
      const reg = h.entities, m = this._jfAuto;
      if (m && m.reg === reg && m.devs === h.devices && m.mp === c.media_player && m.name === c.name) return m.id;
      const low = v => String(v || "").trim().toLowerCase(), head = v => low(v).split(" - ")[0].trim();
      const dev = id => { const e = reg[id]; return e && e.device_id && h.devices ? h.devices[e.device_id] : null; };
      const me = reg[c.media_player] || {}, td = dev(c.media_player), ts = h.states && h.states[c.media_player];
      const names = new Set([head(ts && ts.attributes.friendly_name), head(td && td.name_by_user), head(td && td.name),
        ...String(c.name || "").split(/\s+·\s+/).map(low)].filter(n => n && n !== "tv"));
      const list = Object.keys(reg).filter(id => id.startsWith("media_player.") && reg[id] && reg[id].platform === "jamfin" && id !== c.media_player);
      const named = id => { const d = dev(id), s = h.states && h.states[id]; return [d && d.name_by_user, d && d.name, s && s.attributes.friendly_name].map(head).some(n => n && names.has(n)); };
      const id = list.find(x => me.device_id && reg[x].device_id === me.device_id) || list.find(named) || (list.length === 1 ? list[0] : null);
      this._jfAuto = {reg, devs: h.devices, mp: c.media_player, name: c.name, id};
      return id;
    }
    /* The sibling entity id of key k (by translation key / id ending on the Jamfin player's device), or null. */
    _jfSib(k) {
      const h = this._hass, jf = this._jfId(), ents = (h && h.entities) || {};
      if (!jf) return null;
      let m = this._jfSibs;
      if (!m || m.ents !== ents || m.id !== jf) {
        const e = ents[jf], dv = e && e.device_id, list = dv ? Object.values(ents).filter(x => x && x.device_id === dv && x.entity_id !== jf) : [];
        m = this._jfSibs = {ents, id: jf, map: {}};
        for (const key of Object.keys(JF_SIBS)) {
          const [dom, ...names] = JF_SIBS[key], own = list.filter(x => String(x.entity_id).startsWith(dom + "."));
          const hit = own.find(x => names.includes(x.translation_key)) || own.find(x => names.some(n => x.entity_id.endsWith("_" + n)));
          m.map[key] = hit ? hit.entity_id : null;
        }
      }
      return m.map[k] || null;
    }
    _jfS(k) { const id = this._jfSib(k); return id ? stateObj(this._hass, id) : null; }
    /* Ids for watched(): the player and its siblings. */
    _jfWatched() {
      const id = this._jfId();
      return id ? [id, ...Object.keys(JF_SIBS).map(k => this._jfSib(k)).filter(Boolean)] : [];
    }
    /* The jamfin config entry: the player's entry, else its device's (primary) entry. */
    _jfEntry() {
      const h = this._hass, id = this._jfId(), e = h && h.entities && id ? h.entities[id] : null;
      if (e && e.config_entry_id) return e.config_entry_id;
      const d = e && e.device_id && h.devices ? h.devices[e.device_id] : null;
      if (!d) return null;
      if (d.primary_config_entry) return d.primary_config_entry;
      return Array.isArray(d.config_entries) && d.config_entries.length ? d.config_entries[0] : null;
    }
    _jfUrl(u) { const h = this._hass; return u && /^\//.test(u) && h && typeof h.hassUrl === "function" ? h.hassUrl(u) : u; }
    /* Jamfin's now playing, or null (see the header). */
    _jfNow() {
      const h = this._hass, id = this._jfId(), mp = id ? stateObj(h, id) : null;
      if (!mp || !JF_ACTIVE.has(mp.state) || mp.attributes.jamfin_online === false) return null;
      const a = mp.attributes || {}, playing = mp.state !== "paused";
      const dur = jfNum(a.media_duration);
      let pos = jfNum(a.media_position);
      if (pos != null && playing && a.media_position_updated_at) {
        const t = Date.parse(a.media_position_updated_at);
        if (isFinite(t)) pos += Math.max(0, (Date.now() - t) / 1000);
      }
      // 1.9.1: a seek holds the sent position (moving on while playing) until HA reports a new position, at most 3 s
      const sk = this._jfSk;
      if (sk && sk.id === id && Date.now() - sk.t < 3000 && sk.at === `${a.media_position}|${a.media_position_updated_at}`) pos = sk.pos + (playing ? (Date.now() - sk.t) / 1000 : 0);
      if (pos != null && dur) pos = Math.min(dur, Math.max(0, pos));
      const live = s => s && !UNAVAILABLE.has(s.state) && s.state !== "none";
      const ch = this._jfS("chapter"), chA = (ch && ch.attributes) || {}, chs = this._jfS("chapter_select");
      const chOpts = chs && !UNAVAILABLE.has(chs.state) && Array.isArray(chs.attributes.options) ? chs.attributes.options : [];
      const chapter = live(ch) ? {name: String(ch.state), index: jfNum(chA.index), count: jfNum(chA.count) || chOpts.length || 0, start: jfNum(chA.start)} : null;
      const sg = this._jfS("segment"), sgA = (sg && sg.attributes) || {};
      const segment = live(sg) && sgA.action ? {kind: String(sg.state), start: jfNum(sgA.start), end: jfNum(sgA.end), action: sgA.action} : null;
      const sel = k => { const s = this._jfS(k); return s && !UNAVAILABLE.has(s.state) && Array.isArray(s.attributes.options) && s.attributes.options.length ? {id: s.entity_id, options: s.attributes.options, cur: s.state} : null; };
      const chList = chs && Array.isArray(chs.attributes.chapters) ? chs.attributes.chapters.filter(x => x && jfNum(x.start) != null).map(x => ({start: Number(x.start), name: String(x.name || "")})) : [];
      const key = a.media_content_id || a.media_title || "";
      if (!this._jfTicks || this._jfTicks.key !== key) this._jfTicks = {key, starts: new Map()};
      if (chapter && chapter.index != null && chapter.start != null) this._jfTicks.starts.set(chapter.index, chapter.start);
      const ps = this._jfS("poster"), pic = ps && !UNAVAILABLE.has(ps.state) && ps.attributes.entity_picture;
      return {id, playing, title: String(a.media_title || ""), series: a.media_series_title || "", season: a.media_season, episode: a.media_episode,
        dur, pos, chapter, chapterList: chList, chapterStarts: chList.length ? chList.map(x => x.start) : [...this._jfTicks.starts.values()],
        segment, audio: sel("audio"), subs: sel("subtitles"), chapters: sel("chapter_select"),
        poster: pic ? this._jfUrl(pic) : a.entity_picture ? this._jfUrl(a.entity_picture) : null};
    }
    /* Position now (the 1 s tick). */
    _jfPos() { const j = this._jfNow(); return j ? {pos: j.pos, dur: j.dur, playing: j.playing} : {pos: null, dur: null, playing: false}; }

    /* ---------- calls ---------- */
    _jfStatus(text) { this._jfBusy = text || null; this._sig = null; this._render(false); }
    /* Opens Jamfin on the TV: the Jamfin source's tap_action (awaited when it is an action call), else the launcher select. */
    _jfOpen() {
      const h = this._hass, low = v => String(v || "").toLowerCase();
      const apps = l => { const m = l.match; return [].concat(m && typeof m === "object" && !Array.isArray(m) ? m.app || [] : m || []).map(low); };
      const src = this._sources.find(l => /jamfin/.test(low(l.name)) || apps(l).some(t => /jamfin/.test(t)));
      const a = src && src.tap_action;
      if (a && a.action && a.action !== "none") {
        const svc = (a.action === "perform-action" || a.action === "call-service") && String(a.perform_action || a.service || "");
        if (svc && svc.includes(".")) { const [d, s] = svc.split(".", 2); return h.callService(d, s, a.data || a.service_data || {}, a.target); }
        runAction(this, h, a, src.entity);
        return Promise.resolve();
      }
      const ls = stateObj(h, JF_LAUNCH), opt = ls && Array.isArray(ls.attributes.options) ? ls.attributes.options.find(o => /jamfin/i.test(o)) : null;
      if (opt) return h.callService("select", "select_option", {entity_id: JF_LAUNCH, option: opt});
      return null;
    }
    /* Every Jamfin action (see the header). Resolves true / false. */
    async _jfCall(domain, service, data, node, head) {
      const h = this._hass;
      if (!h) return false;
      const fail = err => { actionError(node || this, errorBox(node || this), err, head || "Couldn't reach Jamfin"); return false; };
      let first;
      try { await h.callService(domain, service, data); return true; } catch (err) {
        if (!jfNeedsFront(err)) return fail(err);
        first = err;
      }
      const sleep = ms => new Promise(r => setTimeout(r, ms)), c = this._config, wait = this._jfWaitMs || JF_WAIT; // _jfWaitMs: the preview check's short wait
      try {
        const tv = stateObj(this._hass, c.media_player);
        if (tv && tv.state === "off") { this._jfStatus("Turning on the TV…"); await this._hass.callService("media_player", "turn_on", {entity_id: c.media_player}); await sleep(Math.min(wait, 2000)); }
        this._jfStatus("Opening Jamfin on the TV…");
        const open = this._jfOpen();
        if (!open) { this._jfStatus(null); return fail(first); }
        await open;
        await sleep(wait);
        await this._hass.callService(domain, service, data);
        this._jfStatus(null);
        return true;
      } catch (err) { this._jfStatus(null); return fail(err); }
    }
    _jfMp(service, data, node) { const id = this._jfId(); return id ? this._jfCall("media_player", service, Object.assign({entity_id: id}, data || {}), node) : Promise.resolve(false); }
    _jfPress(k, node, fallback) {
      const id = this._jfSib(k);
      if (id) return this._jfCall("button", "press", {entity_id: id}, node);
      return fallback ? fallback() : Promise.resolve(false);
    }
    jfPlayPause(node) { return this._jfMp("media_play_pause", null, node); }
    /* jamfin.seek with the config entry (none: media_player.media_seek). */
    jfSeek(pos, node) {
      const p = Math.max(0, Math.round(Number(pos) || 0)), entry = this._jfEntry(), id = this._jfId(), mp = id ? stateObj(this._hass, id) : null, a = (mp && mp.attributes) || {};
      this._jfSk = {id, pos: p, t: Date.now(), at: `${a.media_position}|${a.media_position_updated_at}`}; // held by _jfNow (1.9.1)
      return entry ? this._jfCall("jamfin", "seek", {config_entry_id: entry, position: p}, node, "Couldn't seek") : this._jfMp("media_seek", {seek_position: p}, node);
    }
    /* k: audio / subtitles / chapter_select. */
    jfPick(k, option, node) { const id = this._jfSib(k); return id ? this._jfCall("select", "select_option", {entity_id: id, option}, node) : Promise.resolve(false); }
    jfNextChapter(node) { return this._jfPress("next_chapter", node, () => this._jfMp("media_next_track", null, node)); }
    jfPrevChapter(node) { return this._jfPress("previous_chapter", node, () => this._jfMp("media_previous_track", null, node)); }
    jfSkip(node) { return this._jfPress("skip_segment", node); }

    /* ---------- the 1 s tick ---------- */
    _jfArm() {
      const on = this.isConnected && ((this._jfLive && this._jfLive.length) || (this._jfPopLive && this._jfPopLive.length));
      if (on && !this._jfTimer) this._jfTimer = setInterval(() => this._jfTick(), 1000);
      else if (!on && this._jfTimer) { clearInterval(this._jfTimer); this._jfTimer = null; }
    }
    _jfTick() { for (const f of [...(this._jfLive || []), ...(this._jfPopLive || [])]) { try { f(); } catch (e) { /* a node went away */ } } }
    connectedCallback() { super.connectedCallback(); this._jfArm(); }
    disconnectedCallback() { super.disconnectedCallback(); if (this._jfTimer) { clearInterval(this._jfTimer); this._jfTimer = null; } this._jfPopLive = null; }
    _render(force) { super._render(force); this._jfArm(); }
  };
}
