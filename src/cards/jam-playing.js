/* ---------- jam-playing: what is playing in the house, one small card per player (Jam Control v2 round 7) ----------
   {type: custom:jam-playing, players: [{entity (media_player.*), name?, power? (switch.*: e.g. the TV's switch.hisense_tv_power),
    app_entity? (sensor with the app's name), icon? (tv | speaker | screen | plug)}], empty? ("Nothing playing")}
   Ported from jam-home's preview prototype (preview/proto/jam-status.js, Isaac 2026-11-17: "any devices playing anything:
   small cards on the right showing if they are on and what they are playing if they are playing something, and a button
   to stop, and for the TV a power-off switch").
   Header "N playing" (players whose state is playing) on the ground, then one small card per player that is playing,
   paused or on (or whose `power` switch is on); an idle player that still holds a track shows dimmed (no fill, dim text)
   with Resume (media_player.media_play). Off / standby / unavailable players are left out. Each card: glyph + name, the
   state kicker (PLAYING · app), "title · artist" (else the app), Stop (media_player.media_stop) while playing / paused,
   and POWER + the small switch (core jamSwitch, switch.turn_on / turn_off) when `power` is set. Nothing to show: one quiet
   card "Nothing playing". The device glyphs (JAM_DEV_GLYPHS / jamDevGlyph / jamDevKind) are shared with jam-whats-on. */
const JAM_DEV_GLYPHS = Object.freeze({
  tree: "M12 3 5 13h4l-3 5h12l-3-5h4zM12 18v3",
  fan: "M12 12m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M12 10.5C11 7 12 4 14.5 4.5S15 9 12 10.5M13.3 12.8c3.5 1 5.5 3.3 3.8 5.2s-4.4-1.6-3.8-5.2M10.7 12.8c-3.5 1-5.8-.7-5.1-3s4.4-.6 5.1 3",
  tv: "M3 6h18v11H3zM8 21h8M12 17v4",
  drop: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z",
  screen: "M5 3h14v18H5zM10 18h4",
  plug: "M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3",
  speaker: "M7 3h10v18H7zM12 14m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 7.5h.01",
  air: "M7 3h10v18H7zM10 7h4M10 10h4M12 16m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
});
/* A device glyph kind: the configured icon (one of JAM_DEV_GLYPHS), else from the entity's domain / device class / name. */
function jamDevKind(icon, id, name, s) {
  if (icon && JAM_DEV_GLYPHS[icon]) return icon;
  const n = String(name || "").toLowerCase(), d = String(id || "").split(".")[0], dc = s && s.attributes && s.attributes.device_class;
  if (/tree|christmas|mood/.test(n)) return "tree";
  if (/dehumid|humid/.test(n) || d === "humidifier") return "drop";
  if (/purif|air/.test(n)) return "air";
  if (d === "fan" || /\bfan\b/.test(n)) return "fan";
  if (dc === "tv" || /\btv\b|television/.test(n)) return "tv";
  if (/screen|ipad|kiosk|display|monitor/.test(n)) return "screen";
  if (d === "media_player") return "speaker";
  return "plug";
}
/* <svg> of a device glyph (static markup, never entity data). */
function jamDevGlyph(kind, cls) {
  const sp = el("span");
  sp.innerHTML = `<svg class="${cls || "dg"}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${JAM_DEV_GLYPHS[kind] || JAM_DEV_GLYPHS.plug}"/></svg>`;
  return sp.firstChild;
}
const JP_ACT = new Set(["playing", "paused", "buffering"]);
const JP_CSS = `
  .jp{display:flex;flex-direction:column;gap:8px;font-family:var(--body);color:var(--fg)}
  .sum{display:flex;align-items:baseline;gap:10px;padding:2px 2px 0}
  .sum .n{font:400 28px/1 var(--body)}
  .pc{background:var(--slab);border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;min-width:0}
  .pc.idle{background:transparent}
  .pc.idle .nm,.pc.idle .w{color:var(--dim)}
  .tp{display:flex;align-items:center;gap:8px;min-width:0}
  .dg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  .pc.idle .dg{color:var(--dim)}
  .nm{font:500 15px/1.25 var(--body);flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .tp .label{flex:0 1 auto;min-width:0;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .tp .label.on{color:var(--fg)}
  .w{font:400 15px/1.3 var(--body);overflow-wrap:anywhere}
  .w .ar{color:var(--dim)}
  .bt{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin-top:2px}
  .sb{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:6px 12px;border-radius:10px;border:1px solid var(--line);background:var(--slab2);font:500 14px/1.2 var(--body);color:var(--fg)}
  .sb:hover{border-color:var(--dim)}
  .sb::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:max(100%,44px);transform:translate(-50%,-50%)}
  .sb i{display:inline-block;flex:none;width:9px;height:9px;background:currentColor;border-radius:1px}
  .sb i.pl{width:0;height:0;background:none;border-left:9px solid currentColor;border-top:5px solid transparent;border-bottom:5px solid transparent;border-radius:0}
  .pw{margin-left:auto;display:inline-flex;align-items:center;gap:10px}
  .none{font:400 15px/1.3 var(--body);color:var(--dim)}`;
class JamPlaying extends JamBase {
  validate(c) {
    if (!Array.isArray(c.players) || !c.players.length) throw new Error("jam-playing: players must be a list of {entity: media_player.*}");
    for (const p of c.players) {
      if (!p || typeof p.entity !== "string" || !p.entity.startsWith("media_player.")) throw new Error("jam-playing: every player needs entity: media_player.*");
      if (p.power !== undefined && (typeof p.power !== "string" || !p.power.includes("."))) throw new Error("jam-playing: power must be an entity id (switch.*)");
    }
  }
  css() { return JP_CSS; }
  watched() {
    const ids = [];
    for (const p of this._config.players) ids.push(p.entity, p.power, p.app_entity);
    return ids.filter(Boolean);
  }
  /* The players to show, in config order: {p, s, act, idle, pw, powered}. */
  _items() {
    const h = this._hass, out = [];
    for (const p of this._config.players) {
      const s = stateObj(h, p.entity), pw = p.power ? stateObj(h, p.power) : null, powered = !!pw && pw.state === "on";
      const st = s ? s.state : "unavailable", act = JP_ACT.has(st), on = st === "on";
      const idle = !act && !on && st === "idle" && !!(s.attributes && s.attributes.media_title);
      if (!act && !on && !powered && !idle) continue;
      out.push({p, s: s && !UNAVAILABLE.has(st) ? s : null, act, idle: idle && !powered, pw, powered});
    }
    return out;
  }
  render(root) {
    const h = this._hass, items = this._items(), wrap = el("div", "jp");
    if (!items.length) {
      const none = el("div", "pc none", this._config.empty || "Nothing playing");
      wrap.append(none); root.append(wrap); return;
    }
    const n = items.filter(x => x.s && x.s.state === "playing").length;
    const sum = el("div", "sum"); sum.append(el("span", "n num", String(n)), el("span", "label", "playing"));
    wrap.append(sum);
    for (const it of items) wrap.append(this._card(h, it));
    root.append(wrap);
  }
  _card(h, {p, s, act, idle, pw, powered}) {
    const name = p.name || friendly(h, p.entity), a = (s && s.attributes) || {};
    const card = el("div", "pc" + (idle ? " idle" : "")), tp = el("div", "tp");
    card.dataset.entity = p.entity;
    const title = jamKioskTitle(a.media_title), app = jamNowApp(h, p, s);
    const st = s ? s.state : "";
    const word = act ? (st === "paused" ? "Paused" : st === "buffering" ? "Loading" : "Playing") : idle ? "Idle" : "On";
    tp.append(jamDevGlyph(jamDevKind(p.icon, p.entity, name, s)), el("span", "nm", name),
      el("span", "label" + (act ? " on" : ""), word + (app && title ? " · " + app : "")));
    card.append(tp);
    const w = el("div", "w");
    if (title) { w.append(title); if (a.media_artist) w.append(el("span", "ar", " · " + a.media_artist)); }
    else if (app) w.append(app);
    if (w.childNodes.length) card.append(w);
    const bt = el("div", "bt");
    if (act || idle) {
      const stop = !!act, b = el("button", "sb");
      b.type = "button";
      b.append(el("i", stop ? "" : "pl"), stop ? "Stop" : "Resume");
      b.setAttribute("aria-label", `${stop ? "Stop" : "Resume"} ${name}`);
      b.addEventListener("click", () => jamCall(b, this._hass, "media_player", stop ? "media_stop" : "media_play", {entity_id: p.entity}, stop ? "stop" : "start"));
      bt.append(b);
    }
    if (p.power) {
      const off = !pw || UNAVAILABLE.has(pw.state), lab = el("span", "pw");
      lab.append(el("span", "label", "Power"), jamSwitch({on: powered, offline: off, kind: "plug", label: `${name} power`,
        onToggle: nv => jamCall(this, this._hass, "switch", nv ? "turn_on" : "turn_off", {entity_id: p.power}, "toggle", `Couldn't switch ${name}`)}));
      bt.append(lab);
    }
    if (bt.childNodes.length) card.append(bt);
    return card;
  }
  getCardSize() { return 1 + 2 * Math.min(3, this._config ? this._config.players.length : 1); }
  getGridOptions() { return {columns: 12, rows: "auto", min_columns: 3}; }
}
register("jam-playing", JamPlaying, "Jam Playing", "What is playing in the house: one small card per player with Stop / Resume and the TV's power switch.");
