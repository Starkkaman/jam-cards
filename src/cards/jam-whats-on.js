/* ---------- jam-whats-on: what is on in the house, room by room (Jam Control v2 rounds 5-7, "room dots") ----------
   {type: custom:jam-whats-on, title? ("things on"), all_off? (true: the "All lights off" key), rooms: [{name,
    temperature? (sensor), humidity? (sensor), lights: [light ids | {entity, name?}], others?: [entity ids | {entity, name?,
    icon? (tree | fan | tv | drop | screen | plug | speaker | air)}] (switches / fans / media), kicker? (the sheet's eyebrow),
    sheet?: [card configs] (extra cards at the foot of the room's sheet)}]}
   Ported from jam-home's preview prototype jam-room-dots (preview/proto/jam-status.js; Isaac: "dots that represented the
   lights in that room and clicking on the room name brought up the controls for all the lights in that space", round 6:
   "The What's on card should highlight offline devices in red").
   One panel: "N things on" (lights on + others on), then per room: the room's name › (a button: opens the room's sheet),
   temperature · humidity beside it (under it when the card is narrower than 420px), on the right "x of y lights" and, in
   the alert text, "N offline" (lights + others HA cannot reach); then one dot per light (on = filled in the lamp's colour,
   rgb_color at full value scaled by brightness; off = a hollow ring; offline = a red dashed ring with a slash; tap =
   more-info), then a small glyph per other that is on (offline: red with a slash; tap = more-info). Two room columns from
   600px. Foot: "All lights off" (light.turn_off on every listed light) while any of them is on; all_off: false hides it.
   The room sheet (core openSheet, the card's tokens): the lights as jam-light paddle cards two per row, the others as
   rows with the small switch (core jamSwitch; homeassistant.turn_on / turn_off), then the room's `sheet` cards (HA's card
   helpers; preview: by tag). The sheet follows hass while open and closes with the card (JamSheetHost). */
const JWO_ON = new Set(["on", "playing", "paused", "buffering", "heat", "cool", "heat_cool", "auto", "dry", "fan_only", "cleaning"]);
const JWO_CREAM = [243, 230, 200]; // a lamp that is on without a colour: the Hi-Fi cream
const jwoId = x => (typeof x === "string" ? x : (x && x.entity) || "");
const jwoName = (h, x) => (x && typeof x === "object" && x.name) || friendly(h, jwoId(x));
const jwoDead = s => !s || UNAVAILABLE.has(s.state);
const jwoNum = (h, id) => { const s = stateObj(h, id); return s && !UNAVAILABLE.has(s.state) && s.state !== "" && isFinite(Number(s.state)) ? Number(s.state) : null; };
/* The dot's fill for a light that is on: its colour at full value, scaled by brightness (35 % at the lowest level). */
function jwoDot(s) {
  const a = s.attributes || {}, c = fullRgb(lightRgb(s)) || JWO_CREAM;
  const br = a.brightness == null ? 1 : Math.max(0, Math.min(1, Number(a.brightness) / 255));
  return rgbCss(c.map(v => v * (.35 + .65 * br)));
}
const JWO_CSS = `
  .wo{container-type:inline-size;background:var(--slab);border:1px solid var(--line);border-radius:16px;padding:14px 16px 12px;font-family:var(--body);color:var(--fg)}
  .top{display:flex;align-items:baseline;gap:10px;margin-bottom:6px}
  .top .n{font:400 32px/1 var(--body)}
  .rooms{display:grid;grid-template-columns:minmax(0,1fr);column-gap:28px}
  @container (min-width:600px){.rooms{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .rm{display:grid;gap:8px;align-content:start;padding:10px 0;border-top:1px solid var(--line)}
  .rn{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
  .nl{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}
  @container (max-width:420px){.nl{flex-direction:column;align-items:flex-start}}
  .rb{position:relative;font:500 17px/1.2 var(--body);text-align:left;overflow-wrap:anywhere;min-width:0}
  .rb::after,.d::after,.ic::after,.off::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:max(100%,44px);transform:translate(-50%,-50%)}
  .cl{font:400 15px/1.2 var(--body);color:var(--dim);white-space:nowrap}
  .rt{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex:none;text-align:right}
  .rt .label{white-space:nowrap}
  .rt .label.c-alert{color:var(--alert-text)}
  .dots{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
  .d{position:relative;flex:none;width:26px;height:26px;border-radius:50%;border:2px solid var(--dim);background:transparent}
  .d.on{border-color:transparent;background:var(--dc);box-shadow:inset 0 0 0 1px var(--line)}
  .d.dead{border:2px dashed var(--red)}
  .d.dead::before,.ic.dead::before{content:"";position:absolute;left:3px;right:3px;top:50%;height:2px;margin-top:-1px;background:var(--red);transform:rotate(-45deg)}
  .sep{flex:none;width:1px;height:20px;background:var(--line);margin:0 4px}
  .ic{position:relative;flex:none;width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;color:var(--fg)}
  .ic.dead{color:var(--red)}
  .dg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  .off{position:relative;display:block;width:100%;margin-top:6px;min-height:44px;padding:11px 14px;border-radius:12px;background:var(--slab2);border:1px solid var(--line);
    font:500 15px/1.2 var(--body);text-align:center;color:var(--fg)}
  .off:hover{border-color:var(--dim)}`;
/* The room sheet (openSheet's own shadow root): two lights per row, the others' rows in one panel, then extra cards. */
const JWO_SHEET_CSS = `
  .wl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:stretch}
  .wl > *{display:block;min-width:0}
  .wr{background:var(--slab);border:1px solid var(--line);border-radius:16px;padding:2px 16px;color:var(--fg)}
  .wrow{display:flex;align-items:center;gap:12px;min-height:62px;padding:8px 0}
  .wrow + .wrow{border-top:1px solid var(--line)}
  .wrow .dg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
  .wrow[data-st=off] .dg,.wrow[data-st=offline] .dg{color:var(--dim)}
  .wrow .tx{flex:1 1 auto;min-width:0;display:grid;gap:3px}
  .wrow .nm{font:500 16px/1.2 var(--body);overflow-wrap:anywhere}
  .wrow .label.c-alert{color:var(--alert-text)}
  .wnote{font:400 15px/1.3 var(--body);color:var(--dim)}`;
class JamWhatsOn extends JamSheetHost(JamBase) {
  validate(c) {
    if (!Array.isArray(c.rooms) || !c.rooms.length) throw new Error("jam-whats-on: rooms must be a list of {name, lights}");
    for (const r of c.rooms) {
      if (!r || typeof r.name !== "string" || !r.name) throw new Error("jam-whats-on: every room needs a name");
      for (const k of ["lights", "others", "sheet"]) if (r[k] !== undefined && !Array.isArray(r[k])) throw new Error(`jam-whats-on: ${r.name}: ${k} must be a list`);
      for (const k of ["lights", "others"]) for (const x of r[k] || []) if (!jwoId(x).includes(".")) throw new Error(`jam-whats-on: ${r.name}: ${k} must be entity ids`);
    }
  }
  css() { return JWO_CSS; }
  watched() {
    const ids = [];
    for (const r of this._config.rooms) ids.push(r.temperature, r.humidity, ...(r.lights || []).map(jwoId), ...(r.others || []).map(jwoId));
    return ids.filter(Boolean);
  }
  _lights() { return [...new Set(this._config.rooms.flatMap(r => (r.lights || []).map(jwoId)))]; }
  render(root) {
    const c = this._config, h = this._hass, wo = el("div", "wo"), rooms = el("div", "rooms");
    let total = 0;
    c.rooms.forEach((room, i) => {
      const L = room.lights || [], O = room.others || [], ls = L.map(x => stateObj(h, jwoId(x))), os = O.map(x => stateObj(h, jwoId(x)));
      const on = ls.filter(s => !jwoDead(s) && s.state === "on").length, othersOn = os.filter(s => !jwoDead(s) && JWO_ON.has(s.state)).length;
      const dead = ls.filter(jwoDead).length + os.filter(jwoDead).length;
      total += on + othersOn;
      const rm = el("div", "rm"), rn = el("div", "rn"), nl = el("div", "nl");
      const rb = el("button", "rb", room.name + " ›");
      rb.type = "button"; rb.dataset.room = String(i);
      rb.setAttribute("aria-label", `${room.name}: open its lights and devices`);
      rb.addEventListener("click", () => this._openRoom(i));
      nl.append(rb);
      const t = jwoNum(h, room.temperature), hm = jwoNum(h, room.humidity);
      const clim = [t != null ? t.toFixed(1) + "°" : null, hm != null ? Math.round(hm) + " %" : null].filter(Boolean).join(" · ");
      if (clim) nl.append(el("span", "cl num", clim));
      const rt = el("div", "rt");
      if (L.length) rt.append(el("span", "label", `${on} of ${L.length} light${L.length === 1 ? "" : "s"}`));
      if (dead) rt.append(el("span", "label c-alert", `${dead} offline`));
      rn.append(nl, rt);
      const dots = el("div", "dots");
      L.forEach((x, j) => {
        const s = ls[j], off = jwoDead(s), lit = !off && s.state === "on", name = jwoName(h, x);
        const d = el("button", "d" + (lit ? " on" : off ? " dead" : ""));
        d.type = "button";
        if (lit) d.style.setProperty("--dc", jwoDot(s));
        const a = (s && s.attributes) || {}, pct = lit && a.brightness != null ? ` · ${Math.max(1, Math.round(Number(a.brightness) / 2.55))} %` : "";
        const word = off ? OFFLINE : lit ? "On" + pct : "Off";
        d.title = word; d.setAttribute("aria-label", `${name}: ${word}`);
        d.addEventListener("click", () => moreInfo(this, jwoId(x)));
        dots.append(d);
      });
      const shown = O.map((x, j) => [x, os[j]]).filter(([, s]) => jwoDead(s) || JWO_ON.has(s.state));
      if (shown.length && L.length) { const sp = el("span", "sep"); sp.setAttribute("aria-hidden", "true"); dots.append(sp); }
      for (const [x, s] of shown) {
        const off = jwoDead(s), name = jwoName(h, x), b = el("button", "ic" + (off ? " dead" : ""));
        b.type = "button"; b.title = off ? OFFLINE : "On"; b.setAttribute("aria-label", `${name}: ${off ? OFFLINE : "on"}`);
        b.append(jamDevGlyph(jamDevKind(x && x.icon, jwoId(x), name, s)));
        b.addEventListener("click", () => moreInfo(this, jwoId(x)));
        dots.append(b);
      }
      rm.append(rn);
      if (dots.childNodes.length) rm.append(dots);
      rooms.append(rm);
    });
    const top = el("div", "top");
    top.append(el("span", "n num", String(total)), el("span", "label", c.title || (total === 1 ? "thing on" : "things on")));
    wo.append(top, rooms);
    const ids = this._lights();
    if (c.all_off !== false && ids.some(id => { const s = stateObj(h, id); return !jwoDead(s) && s.state === "on"; })) {
      const b = el("button", "off", "All lights off");
      b.type = "button";
      b.addEventListener("click", () => jamCall(b, this._hass, "light", "turn_off", {entity_id: ids}, "run", "Couldn't turn the lights off"));
      wo.append(b);
    }
    root.append(wo);
    if (this._jamSheet && this._jamSheet.refresh) this._jamSheet.refresh();
  }
  /* One switch row of the room sheet: glyph, name, "On · plug" (Offline in the alert text), the small switch. */
  _row(x) {
    const h = this._hass, id = jwoId(x), s = stateObj(h, id), name = jwoName(h, x), off = jwoDead(s), on = !off && JWO_ON.has(s.state);
    const kind = jamSwitchKind(id, x && x.kind), d = id.split(".")[0];
    const r = el("div", "wrow"); r.dataset.entity = id; r.dataset.st = off ? "offline" : on ? "on" : "off";
    const tx = el("div", "tx"), what = d === "media_player" ? "media" : {plug: "plug", climate: "climate", auto: "automation", set: "setting"}[kind];
    const word = off ? OFFLINE : d === "media_player" ? String(s.state).charAt(0).toUpperCase() + String(s.state).slice(1) : `${on ? "On" : "Off"} · ${what}`;
    tx.append(el("span", "nm", name), el("span", "label" + (off ? " c-alert" : ""), word));
    r.append(jamDevGlyph(jamDevKind(x && x.icon, id, name, s)), tx,
      jamSwitch({on, offline: off, kind, accent: x && x.accent, label: `${name} power`,
        onToggle: nv => jamCall(this, this._hass, "homeassistant", nv ? "turn_on" : "turn_off", {entity_id: id}, "toggle", `Couldn't switch ${name}`)}));
    return r;
  }
  _openRoom(i) {
    const room = this._config.rooms[i];
    if (!room) return;
    if (this._jamSheet) this._jamSheet.close({silent: true});
    let kids = [], hass = this._hass, done = false;
    const sheet = openSheet({from: this, title: room.name, kicker: room.kicker || "Room · lights and devices", cls: "jwo", css: JWO_SHEET_CSS,
      onClose: () => { done = true; if (this._jamSheet === api) this._jamSheet = null; }});
    const body = sheet.body, feed = k => { if (hass) { try { k.hass = hass; } catch (e) { /* a child without a hass setter */ } } };
    const L = room.lights || [], O = room.others || [];
    if (L.length) {
      const wl = el("div", "wl");
      for (const x of L) kids.push(jamMakeCard({type: "custom:jam-light", entity: jwoId(x), switch: "paddle", ...(x && x.name ? {name: x.name} : {})}, null, () => {}));
      kids.forEach(feed); wl.append(...kids); body.append(wl);
    }
    let rows = new Map(), wr = null;
    if (O.length) {
      wr = el("div", "wr");
      for (const x of O) { const r = this._row(x); rows.set(jwoId(x), {s: stateObj(this._hass, jwoId(x)), r}); wr.append(r); }
      body.append(wr);
    }
    if (!L.length && !O.length && !(room.sheet || []).length) body.append(el("div", "wnote", "Nothing in this room yet."));
    // Extra cards (room.sheet) through HA's card helpers, as jamCardSheet does (preview: by tag).
    const extra = room.sheet || [];
    if (extra.length) {
      const slot = el("div", "wx"); slot.style.display = "contents"; body.append(slot);
      const rebuild = (old, n) => { const k = kids.indexOf(old); if (k < 0 || done) return; kids[k] = n; if (old.parentNode) old.replaceWith(n); feed(n); };
      const build = hp => { const more = extra.map(cfg => jamMakeCard(cfg, hp, rebuild)); kids.push(...more); slot.append(...more); more.forEach(feed); };
      if (window.loadCardHelpers) window.loadCardHelpers().then(hp => { if (!done) build(hp); }, () => { if (!done) build(null); });
      else build(null);
    }
    const api = {
      sheet, room: i,
      hass(h) { hass = h; kids.forEach(feed); },
      close: a => sheet.close(a),
      // the others' rows follow their states (a changed row is rebuilt; its switch keeps the focus)
      refresh: () => {
        if (done || !wr) return;
        for (const x of O) {
          const id = jwoId(x), s = stateObj(this._hass, id), was = rows.get(id);
          if (!was || was.s === s) continue;
          const r = this._row(x), focus = was.r.contains(sheet.root.shadowRoot.activeElement);
          was.r.replaceWith(r); rows.set(id, {s, r});
          if (focus) { const sw = r.querySelector(".jsw"); if (sw) sw.focus({preventScroll: true}); }
        }
      },
    };
    this._jamSheet = api;
    return api;
  }
  getCardSize() { return 2 + 2 * (this._config ? this._config.rooms.length : 1); }
  getGridOptions() { return {columns: 12, rows: "auto", min_columns: 3}; }
}
register("jam-whats-on", JamWhatsOn, "Jam What's On", "What is on, room by room: a dot per light, the devices that run, offline in red; a room's name opens its lights and switches.");
