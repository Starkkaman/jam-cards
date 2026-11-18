// jam-whats-on (fixture 63-whats-on): the count, one dot per light (lit in the lamp's colour, hollow off, red dashed +
// slash offline), "x of y lights" + "N offline" in the alert text, the others' glyphs, temperature · humidity under the
// name in a narrow card and beside it (two room columns) in a wide one, nothing past the card at 300px, a dot's tap =
// more-info, "All lights off" = one light.turn_off on every listed light; the room sheet: the lights as jam-light paddles two
// per row, the others as switch rows (a toggle calls homeassistant.turn_off, a state change redraws the row), the room's
// extra card, Esc closes it, at 1280 and on a phone (390x844). Shots: preview/shots/whats-on-{night,day,phone}[-sheet].png.
const path = require("path");
module.exports = async (page, check) => {
  const SHOTS = path.join(__dirname, "..", "shots");
  const m = await page.evaluate(async () => {
    const e = document.querySelector("#view jam-whats-on"), r = e && e.shadowRoot;
    if (!r) return {missing: true};
    const q = s => [...r.querySelectorAll(s)];
    const rooms = q(".rm").map(rm => ({name: rm.querySelector(".rb").textContent, labels: [...rm.querySelectorAll(".rt .label")].map(x => x.textContent),
      alert: [...rm.querySelectorAll(".rt .label.c-alert")].map(x => getComputedStyle(x).color),
      dots: [...rm.querySelectorAll(".d")].map(d => (d.classList.contains("on") ? "on" : d.classList.contains("dead") ? "dead" : "off")),
      icons: rm.querySelectorAll(".ic").length,
      under: (() => { const a = rm.querySelector(".rb"), b = rm.querySelector(".cl"); return b ? b.getBoundingClientRect().top >= a.getBoundingClientRect().bottom - 1 : null; })()}));
    const lit = r.querySelector(".d.on"), dead = r.querySelector(".d.dead");
    const ev = []; const on = x => ev.push(x.detail && x.detail.entityId);
    window.addEventListener("hass-more-info", on);
    r.querySelector(".d").click();
    window.removeEventListener("hass-more-info", on);
    const n0 = window.__calls.length; r.querySelector(".off").click(); await new Promise(res => setTimeout(res, 20));
    const call = window.__calls.slice(n0)[0];
    const alertText = getComputedStyle(document.querySelector("#view jam-whats-on")).getPropertyValue("--jam-alert-text").trim();
    return {n: r.querySelector(".top .n").textContent, label: r.querySelector(".top .label").textContent, w: Math.round(e.getBoundingClientRect().width), rooms,
      litBg: lit && getComputedStyle(lit).backgroundColor, deadBorder: dead && getComputedStyle(dead).borderTopStyle, deadSlash: dead && getComputedStyle(dead, "::before").content,
      more: ev, call, alertText, offText: r.querySelector(".off") && r.querySelector(".off").textContent};
  });
  if (m.missing) { check(false, "whats-on: the fixture card is on the page"); return; }
  check(m.n === "9" && m.label === "things on", `whats-on: "9 things on" (4 lights + 5 others; got "${m.n} ${m.label}")`);
  const by = Object.fromEntries(m.rooms.map(x => [x.name.replace(/ ›$/, ""), x]));
  check(m.rooms.length === 5 && m.rooms.every(x => / ›$/.test(x.name)), `whats-on: 5 rooms, each named with › (${m.rooms.map(x => x.name).join(", ")})`);
  check(by["Living room"].dots.join() === "on,on" && by["Kitchen"].dots.join() === "on,on" && by["Master bedroom"].dots.join() === "dead,off,off,dead" &&
    by["Marissa's room"].dots.join() === "dead,dead,off,off,off" && by["Outside"].dots.join() === "off", "whats-on: one dot per light, lit / hollow / offline as their states");
  check(by["Living room"].labels.join("|") === "2 of 2 lights" && by["Master bedroom"].labels.join("|") === "0 of 4 lights|2 offline" && by["Outside"].labels.join("|") === "0 of 1 light",
    `whats-on: "x of y lights" and "N offline" (${m.rooms.map(x => x.labels.join(" / ")).join("; ")})`);
  check(by["Master bedroom"].alert.length === 1 && by["Marissa's room"].alert.length === 1, "whats-on: the offline count is in the alert text");
  check(by["Living room"].icons === 4 && by["Master bedroom"].icons === 1 && by["Marissa's room"].icons === 0, "whats-on: a glyph per other that is on (the fan that is off is left out)");
  check(!!m.litBg && m.litBg !== "rgba(0, 0, 0, 0)" && m.deadBorder === "dashed" && m.deadSlash === '""', `whats-on: lit dot filled (${m.litBg}), offline dot dashed with a slash`);
  check(m.rooms.filter(x => x.under !== null).every(x => x.under), `whats-on: at ${m.w}px temperature · humidity sit under the room name`);
  check(m.more[0] === "light.wo_living", `whats-on: a dot's tap opens more-info (${m.more.join()})`);
  const ids = m.call && m.call.data && m.call.data.entity_id;
  check(!!m.call && m.call.domain === "light" && m.call.service === "turn_off" && Array.isArray(ids) && ids.length === 14, `whats-on: "${m.offText}" = light.turn_off on all 14 lights (${m.call ? m.call.domain + "." + m.call.service + " " + (ids || []).length : "no call"})`);

  // wide (900px): two room columns, the climate beside the name; narrow (300px): nothing past the card
  const fit = await page.evaluate(async () => {
    const src = document.querySelector("#view jam-whats-on"), out = {};
    for (const w of [900, 300]) {
      const box = document.createElement("div"); box.style.cssText = `width:${w}px;position:absolute;left:0;top:0`;
      const e = document.createElement("jam-whats-on"); e.setConfig(src._config); e.hass = window.__hass; box.append(e); document.body.append(box);
      await new Promise(r => setTimeout(r, 60));
      const r = e.shadowRoot, card = r.querySelector(".wo").getBoundingClientRect(), rms = [...r.querySelectorAll(".rm")].map(x => x.getBoundingClientRect());
      const over = [...r.querySelectorAll(".wo *")].filter(n => n.getClientRects().length).filter(n => { const b = n.getBoundingClientRect(); return b.right > card.right + .5 || b.left < card.left - .5; }).map(n => n.className || n.localName);
      const a = r.querySelector(".rb").getBoundingClientRect(), c = r.querySelector(".cl").getBoundingClientRect();
      out[w] = {cols: new Set(rms.map(x => Math.round(x.left))).size, beside: Math.abs(c.top - a.top) < a.height, over};
      box.remove();
    }
    return out;
  });
  check(fit[900].cols === 2 && fit[900].beside, `whats-on 900px: two room columns, climate beside the name (${fit[900].cols} columns, beside ${fit[900].beside})`);
  check(fit[300].cols === 1 && !fit[300].beside && fit[300].over.length === 0, `whats-on 300px: one column, climate under the name, nothing past the card (${fit[300].over.join(", ") || "ok"})`);

  // the room sheet at 1280 and on a phone; night + day shots
  const url = page.url().replace(/\?.*$/, ""), browser = page.context().browser();
  for (const [tag, q, vp] of [["night", "?mode=dark", {width: 1280, height: 900}], ["day", "?mode=light", {width: 1280, height: 900}], ["phone", "?mode=light", {width: 390, height: 844}]]) {
    const p = await browser.newPage({viewport: vp});
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(url + q); await p.waitForFunction(() => window.__ready);
    await p.evaluate(() => { window.JamCards.motion = false; });
    const card = p.locator("#view jam-whats-on");
    await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(600); // after the view entrance
    await card.screenshot({path: path.join(SHOTS, `whats-on-${tag}.png`)});
    await p.evaluate(async () => {
      const e = document.querySelector("#view jam-whats-on");
      e.shadowRoot.querySelector('.rb[data-room="0"]').click();
      await new Promise(r => setTimeout(r, 120));
      return !!document.querySelector(".jam-sheet-host");
    }) && await p.screenshot({path: path.join(SHOTS, `whats-on-${tag}-sheet.png`)});
    const s = await p.evaluate(async () => {
      const host = document.querySelector(".jam-sheet-host"), r = host && host.shadowRoot;
      if (!r) return {open: false};
      const face = r.querySelector(".sheet > .face").getBoundingClientRect();
      const lights = [...r.querySelectorAll(".wl > jam-light")].map(x => x.getBoundingClientRect());
      const rows = [...r.querySelectorAll(".wrow")];
      const paddles = [...r.querySelectorAll(".wl > jam-light")].filter(x => x.shadowRoot.querySelector("button.c-rk")).length;
      const over = [...r.querySelectorAll(".body *")].filter(n => n.getClientRects().length).filter(n => { const b = n.getBoundingClientRect(); return b.right > face.right + .5 || b.left < face.left - .5; }).map(n => n.className || n.localName);
      const title = r.querySelector("h2") && r.querySelector("h2").textContent;
      const n0 = window.__calls.length;
      rows[0].querySelector(".jsw").click();
      await new Promise(res => setTimeout(res, 20));
      const call = window.__calls.slice(n0)[0];
      return {open: true, title, n: lights.length, sameRow: lights.length === 2 && Math.abs(lights[0].top - lights[1].top) < 1 && lights[1].left > lights[0].right,
        paddles, rows: rows.length, words: rows.map(x => x.querySelector(".label").textContent), extra: !!r.querySelector("jam-choice"), over,
        call: call && `${call.domain}.${call.service} ${call.data.entity_id}`, vw: innerWidth, faceR: Math.round(face.right)};
    });
    check(s.open && s.title === "Living room", `whats-on ${tag}: the room name opens the room's sheet (${s.title})`);
    if (s.open) {
      check(s.n === 2 && s.sameRow && s.paddles === 2, `whats-on ${tag}: the room's lights are jam-light paddles, two per row (${s.n} lights, same row ${s.sameRow}, ${s.paddles} rockers)`);
      check(s.rows === 4 && s.words[0] === "On · plug" && s.extra, `whats-on ${tag}: 4 switch rows (${s.words.join(" / ")}) + the extra card`);
      check(s.call === "homeassistant.turn_off switch.wo_tree", `whats-on ${tag}: a row's switch turns its device off (${s.call})`);
      check(s.over.length === 0 && s.faceR <= s.vw, `whats-on ${tag}: nothing past the sheet (${s.over.slice(0, 4).join(", ") || "ok"})`);
      const after = await p.evaluate(async () => {
        const H = window.__hass, id = "switch.wo_tree";
        H.states = {...H.states, [id]: {...H.states[id], state: "off", last_changed: new Date().toISOString()}};
        const e = document.querySelector("#view jam-whats-on"); e.hass = {...H};
        await new Promise(r => setTimeout(r, 30));
        const r = document.querySelector(".jam-sheet-host").shadowRoot;
        const word = r.querySelector(".wrow .label").textContent, icons = e.shadowRoot.querySelectorAll(".rm .ic").length;
        window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
        await new Promise(res => setTimeout(res, 300));
        return {word, icons, left: document.querySelectorAll(".jam-sheet-host").length};
      });
      check(after.word === "Off · plug" && after.icons === 4, `whats-on ${tag}: a state change redraws the row and the dots (${after.word}, ${after.icons} glyphs)`);
      check(after.left === 0, `whats-on ${tag}: Esc closes the sheet`);
    }
    check(errs.length === 0, `whats-on ${tag}: no page errors (${errs.slice(0, 2).join(" | ")})`);
    await p.close();
  }
};
