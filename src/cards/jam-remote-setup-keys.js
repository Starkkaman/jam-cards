/* ---------- jam-remote-setup, section keys: the HA100 drawn, each key's actions beside it, a key's edit sheet ----------
   The drawing follows the production remote (screen; Back · Home · Power; the d-pad block with Vol +/− left and Page ^/v
   right; Mute · Mic · Menu; the four icon keys SC1–SC4; the colour strip; SANYTRON). Legends sit left and right with
   leader lines to their keys (laid out after the card's size is known, a ResizeObserver while on the page); in a
   container under 520px they become a two-column list under the remote. Tap a key (drawing or legend) = its sheet:
   Tap / Hold / Double tap, the action type and its fields, when held, Reset key (back to the saved key) / Cancel / Save key
   (validate, then write the whole config). Words in red = an action that cannot run (no key, no list, no target). */
const RS_NS = "http://www.w3.org/2000/svg";
const RS_SV = {power: "M12 3v8M7 6.5a7 7 0 1 0 10 0", voice: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4",
  back: "M14 6l-6 6 6 6", home: "M4 11 12 4l8 7v9H4z", menu: "M5 7h14M5 12h14M5 17h14", mute: "M4 9h4l5-4v14l-5-4H4zM17 9l4 6M21 9l-4 6",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
  curtains: "M4 5h16M7 5v14M17 5v14", notes: "M10 18V5l8-2v4l-8 2M10 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3z",
  aircon: "M3 6h18v7H3zM6 10h12M8 16l-1 3M12 16v3M16 16l1 3", plus: "M12 6v12M6 12h12", minus: "M6 12h12",
  chup: "M6 15l6-6 6 6", chdown: "M6 9l6 6 6-6", tu: "M12 8l5 8H7z", td: "M12 16l5-8H7z", tl: "M8 12l8-5v10z", tr: "M16 12l-8-5v10z"};
const RS_CC = {red: "#d9483b", green: "#3f9a5a", blue: "#3d6fd0", yellow: "#e3b23c"};
const RS_LEFT = ["back", "home", "vol_up", "vol_down", "up", "left", "mute", "voice", "sc1", "sc2", "red", "green"];
const RS_RIGHT = ["power", "page_up", "page_down", "ok", "right", "down", "menu", "sc3", "sc4", "blue", "yellow"];
const RS_TYPES = [["tv_key", "TV key"], ["ha", "HA action"], ["choose", "Pick list"], ["page", "Page"], ["event", "Event"], ["none", "Nothing"]];
const RS_HOLDM = [["nothing", "Nothing"], ["repeat", "Repeat"], ["tv", "Pass to TV"], ["own", "Own action"]];
const RS_SLOT = {tap: "Tap", hold: "Hold", double: "Double tap"};
const RS_ACTIONS = ["scene.turn_on", "script.turn_on", "light.toggle", "switch.toggle", "button.press", "media_player.media_play_pause",
  "media_player.volume_up", "media_player.volume_down", "input_select.select_next", "select.select_next"];

const RS_KEYS_CSS = `
.r-lay{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;align-items:start}
@container (min-width:900px){.r-lay.r-op{grid-template-columns:minmax(0,1fr) minmax(0,380px)}}
.r-rm{--bw:228px;--u:calc(var(--bw) * .15);--R:calc(var(--bw) * .84 - var(--u) * 2 - 4px);position:relative;display:grid;
  grid-template-columns:minmax(0,1fr) var(--bw) minmax(0,1fr);column-gap:34px;max-width:820px;margin:6px auto 0;width:100%}
.r-bd{grid-column:2;grid-row:1;display:flex;flex-direction:column;gap:calc(var(--bw) * .035);padding:0 calc(var(--bw) * .08);
  background:linear-gradient(165deg,#1c2026 0%,#14171c 38%,#181b21 62%,#0f1115 100%);border:2px solid #c9cdd3;color:#cfd3da;border-radius:calc(var(--bw) * .09);
  box-shadow:inset 0 0 0 1px #3b3f46,0 0 0 1px #8e939b,0 14px 30px rgba(0,0,0,.22)}
.r-bd button{margin:0;border:0;padding:0;cursor:pointer;font:inherit;color:#cfd3da}
.r-bd button:disabled{cursor:default}
.r-bd button:focus-visible{outline:2px solid #f6e7b8;outline-offset:2px}
.r-scr{padding:calc(var(--bw) * .08) 0 calc(var(--bw) * .02)}
.r-lcd{height:calc(var(--bw) * 1.45);border-radius:calc(var(--bw) * .04);background:#030304;box-shadow:inset 0 0 0 1px #2a2d33;display:flex;
  flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#eef0f3;position:relative;padding:0 8px;text-align:center}
.r-lcd b{font:400 24px/1.1 var(--body);overflow-wrap:anywhere;max-width:100%}
.r-lcd .r-pg{font:500 12px/1 var(--rmono);color:#a3a9b5;letter-spacing:.08em}
.r-dots{position:absolute;bottom:10px;display:flex;gap:5px}.r-dots i{width:5px;height:5px;border-radius:50%;background:#4a505b}.r-dots i.r-on{background:#eef0f3}
.r-grp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;padding:1px;background:#3a404b;border-radius:calc(var(--u) * .3);box-shadow:0 1px 0 rgba(255,255,255,.06)}
.r-bk{display:flex;align-items:center;justify-content:center;min-width:0;height:var(--u);border-radius:calc(var(--u) * .12);background:#2a2f38}
.r-grp > .r-bk:first-child{border-top-left-radius:calc(var(--u) * .26)}
.r-bd .r-bk svg{width:clamp(14px,calc(var(--u) * .5),18px);height:clamp(14px,calc(var(--u) * .5),18px);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.r-bk.r-w2{grid-column:span 2}
.r-bd [aria-pressed=true]{box-shadow:0 0 0 2px #1d2129,0 0 0 5px #f6e7b8;position:relative;z-index:2}
.r-blk{grid-template-columns:var(--u) minmax(0,1fr) var(--u);grid-template-rows:1fr 1fr;height:var(--R)}
.r-blk .r-bk{height:auto}
.r-ringc{grid-column:2;grid-row:1 / 3;display:flex;align-items:center;justify-content:center;background:#2a2f38;border-radius:calc(var(--u) * .12)}
.r-ring{position:relative;flex:none;width:calc(var(--R) - 6px);height:calc(var(--R) - 6px);border-radius:50%;background:#1d2128;box-shadow:inset 0 0 0 2px #3a404b}
.r-ring button{position:absolute;width:calc(var(--R) * .26);height:calc(var(--R) * .26);border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:transparent;color:#cfd3da}
.r-ring button svg{width:42%;height:42%;fill:currentColor}
.r-ring .r-up{left:50%;top:3%;transform:translateX(-50%)}.r-ring .r-dn{left:50%;bottom:3%;transform:translateX(-50%)}
.r-ring .r-lt{top:50%;left:3%;transform:translateY(-50%)}.r-ring .r-rt{top:50%;right:3%;transform:translateY(-50%)}
.r-ring .r-okk{left:50%;top:50%;width:calc(var(--R) * .42);height:calc(var(--R) * .42);transform:translate(-50%,-50%);background:#343a45;color:#f0f2f5;
  box-shadow:inset 0 0 0 1px #4a515e;font:500 12px/1 var(--rmono)}
.r-ring .r-okk[aria-pressed=true]{box-shadow:0 0 0 2px #1d2129,0 0 0 5px #f6e7b8}
.r-bd .r-cbk{height:calc(var(--u) * .62);background:#1d2128}
.r-cbk i{display:block;width:38%;height:3px;border-radius:2px}
.r-low{flex:1;min-height:calc(var(--bw) * 1.15);display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(var(--bw) * .14);
  font:italic 700 15px/1 var(--body);letter-spacing:.14em;color:#c9cdd3}
.r-lg{position:relative;grid-row:1;min-width:0}
.r-lg.r-l{grid-column:1}.r-lg.r-r{grid-column:3}
.r-le{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px;margin:0;padding:2px 4px;border:0;border-radius:8px;
  background:none;color:var(--rink);text-align:left;cursor:pointer;font:inherit}
div.r-le{cursor:default}
.r-lg.r-l .r-le{align-items:flex-end;text-align:right}
.r-le[aria-pressed=true] .r-a{font-weight:600}
.r-le[aria-pressed=true] .r-kl{color:var(--rink)}
.r-kl{font:500 12px/1.2 var(--rmono);letter-spacing:.1em;text-transform:uppercase;color:var(--rdim);overflow-wrap:anywhere}
.r-a{font:400 15px/1.2 var(--body);overflow-wrap:anywhere}
.r-s{font:400 12px/1.25 var(--rmono);color:var(--rdim);overflow-wrap:anywhere}
.r-le .r-bad{color:var(--rbad)}
.r-ln{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:3}
.r-ln path{fill:none;stroke:var(--rdim);stroke-width:1;opacity:.75}.r-ln circle{fill:var(--rdim)}
.r-ln .r-on path{stroke:var(--rink);stroke-width:2;opacity:1}.r-ln .r-on circle{fill:#f6e7b8;stroke:var(--rink);stroke-width:1.5}
.r-foot{display:flex;gap:6px 18px;flex-wrap:wrap;justify-content:center;margin-top:18px}
.r-foot .r-msgs{flex-basis:100%;text-align:center;margin-top:0}
.r-sh{background:var(--rpl);border:1px solid var(--rink);border-radius:20px;padding:16px;min-width:0}
.r-shh{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:12px}
.r-shh h3{margin:4px 0 0;font:400 24px/1.15 var(--body);overflow-wrap:anywhere}
.r-f{display:grid;gap:6px;margin-top:12px;min-width:0}
.r-ft{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap;align-items:center}.r-ft .r-gap{flex:1}
@container (max-width:520px){
  .r-cw{padding:12px 10px}
  .r-rm{--bw:150px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:12px;row-gap:16px}
  .r-bd{grid-column:1 / 3;justify-self:center;width:var(--bw)}.r-low{min-height:calc(var(--bw) * .8);letter-spacing:.08em;font-size:13px}
  .r-lg{position:static;grid-row:2;display:flex;flex-direction:column;gap:8px}.r-lg.r-l{grid-column:1}.r-lg.r-r{grid-column:2}
  .r-le{position:static;padding:2px 0 2px 8px;border-left:2px solid var(--rln);border-radius:0}.r-lg.r-l .r-le{align-items:flex-start;text-align:left}
  .r-le[aria-pressed=true]{border-left-color:var(--rink)}.r-ln{display:none}
  .r-kl{letter-spacing:.04em}.r-lcd b{font-size:18px}.r-grp{gap:1px;padding:1px}.r-ring button svg{width:48%;height:48%}
  .r-sh{padding:14px 12px}}
`;

function rsIcon(g) {
  const s = document.createElementNS(RS_NS, "svg"), p = document.createElementNS(RS_NS, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", RS_SV[g]); s.append(p);
  return s;
}
/* The integration's findings for one key (config/get warnings with a path keys.<id>...). */
function rsKeyWarns(card, id) {
  const d = card._rs && card._rs.data;
  return rsMsgs(d && d.warnings).filter(w => { const p = Array.isArray(w.path) ? w.path.join(".") : String(w.path || ""); return p === "keys." + id || p.startsWith("keys." + id + "."); });
}
/* When held: nothing (a tap, once) / repeat (the tap action repeats) / tv (the key is held on the TV) / own (its own action). */
function rsHoldMode(k) {
  const t = (k && k.tap) || {};
  if (k && k.hold) return k.hold.repeat && rsSameAction(k.hold, t) ? "repeat" : "own";
  return t.hold === "passthrough" ? "tv" : "nothing";
}
/* The key as it would be saved from a sheet's draft. */
function rsBuildKey(kd) {
  const k = rsClone(kd.draft) || {}, t = k.tap = k.tap || {type: "none"};
  if (kd.hm === "tv") { if (t.type === "tv_key") t.hold = "passthrough"; delete k.hold; }
  else if (kd.hm !== "own" && t.hold === "passthrough") delete t.hold;
  if (kd.hm === "repeat") { const h = {...t, repeat: true}; delete h.hold; k.hold = h; }
  else if (kd.hm === "nothing") delete k.hold;
  else if (kd.hm === "own" && !k.hold) k.hold = {type: "none"};
  if (k.double && k.double.type === "none") delete k.double;
  return k;
}
function rsOpenKey(card, id) {
  if (!card._canEdit()) return;
  if (card._kd && card._kd.id === id) { rsCloseKey(card); return; }
  const base = rsClone(((card._rs.data.config || {}).keys || {})[id]) || {tap: {type: "none"}}, hm = rsHoldMode(base);
  card._kd = {id, tab: "tap", base, draft: rsClone(base), hm, mem: {}, msgs: null, busy: false, saved: rsBuildKey({draft: base, hm})};
  card._msgs = null; card._focusNext = "tab-tap"; card._scrollSheet = true; card._redraw();
}
function rsCloseKey(card) {
  const id = card._kd && card._kd.id;
  card._kd = null; card._focusNext = id ? "k-" + id : null; card._redraw();
}

function rsKeys(card, b) {
  const rs = card._rs, ok = card._canEdit(), cfg = ok ? rs.data.config : {}, keys = (cfg && cfg.keys) || {}, pages = (cfg && cfg.pages) || [];
  const hass = card._hass, kd = ok ? card._kd : null, open = kd ? kd.id : null;
  card._dirty = () => !!card._kd && !rsSame(rsBuildKey(card._kd), card._kd.saved);
  const wrap = el("div", "r-wrap"), ban = rsBanner(card);
  b.append(wrap);
  if (ban) wrap.append(ban);
  const lay = el("div", "r-lay" + (open ? " r-op" : "")), box = el("div", "r-cw");
  lay.append(box); wrap.append(lay);
  const press = (n, id, tw) => {
    n.dataset.k = id;
    const name = rsKeyLabel(id) + " key" + (RS_ALIAS[id] ? " (" + RS_ALIAS[id] + ")" : "");
    if (!ok) { n.disabled = true; n.setAttribute("aria-label", name); return n; }
    n.dataset.f = "k-" + id;
    n.setAttribute("aria-label", name + ": " + ((tw || rsWords(keys[id] && keys[id].tap, cfg, hass) || {w: "not set"}).w) + ". Edit");
    n.setAttribute("aria-pressed", String(open === id));
    n.onclick = () => rsOpenKey(card, id);
    return n;
  };
  const key = (id, cls, g) => { const n = el("button", "r-bk" + (cls ? " " + cls : "")); n.append(rsIcon(g)); return press(n, id); };
  // the body, top to bottom
  const bd = el("div", "r-bd");
  const lcd = el("div", "r-lcd"), lt = el("b"), lp = el("span", "r-pg"), dots = el("span", "r-dots");
  lcd.dataset.k = "screen"; lcd.append(lt, lp, dots);
  card._live = () => { // the screen: the page the remote shows now (sensor.<prefix>_page)
    const s = stateObj(card._hass, card._ent("sensor", "page")), id = s && !UNAVAILABLE.has(s.state) && s.state ? s.state : null;
    const i = pages.findIndex(p => p.id === id), p = pages[i];
    lt.textContent = id ? (p && p.title) || rsCap(id) : s ? "Screen off" : "Screen";
    lp.textContent = i >= 0 ? `Page ${i + 1} of ${pages.length}` : id ? "Page" : s ? "Page unknown" : "No page sensor";
    dots.textContent = "";
    pages.forEach((x, j) => dots.append(el("i", j === i ? "r-on" : null)));
  };
  card._live();
  { const s = el("div", "r-scr"); s.append(lcd); bd.append(s); }
  { const z = el("div", "r-grp"); z.append(key("back", "", "back"), key("home", "r-w2", "home"), key("power", "", "power")); bd.append(z); }
  { const z = el("div", "r-grp r-blk"), rc = el("div", "r-ringc"), ring = el("div", "r-ring");
    for (const [id, c, g] of [["up", "r-up", "tu"], ["left", "r-lt", "tl"], ["right", "r-rt", "tr"], ["down", "r-dn", "td"]]) { const n = el("button", c); n.append(rsIcon(g)); ring.append(press(n, id)); }
    ring.append(press(el("button", "r-okk", "OK"), "ok"));
    rc.append(ring);
    const at = (n, c, r) => { n.style.gridColumn = c; n.style.gridRow = r; return n; };
    z.append(at(key("vol_up", "", "plus"), "1", "1"), at(key("vol_down", "", "minus"), "1", "2"), rc,
      at(key("page_up", "", "chup"), "3", "1"), at(key("page_down", "", "chdown"), "3", "2"));
    bd.append(z); }
  { const z = el("div", "r-grp"); z.append(key("mute", "", "mute"), key("voice", "r-w2", "voice"), key("menu", "", "menu"));
    for (const [id, g] of [["sc1", "bulb"], ["sc2", "curtains"], ["sc3", "notes"], ["sc4", "aircon"]]) z.append(key(id, "", g));
    bd.append(z); }
  { const z = el("div", "r-grp");
    for (const id of ["red", "green", "blue", "yellow"]) { const n = el("button", "r-bk r-cbk"), i = el("i"); i.style.background = RS_CC[id]; n.append(i); z.append(press(n, id)); }
    bd.append(z); }
  bd.append(el("div", "r-low", "SANYTRON"));
  // the legends: left-hand keys on the left, right-hand keys on the right (the list order on a phone)
  const entry = id => {
    const k = keys[id] || {}, n = el(ok ? "button" : "div", "r-le");
    n.append(el("span", "r-kl", rsKeyLabel(id) + (RS_ALIAS[id] ? " · " + RS_ALIAS[id] : "")));
    if (!ok) { n.dataset.k = id; return n; }
    const tw = rsWords(k.tap, cfg, hass) || {w: "Not set", dim: true}, hw = rsHoldWords(k, cfg, hass), dw = k.double ? rsWords(k.double, cfg, hass) || {w: "?"} : null;
    n.append(el("span", "r-a" + (tw.dim ? " r-dimt" : "") + (tw.bad ? " r-bad" : ""), tw.w));
    if (hw) n.append(el("span", "r-s" + (hw.bad ? " r-bad" : ""), "Hold · " + hw.w));
    if (dw) n.append(el("span", "r-s" + (dw.bad ? " r-bad" : ""), "2× · " + dw.w));
    const warn = rsKeyWarns(card, id);
    if (warn.length && !tw.bad && !(hw && hw.bad) && !(dw && dw.bad)) n.append(el("span", "r-s r-bad", "! " + warn[0].msg));
    press(n, id, tw);
    n.dataset.f = "l-" + id;
    return n;
  };
  const gl = el("div", "r-lg r-l"), gr = el("div", "r-lg r-r");
  for (const id of RS_LEFT) gl.append(entry(id));
  { const d = el("div", "r-le"); d.dataset.k = "screen";
    d.append(el("span", "r-kl", "Screen"), el("span", "r-a", "Touchscreen"));
    if (pages.length) d.append(el("span", "r-s", "Pages · " + pages.map(p => p.title || p.id).join(" · ")));
    gr.append(d); }
  for (const id of RS_RIGHT) gr.append(entry(id));
  const ln = document.createElementNS(RS_NS, "svg"); ln.setAttribute("class", "r-ln"); ln.setAttribute("aria-hidden", "true");
  const rm = el("div", "r-rm"); rm.append(gl, bd, gr, ln);
  box.append(rm);
  const foot = el("div", "r-foot");
  foot.append(el("span", "r-lab", ok ? "Tap a key to change it" : "Read-only"), el("span", "r-lab", `${Object.keys(RS_LABEL).length} keys · tap · hold · 2×`));
  const fm = rsMsgList(card._msgs);
  if (fm) foot.append(fm);
  box.append(foot);
  // leader lines: each run of crowded labels centred on its keys, a line from the label to its key
  const layout = () => {
    ln.textContent = ""; bd.style.minHeight = "";
    for (const e of [...gl.children, ...gr.children]) e.style.top = "";
    if (!rm.isConnected || getComputedStyle(gl).position !== "relative") return;
    const R0 = rm.getBoundingClientRect(), A = 7, GAP = 8;
    const kr = id => bd.querySelector(`[data-k="${id}"]`).getBoundingClientRect();
    const plan = []; let need = 0;
    for (const [g, side] of [[gl, "l"], [gr, "r"]]) {
      const items = [...g.children].map(e => { const r = kr(e.dataset.k); return {e, r, want: r.top + r.height / 2 - R0.top - A, h: e.offsetHeight}; })
        .sort((x, y) => x.want - y.want);
      const runs = [];
      for (const it of items) {
        runs.push({items: [it], h: it.h, top: it.want});
        while (runs.length > 1) {
          const q = runs[runs.length - 2], c = runs[runs.length - 1];
          if (q.top + q.h + GAP <= c.top) break;
          const m = {items: q.items.concat(c.items)}; let off = 0, sum = 0;
          for (const x of m.items) { sum += x.want - off; off += x.h + GAP; }
          m.h = off - GAP; m.top = Math.max(0, sum / m.items.length); runs.splice(-2, 2, m);
        }
      }
      let y = 0;
      for (const run of runs) { let t = Math.max(run.top, y); for (const it of run.items) { it.top = t; t += it.h + GAP; } y = t; }
      need = Math.max(need, y - GAP); plan.push([g, side, items]);
    }
    if (need > bd.offsetHeight) bd.style.minHeight = need + "px";
    const H = bd.offsetHeight;
    for (const [g, side, items] of plan) {
      let lim = H;
      for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; if (it.top + it.h > lim) it.top = lim - it.h; lim = it.top - GAP; }
      for (const it of items) it.e.style.top = it.top + "px";
      const gx = g.getBoundingClientRect();
      for (const it of items) {
        const r = it.e.dataset.k === "screen" ? kr("screen") : it.r, y1 = it.top + A, y2 = r.top + r.height / 2 - R0.top;
        const x1 = side === "l" ? gx.right - R0.left + 6 : gx.left - R0.left - 6, x2 = side === "l" ? r.left - R0.left - 3 : r.right - R0.left + 3;
        const gp = document.createElementNS(RS_NS, "g");
        if (it.e.dataset.k === open) gp.setAttribute("class", "r-on");
        const p = document.createElementNS(RS_NS, "path"), c = document.createElementNS(RS_NS, "circle");
        p.setAttribute("d", `M${x1} ${y1}H${x1 + (side === "l" ? 10 : -10)}L${x2} ${y2}`);
        c.setAttribute("cx", x2); c.setAttribute("cy", y2); c.setAttribute("r", 2.5);
        gp.append(p, c); ln.append(gp);
      }
    }
  };
  card._armFn = () => {
    let raf = 0;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); });
    ro.observe(rm);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (rm.isConnected) layout(); });
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  };
  if (kd) {
    const sh = rsSheet(card, kd, cfg);
    lay.append(sh);
    if (card._scrollSheet) { card._scrollSheet = false; requestAnimationFrame(() => { if (sh.isConnected && sh.scrollIntoView) sh.scrollIntoView({block: "nearest"}); }); }
  }
}

/* ---------- the key sheet ---------- */
function rsSheet(card, kd, cfg) {
  const id = kd.id, sh = el("section", "r-sh"), hd = el("div", "r-shh"), ht = el("div"), kick = el("div", "r-lab");
  sh.setAttribute("aria-label", rsKeyLabel(id) + " key");
  sh.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); rsCloseKey(card); } });
  ht.append(kick, el("h3", null, rsKeyLabel(id) + " key" + (RS_ALIAS[id] ? " · " + RS_ALIAS[id] : "")));
  const x = el("button", "r-x", "×");
  x.setAttribute("aria-label", "Close"); x.dataset.f = "sh-x"; x.onclick = () => rsCloseKey(card);
  hd.append(ht, x); sh.append(hd);
  const tabs = el("div", "r-seg");
  tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Tap, hold or double tap");
  for (const s of ["tap", "hold", "double"]) {
    const t = el("button", null, RS_SLOT[s]);
    t.dataset.f = "tab-" + s; t.setAttribute("aria-pressed", String(kd.tab === s));
    t.onclick = () => { kd.tab = s; card._focusNext = "tab-" + s; card._redraw(); };
    tabs.append(t);
  }
  sh.append(tabs);
  const body = el("div"), flags = [];
  sh.append(body);
  const ft = el("div", "r-ft"), reset = el("button", "r-k", "Reset key"), cancel = el("button", "r-k", "Cancel"), save = el("button", "r-k r-pri", kd.busy ? "Saving…" : "Save key");
  reset.dataset.f = "sh-reset"; cancel.dataset.f = "sh-cancel"; save.dataset.f = "sh-save";
  const sync = () => {
    const d = card._dirty();
    kick.textContent = kd.busy ? "Saving…" : d ? "Editing · not saved" : "Key · saved setup";
    reset.disabled = !d || kd.busy; save.disabled = !d || kd.busy;
    if (kw) kw.hidden = d;
    for (const f of flags) f();
  };
  const t = kd.draft.tap || (kd.draft.tap = {type: "none"});
  if (kd.tab === "tap") { rsTypePick(card, kd, "tap", body); rsFields(card, kd, t, body, sync, flags); rsHoldPick(card, kd, body); }
  else if (kd.tab === "hold") {
    rsHoldPick(card, kd, body);
    if (kd.hm === "own") { rsTypePick(card, kd, "hold", body); rsFields(card, kd, kd.draft.hold, body, sync, flags); }
    else body.append(el("p", "r-note", {nothing: "Held, it does what a tap does, once.", repeat: "Held, the tap action repeats until it is let go.",
      tv: "Held, the key is held down on the TV (fast scrolling)."}[kd.hm]));
  } else { rsTypePick(card, kd, "double", body); if (kd.draft.double) rsFields(card, kd, kd.draft.double, body, sync, flags); }
  const kw = rsMsgList({errors: rsKeyWarns(card, id)}); // the saved key's findings: gone once it is edited
  if (kw) sh.append(kw);
  const m = rsMsgList(kd.msgs);
  if (m) sh.append(m);
  reset.onclick = () => { kd.draft = rsClone(kd.base); kd.hm = rsHoldMode(kd.base); kd.mem = {}; kd.msgs = null; card._focusNext = "tab-" + kd.tab; card._redraw(); };
  cancel.onclick = () => rsCloseKey(card);
  save.onclick = async () => {
    if (kd.busy || !card._dirty()) return;
    kd.busy = true; kd.msgs = null; sync(); save.textContent = "Saving…";
    const config = rsClone(card._rs.data.config);
    config.keys = {...(config.keys || {}), [id]: rsBuildKey(kd)};
    const r = await rsSaveFrom(card, config);
    kd.busy = false;
    if (card._kd !== kd) return;
    if (r.ok) { card._kd = null; card._msgs = r.msgs; card._focusNext = "k-" + id; } else { kd.msgs = r.msgs; card._focusNext = "sh-save"; }
    card._redraw();
  };
  ft.append(reset, el("span", "r-gap"), cancel, save);
  sh.append(ft);
  sync();
  return sh;
}
function rsTypePick(card, kd, slot, box) {
  const a = kd.draft[slot], cur = a ? a.type : "none";
  box.append(el("div", "r-lab r-sp", RS_SLOT[slot] + " does"));
  const seg = el("div", "r-seg");
  seg.setAttribute("role", "group"); seg.setAttribute("aria-label", RS_SLOT[slot] + " action type");
  for (const [t, w] of RS_TYPES) {
    const p = el("button", null, w);
    p.dataset.f = `ty-${slot}-${t}`; p.setAttribute("aria-pressed", String(cur === t));
    p.onclick = () => rsSetType(card, kd, slot, t);
    seg.append(p);
  }
  box.append(seg);
  if (a && !RS_TYPES.some(([t]) => t === a.type)) {
    const w = rsWords(a, card._rs.data.config, card._hass) || {w: a.type};
    box.append(el("p", "r-note", `Set in the integration: ${w.w}. Kept as it is unless you pick a type here.`));
  }
}
function rsSetType(card, kd, slot, t) {
  const a = kd.draft[slot];
  if ((a ? a.type : "none") === t) return;
  if (a) kd.mem[slot + ":" + a.type] = a;
  if (slot === "double" && t === "none") delete kd.draft.double;
  else kd.draft[slot] = kd.mem[slot + ":" + t] || {type: t};
  if (slot === "tap" && t !== "tv_key" && kd.hm === "tv") kd.hm = "nothing";
  kd.msgs = null; card._focusNext = `ty-${slot}-${t}`; card._redraw();
}
function rsHoldPick(card, kd, box) {
  const tv = (kd.draft.tap || {}).type === "tv_key";
  box.append(el("div", "r-lab r-sp", "When held"));
  const seg = el("div", "r-seg");
  seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "When held");
  for (const [m, w] of RS_HOLDM) {
    const p = el("button", null, w);
    p.dataset.f = "hm-" + m; p.setAttribute("aria-pressed", String(kd.hm === m));
    if (m === "tv" && !tv) { p.disabled = true; p.title = "Only for a TV key"; }
    p.onclick = () => {
      if (kd.hm === m) return;
      if (kd.hm === "own" && kd.draft.hold) kd.mem["hold:own"] = kd.draft.hold;
      if (m === "own") { if (kd.hm !== "own") kd.draft.hold = kd.mem["hold:own"] || {type: "none"}; kd.tab = "hold"; }
      else delete kd.draft.hold;
      kd.hm = m; kd.msgs = null; card._focusNext = "hm-" + m; card._redraw();
    };
    seg.append(p);
  }
  box.append(seg);
}
/* The fields of one action (edited in place in the draft; sync() updates the sheet's state without a redraw). */
function rsFields(card, kd, a, box, sync, flags) {
  if (!a) return;
  const hass = card._hass, cfg = card._rs.data.config || {}, sid = f => `f-${kd.tab}-${f}`, states = (hass && hass.states) || {};
  const field = (lab, node, note) => { const w = el("label", "r-f"); w.append(el("span", "r-lab", lab), node); if (note) w.append(note); box.append(w); return w; };
  const input = (f, val, ph, list) => {
    const i = el("input", "r-fld"); i.type = "text"; i.value = val || ""; i.placeholder = ph || ""; i.dataset.f = sid(f);
    i.autocomplete = "off"; i.spellcheck = false; if (list) i.setAttribute("list", list);
    return i;
  };
  const dlist = (lid, vals) => { const d = el("datalist"); d.id = lid; for (const v of vals) { const o = el("option"); o.value = v; d.append(o); } box.append(d); return lid; };
  const set = (k, v) => { if (v) a[k] = v; else delete a[k]; sync(); };
  const pick = (f, opts, val, none) => {
    const s = el("select", "r-fld"); s.dataset.f = sid(f);
    if (!val) s.append(new Option(none, ""));
    for (const [v, w] of opts) s.append(new Option(w, v));
    if (val && !opts.some(([v]) => v === val)) s.append(new Option(val, val));
    s.value = val || "";
    return s;
  };
  switch (a.type) {
    case "tv_key": {
      card._rs.tvKeys();
      const names = (card._rs.tvk && card._rs.tvk.length) ? card._rs.tvk : Object.keys(RS_TVW);
      const s = pick("key", names.map(n => [n, rsTvWord(n) === n ? n : `${rsTvWord(n)} · ${n}`]), a.key, "Choose a TV key");
      s.onchange = () => set("key", s.value);
      field("TV key", s);
      break;
    }
    case "ha": {
      const svc = hass && hass.services ? Object.entries(hass.services).flatMap(([d, m]) => Object.keys(m || {}).map(s => d + "." + s)) : [];
      const act = input("action", a.action, "scene.turn_on", dlist("r-dl-act", [...new Set([...RS_ACTIONS, ...svc])].slice(0, 400)));
      const tg = input("target", rsTargets(a).join(", "), "scene.movie_night", "r-dl-ent");
      const ents = el("datalist"), note = el("p", "r-note");
      ents.id = "r-dl-ent";
      const fill = () => {
        ents.textContent = "";
        const d = String(a.action || "").split(".")[0];
        for (const e of Object.keys(states).filter(e => !d || e.startsWith(d + ".")).sort().slice(0, 300)) { const o = el("option"); o.value = e; ents.append(o); }
      };
      fill();
      act.oninput = () => { set("action", act.value.trim()); fill(); };
      tg.oninput = () => {
        const l = tg.value.split(/[,\s]+/).map(v => v.trim()).filter(Boolean);
        if (l.length) a.target = {...(a.target || {}), entity_id: l}; else delete a.target;
        sync();
      };
      field("HA action", act); field("Target", tg, note); box.append(ents);
      flags.push(() => {
        const bad = rsNoTarget(a, hass);
        tg.classList.toggle("r-badf", bad); note.classList.toggle("r-bad", bad);
        note.textContent = bad ? `Nothing to act on: ${a.action} needs a target.` : "Entity ids, comma separated.";
      });
      break;
    }
    case "choose": {
      const en = input("entity", a.entity, "input_select.light_scenes", dlist("r-dl-sel", Object.keys(states).filter(e => /^(input_)?select\./.test(e)).sort()));
      const ti = input("title", a.title, "Scene"), note = el("p", "r-note");
      en.oninput = () => set("entity", en.value.trim());
      ti.oninput = () => set("title", ti.value.trim());
      field("List (a select entity)", en, note); field("Title on the remote", ti);
      flags.push(() => {
        const bad = !a.entity;
        en.classList.toggle("r-badf", bad); note.classList.toggle("r-bad", bad);
        note.textContent = bad ? "Pick the list to choose from." : "The remote shows its options to pick from.";
      });
      break;
    }
    case "page": {
      const s = pick("page", [...(cfg.pages || []).map(p => [p.id, p.title || p.id]), ["next", "Next page"], ["prev", "Previous page"]], a.page, "Choose a page");
      s.onchange = () => set("page", s.value);
      field("Page", s);
      break;
    }
    case "event": {
      const ev = input("event", a.event, "astrion_remote_key");
      ev.oninput = () => set("event", ev.value.trim());
      field("Event name", ev, el("p", "r-note", "Fired in Home Assistant, for your automations."));
      break;
    }
    case "none": box.append(el("p", "r-note", kd.tab === "double" ? "A double tap is two taps." : "The key does nothing.")); break;
    default: break;
  }
}
