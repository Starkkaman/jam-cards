// jam-panel sort: newest + jam-choice unknown state / adaptive columns (fixture preview/fixtures/84-recent.js).
// Panel: timestamp rows newest first in the short form ("18 min ago", "17 h ago", "Oct 26"), a scene never run = "Never" (dim,
// not red) last, a row tap runs its tap_action (scene.turn_on). Choice: a state that is not an option / unknown lights
// nothing and keeps a quiet edge (options usable); columns: 4 fits 4 per row when wide and fewer when narrow, never wider
// than its slot. Shots: preview/shots/recent/.
// Contract: module.exports = async (page, check, helpers) => {}; runs on the dark/1280 preview page, files in name order.
const path = require("path"), fs = require("fs");
module.exports = async (page, check) => {
  const p = await page.evaluate(() => {
    const c = [...document.querySelectorAll("#view jam-panel")].find(e => e._config.sort === "newest");
    return [...c.shadowRoot.querySelectorAll(".row")].map(r => ({id: r.dataset.entity, v: r.querySelector(".v").textContent, bad: r.classList.contains("bad"),
      dim: r.querySelector(".v").classList.contains("c-dim"), col: getComputedStyle(r.querySelector(".v")).color}));
  });
  const order = p.map(r => r.id.slice(6)).join(",");
  check(order === "rc_reading,rc_evening,movie_time,vibes,normal,spring_vibes,rc_party", `panel sort newest: newest first, never run last (${order})`);
  const v = p.map(r => r.v);
  check(/^\d+ min ago$/.test(v[0]) && v[1] === "17 h ago" && /^[A-Z][a-z]{2} \d{1,2}$/.test(v[2]) && v[6] === "Never",
    `panel sort newest: short dates (${v.join(" | ")})`);
  check(p[6].dim && !p.some(r => r.bad), `panel sort newest: Never is dim, no row red (${p[6].col})`);
  const tap = await page.evaluate(async () => {
    const c = [...document.querySelectorAll("#view jam-panel")].find(e => e._config.sort === "newest"), n0 = window.__calls.length;
    let more = null; const on = e => { more = e.detail; }; c.addEventListener("hass-more-info", on);
    c.shadowRoot.querySelectorAll(".row")[1].click();
    c.removeEventListener("hass-more-info", on);
    await new Promise(r => setTimeout(r, 30));
    return {calls: window.__calls.slice(n0), more};
  });
  const t0 = tap.calls[0] || {};
  check(tap.calls.length === 1 && t0.domain === "scene" && t0.service === "turn_on" && t0.target && t0.target.entity_id === "scene.rc_evening" && !tap.more,
    `panel: row tap_action runs the scene (${JSON.stringify(tap.calls)})`);

  const ch = await page.evaluate(async () => {
    const red = (() => { const i = document.createElement("i"); i.style.color = "var(--jam-red)"; document.body.append(i); const x = getComputedStyle(i).color; i.remove(); return x; })();
    const rd = e => { const f = e.shadowRoot.querySelector(".wrap"), o = [...e.shadowRoot.querySelectorAll(".opt")];
      return {lit: o.filter(b => b.classList.contains("on") || b.getAttribute("aria-pressed") === "true").length, alert: f.classList.contains("s-alert"),
        edge: getComputedStyle(f).borderLeftColor, red, disabled: o.filter(b => b.disabled).length, n: o.length}; };
    const cards = [...document.querySelectorAll("#view jam-choice")].filter(e => /rc_/.test(e._config.entity)).map(rd);
    const cols = {};
    for (const w of [900, 330, 200]) {
      const wrap = document.createElement("div"); wrap.style.cssText = `width:${w}px;position:absolute;left:0;top:0`;
      const e = document.createElement("jam-choice"); e.setConfig({type: "custom:jam-choice", entity: "input_select.rc_tv_mode", columns: 4}); e.hass = window.__hass;
      wrap.append(e); document.body.append(wrap); await new Promise(r => setTimeout(r, 80));
      const os = [...e.shadowRoot.querySelectorAll(".opt")].map(b => b.getBoundingClientRect()), L = wrap.getBoundingClientRect();
      cols[w] = {cols: new Set(os.map(b => Math.round(b.left))).size, right: Math.round(Math.max(...os.map(b => b.right)) - L.left), minW: Math.round(Math.min(...os.map(b => b.width)))};
      wrap.remove();
    }
    return {cards, cols};
  });
  const [x, y] = ch.cards;
  check(x && y && !x.lit && !y.lit && !x.alert && !y.alert && x.edge !== x.red && y.edge !== y.red && !x.disabled && !y.disabled && x.n === 5 && y.n === 4,
    `choice: a state not in the options / unknown lights nothing, no red edge, options usable (${JSON.stringify(ch.cards)})`);
  check(ch.cols[900].cols === 4 && ch.cols[330].cols < 4 && ch.cols[330].cols >= 2 && ch.cols[200].cols >= 1 && Object.entries(ch.cols).every(([w, c]) => c.right <= +w) && ch.cols[330].minW >= 80,
    `choice columns: 4 when wide, fewer on a phone, inside the slot (${JSON.stringify(ch.cols)})`);

  const dir = path.join(__dirname, "..", "shots", "recent");
  fs.mkdirSync(dir, {recursive: true});
  const cfgs = await page.evaluate(() => [...document.querySelectorAll("#view jam-panel, #view jam-choice")].filter(e => e._config.sort === "newest" || /rc_/.test(e._config.entity || "")).map(e => e._config));
  const base = page.url().replace(/\?.*$/, "");
  for (const [mode, w] of [["dark", 1280], ["light", 1280], ["light", 412], ["dark", 412]]) {
    const q = await page.context().browser().newPage({viewport: {width: w, height: 900}});
    await q.goto(base + `?mode=${mode}&view=none`);
    await q.waitForFunction(() => window.__ready);
    await q.evaluate(cfgs => {
      const v = document.getElementById("view");
      for (const c of cfgs) { const e = document.createElement(c.type.slice(7)); e.setConfig(c); e.hass = window.__hass; v.append(e); }
    }, cfgs);
    await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(400);
    await q.screenshot({path: path.join(dir, `recent-${mode}-${w}.png`), fullPage: true});
    await q.close();
  }
};
