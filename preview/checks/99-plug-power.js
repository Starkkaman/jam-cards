// Plug power (1.5.0; fixture preview/fixtures/99-plug-power.js): detection from the entity registry (device_class, the id
// suffixes of unavailable sensors, power: false, a switch without a power sensor), the card faces (jam-tile "On · 420 W",
// "On · no power data", one decimal under 10 W; jam-switch-list rows; jam-humidifier " · 240 W"), the plug pop-up (head,
// hero, 2-minute strip that grows, history 24 h by default, the 1 h / 7 d keys call history_during_period with their window,
// <= 300 points, crosshair, min / avg / max, tiles, ≈ kWh/day), the paddle (switch.turn_off / turn_on on the plug), the
// unavailable plug's copy, the humidifier's watts opening its plug, text floors, 44px targets, no card type added.
// Shots: preview/shots/plug-power/plug-{dark-1000,light-390,offline-dark-1000}.png.
// Contract: module.exports = async (page, check, helpers) => {}; runs on the dark/1280 preview page, files in name order.
const path = require("path"), fs = require("fs");
const wait = ms => new Promise(r => setTimeout(r, ms));
const PW = "sensor.pp_server_pc_3d_printer_current_consumption";
/* In the page: the open sheet's shadow root, and a summary of the plug pop-up. */
const POP = `(() => { const hs = [...document.querySelectorAll(".jam-sheet-host")].pop(); const sr = hs && hs.shadowRoot;
  if (!sr || !sr.querySelector(".pop.c-plg")) return null;
  const q = s => sr.querySelector(s), t = s => (q(s) || {}).textContent || "", pd = q(".acts .c-rk"), ch = q(".c-plch svg"), sk = q(".c-plsk svg");
  return {kick: t(".t .kick"), title: t(".t h2"), hero: t(".c-plv"), heroSt: q(".c-plh").dataset.st, note: q(".c-pln").hidden ? "" : t(".c-pln"), live: !q(".c-pll").hidden,
    pd: pd ? {pressed: pd.getAttribute("aria-pressed"), dis: pd.disabled, label: pd.getAttribute("aria-label"), w: pd.getBoundingClientRect().width, h: pd.getBoundingClientRect().height} : null,
    stats: [...sr.querySelectorAll("[data-stat]")].map(x => x.dataset.stat + "=" + x.querySelector(".c-pltv").textContent),
    range: [...sr.querySelectorAll(".c-plseg .c-k")].filter(k => k.getAttribute("aria-pressed") === "true").map(k => k.textContent).join(),
    n: ch ? Number(ch.dataset.n) : 0, chartText: t(".c-plch"), mm: [...sr.querySelectorAll(".c-plmm [data-mm]")].map(x => x.textContent), avg: q(".c-plavg").hidden ? "" : t(".c-plavg"),
    liveN: sk ? Number(sk.dataset.n) : 0, ax: t(".c-plax"), other: sr.querySelectorAll(".c-pwr").length};
})()`;
module.exports = async (page, check) => {
  // ---------- detection + faces ----------
  const r = await page.evaluate(() => {
    const ts = [...document.querySelectorAll("#view jam-tile")].filter(t => /^switch\.pp_/.test(t._config.entity));
    const face = t => ({word: (t.shadowRoot.querySelector(".c-pn .c-wd") || {}).textContent, watched: t.watched(), open: !!t.shadowRoot.querySelector("button.c-pn"), st: t.dataset.state});
    const out = {tiles: ts.map(face)};
    const A = ts[0], h = window.__hass, id = "sensor.pp_server_pc_3d_printer_current_consumption", o = h.states[id];
    const w = s => { A._sig = null; A.hass = {...h, states: {...h.states, [id]: {...o, state: s}}}; return face(A).word; };
    out.variants = {na: w("unavailable"), small: w("4.37"), big: w("1234.6"), zero: w("0")};
    A._sig = null; A.hass = h;
    const L = document.createElement("jam-switch-list"); L.setConfig(window.__plugPreview.list); L.hass = h;
    out.spec = L._rows().map(x => L._plug(x));
    out.cards = window.customCards.filter(e => /^jam-/.test(e.type)).length;
    out.counts = ["jam-switch-list", "jam-humidifier"].map(n => document.querySelectorAll("#view " + n).length);
    return out;
  });
  const [A, B, Cn] = r.tiles;
  check(r.tiles.length === 3 && A.word === "On · 420 W" && A.watched.includes(PW) && A.open && B.word === "Offline" && B.open && B.st === "offline" &&
    Cn.word === "On · plug" && !Cn.watched.includes(PW) && !Cn.open,
    `plug: tile sub lines (live watts / offline / power: false keeps the kind) + the power sensor watched (${r.tiles.map(x => x.word).join(" | ")})`);
  check(r.variants.na === "On · no power data" && r.variants.small === "On · 4.4 W" && r.variants.big === "On · 1235 W" && r.variants.zero === "On · 0 W",
    `plug: watts rounding (< 10 W one decimal) and the unavailable sensor (${JSON.stringify(r.variants)})`);
  const S = r.spec, want = {sw: "switch.pp_server_pc_3d_printer", power: PW, today: "sensor.pp_server_pc_3d_printer_today_s_consumption",
    month: "sensor.pp_server_pc_3d_printer_this_month_s_consumption", total: "sensor.pp_server_pc_3d_printer_total_consumption",
    voltage: "sensor.pp_server_pc_3d_printer_voltage", current: "sensor.pp_server_pc_3d_printer_current"};
  check(JSON.stringify(S[0]) === JSON.stringify(want), `plug: detection by device_class through the registry (${JSON.stringify(S[0])})`);
  check(S[1] && S[1].power === "sensor.pp_ipad_plug_current_consumption" && S[1].today === "sensor.pp_ipad_plug_today_s_consumption" && S[1].voltage === "sensor.pp_ipad_plug_voltage" &&
    S[1].current === "sensor.pp_ipad_plug_current" && S[2] === null && S[3] === null,
    `plug: unavailable sensors found by their ids; no power sensor / power: false = none (${JSON.stringify(S.slice(1))})`);
  check(r.cards === 30 && r.counts.join() === "4,6", `plug: no card type added (${r.cards} jam customCards), the switch-list / humidifier previews keep their counts (${r.counts})`);

  // ---------- the working plug's pop-up ----------
  const open = await page.evaluate(async () => {
    window.__plugWs.length = 0;
    const t = [...document.querySelectorAll("#view jam-tile")].find(x => x._config.entity === "switch.pp_server_pc_3d_printer");
    t.scrollIntoView({block: "center"});
    t.shadowRoot.querySelector("button.c-pn").click();
    await new Promise(r => setTimeout(r, 400));
    return {ws: window.__plugWs.slice(), now: Date.now(), watched: t.watched()};
  });
  let p = await page.evaluate(POP);
  check(!!p && p.title === "Server/PC/3D Printer" && p.kick === "Plug · Office" && p.hero === "420 W" && p.heroSt === "live" && !p.note && p.live && p.other === 0,
    `plug pop-up: name, "Plug · Office", hero 420 W, no other power button (${p && [p.kick, p.title, p.hero].join(" / ")})`);
  check(!!p && p.stats.join() === "today=6.38 kWh,month=182 kWh,voltage=121 V,current=3.47 A", `plug pop-up: Today / This month / Voltage / Current tiles (${p && p.stats})`);
  const win = m => Math.round((Date.parse(m.end_time) - Date.parse(m.start_time)) / 60e3);
  const pw = open.ws.filter(m => m.entity_ids[0] === PW), en = open.ws.filter(m => m.entity_ids[0] !== PW);
  check(pw.length === 1 && win(pw[0]) === 24 * 60 && pw[0].minimal_response === true && pw[0].no_attributes === true && pw[0].entity_ids.length === 1 &&
    Math.abs(Date.parse(pw[0].end_time) - open.now) < 5000 && p.range === "24 h" && p.n > 1 && p.n <= 300,
    `plug pop-up: 24 h history by default (one call, ${pw[0] && win(pw[0])} min, ${p && p.n} points, ${p && p.range})`);
  check(en.length === 1 && en[0].entity_ids[0] === "sensor.pp_server_pc_3d_printer_today_s_consumption" && win(en[0]) === 7 * 24 * 60 && /^≈ \d+(\.\d)? kWh\/day avg \(7 d\)$/.test(p.avg),
    `plug pop-up: ≈ kWh/day from 7 days of the daily energy (${p && p.avg})`);
  check(p.mm.length === 3 && /^Min\d+(\.\d)? W$/.test(p.mm[0]) && /^Avg\d+ W$/.test(p.mm[1]) && /^Max\d+ W$/.test(p.mm[2]) && p.liveN >= 2 && open.watched.includes("sensor.pp_server_pc_3d_printer_voltage"),
    `plug pop-up: min / avg / max, the strip seeded from the last 2 minutes (${p.mm} · ${p.liveN} points), the pop-up's sensors watched`);
  // the range keys
  const rg = await page.evaluate(async POP => {
    const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot, out = {};
    for (const k of ["1", "168", "24"]) {
      const n0 = window.__plugWs.length;
      sr.querySelector(`[data-key="rng${k}"]`).click();
      await new Promise(r => setTimeout(r, 200));
      out[k] = {ws: window.__plugWs.slice(n0), pop: eval(POP)};
    }
    return out;
  }, POP);
  check(rg["1"].ws.length === 1 && win(rg["1"].ws[0]) === 60 && rg["1"].ws[0].entity_ids.join() === PW && rg["1"].pop.range === "1 h" && rg["1"].pop.n > 1,
    `plug pop-up: 1 h asks the last hour (${rg["1"].ws.map(win)} min, ${rg["1"].pop.n} points)`);
  check(rg["168"].ws.length === 1 && win(rg["168"].ws[0]) === 7 * 24 * 60 && rg["168"].pop.range === "7 d" && rg["168"].pop.n > 100 && rg["168"].pop.n <= 300,
    `plug pop-up: 7 d asks 7 days, drawn in <= 300 points (${rg["168"].ws.map(win)} min, ${rg["168"].pop.n} points)`);
  check(rg["24"].ws.length === 0 && rg["24"].pop.range === "24 h", "plug pop-up: back to 24 h uses the history it has (no call)");
  // hover = value + time; a state update grows the strip and the hero
  const live = await page.evaluate(async () => {
    const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot, ch = sr.querySelector(".c-plch"), b = ch.getBoundingClientRect();
    ch.dispatchEvent(new PointerEvent("pointermove", {clientX: b.left + b.width * .5, clientY: b.top + b.height / 2, bubbles: true, pointerType: "mouse"}));
    const tip = sr.querySelector(".c-pltip"), out = {tip: tip.hidden ? "" : tip.textContent};
    const n0 = Number(sr.querySelector(".c-plsk svg").dataset.n), h = window.__hass, id = "sensor.pp_server_pc_3d_printer_current_consumption";
    window.__hass = {...h, states: {...h.states, [id]: {...h.states[id], state: "433", last_updated: new Date().toISOString()}}};
    for (const t of document.querySelectorAll("jam-tile")) t.hass = window.__hass;
    await new Promise(r => setTimeout(r, 50));
    out.grew = Number(sr.querySelector(".c-plsk svg").dataset.n) - n0; out.hero = sr.querySelector(".c-plv").textContent; out.tipKept = !sr.querySelector(".c-pltip").hidden;
    window.__hass = h; for (const t of document.querySelectorAll("jam-tile")) t.hass = h;
    return out;
  });
  check(/^\d+(\.\d)? W · \d{1,2}:\d\d( [ap]m)?$/.test(live.tip) && live.tipKept, `plug pop-up: hover shows value + time, kept through a state update (${live.tip})`);
  check(live.grew === 1 && live.hero === "433 W", `plug pop-up: a state update grows the 2-minute strip and the hero (${live.grew} / ${live.hero})`);
  // the paddle
  const pd = await page.evaluate(async () => {
    const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot, rk = sr.querySelector(".acts .c-rk"), n0 = window.__calls.length;
    rk.click(); await new Promise(r => setTimeout(r, 30)); const flipped = rk.getAttribute("aria-pressed");
    rk.click(); await new Promise(r => setTimeout(r, 30));
    return {calls: window.__calls.slice(n0).map(c => [c.domain, c.service, c.data && c.data.entity_id]), flipped};
  });
  check(JSON.stringify(pd.calls) === JSON.stringify([["switch", "turn_off", "switch.pp_server_pc_3d_printer"], ["switch", "turn_on", "switch.pp_server_pc_3d_printer"]]) && pd.flipped === "false",
    `plug pop-up: the paddle = switch.turn_off / turn_on on the plug (${JSON.stringify(pd.calls)})`);
  check(p.pd && p.pd.pressed === "true" && !p.pd.dis && p.pd.w >= 44 && p.pd.h >= 44 && /power, On$/.test(p.pd.label), `plug pop-up: the paddle in the head, 44px (${JSON.stringify(p.pd)})`);
  // text floors + targets in the open pop-up
  const floors = await page.evaluate(() => {
    const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot, bad = [];
    const w = document.createTreeWalker(sr.querySelector(".sheet"), NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const e = n.parentElement; if (!n.textContent.trim() || !e.getClientRects().length) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize), floor = e.closest(".c-lab,.c-plax,.c-plgl,.kick") ? 12 : e.closest(".c-pltip") ? 13 : 15;
      if (fs < floor - .01) bad.push(`"${n.textContent.trim()}" ${fs}px < ${floor}`);
    }
    for (const b of sr.querySelectorAll(".sheet button")) { const r = b.getBoundingClientRect(); if (r.width && (r.width < 44 || r.height < 44)) bad.push(`button ${b.className} ${Math.round(r.width)}x${Math.round(r.height)}`); }
    return bad;
  });
  check(!floors.length, `plug pop-up: text >= 15 / 13 / 12 px, buttons >= 44px (${floors.slice(0, 4)})`);
  await page.evaluate(() => { const t = [...document.querySelectorAll("#view jam-tile")].find(x => x._config.entity === "switch.pp_server_pc_3d_printer"); t._cmPop.api.close({silent: true}); });
  await wait(250);

  // ---------- the unavailable plug ----------
  await page.evaluate(async () => {
    const t = [...document.querySelectorAll("#view jam-tile")].find(x => x._config.entity === "switch.pp_serenity");
    t.shadowRoot.querySelector(".c-cm").click(); // the card body opens it too
    await new Promise(r => setTimeout(r, 400));
  });
  p = await page.evaluate(POP);
  check(!!p && p.hero === "No power data" && p.heroSt === "none" && p.note === "The plug isn't reachable from Home Assistant right now." && !p.live && p.kick === "Plug · Bedroom",
    `plug pop-up (unavailable): "No power data" + one line (${p && [p.hero, p.note].join(" / ")})`);
  check(!!p && p.pd && p.pd.dis && p.pd.pressed === null && p.n > 1 && p.stats.every(x => /=—$/.test(x)) && p.stats.length === 4,
    `plug pop-up (unavailable): the paddle disabled, the history up to the drop (${p && p.n} points), tiles "—" (${p && p.stats})`);
  const drop = await page.evaluate(() => {
    const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot, svg = sr.querySelector(".c-plch svg"), dots = svg.querySelectorAll(".c-pldot");
    return {x: Number(dots[0].getAttribute("cx")), w: Number(svg.getAttribute("width"))};
  });
  check(drop.x < drop.w * .9 && drop.x > drop.w * .6, `plug pop-up (unavailable): the line ends where it dropped (5 h ago: x ${drop.x} of ${drop.w})`);
  await page.evaluate(() => { const t = [...document.querySelectorAll("#view jam-tile")].find(x => x._config.entity === "switch.pp_serenity"); t._cmPop.api.close({silent: true}); });
  await wait(250);

  // ---------- jam-switch-list rows + jam-humidifier's watts ----------
  const lh = await page.evaluate(async POP => {
    const box = document.createElement("div"); box.id = "plugtmp"; box.className = "view"; document.body.append(box);
    const mk = c => { const e = document.createElement(c.type.slice(7)); e.setConfig(c); e.hass = window.__hass; box.append(e); return e; };
    const L = mk(window.__plugPreview.list), H = mk(window.__plugPreview.hum);
    await new Promise(r => setTimeout(r, 50));
    const out = {rows: [...L.shadowRoot.querySelectorAll(".r .w")].map(x => x.textContent), asub: H.shadowRoot.querySelector(".c-asub").textContent};
    let more = null; L.addEventListener("hass-more-info", e => { more = e.detail.entityId; });
    L.shadowRoot.querySelectorAll(".r .n")[2].click(); out.more = more;
    L.shadowRoot.querySelectorAll(".r .n")[0].click(); await new Promise(r => setTimeout(r, 300));
    out.listPop = eval(POP); L._cmPop.api.close({silent: true}); await new Promise(r => setTimeout(r, 250));
    const wb = H.shadowRoot.querySelector(".c-plw"); out.wb = wb ? {text: wb.textContent, w: wb.getBoundingClientRect().width} : null;
    let hm = null; H.addEventListener("hass-more-info", e => { hm = e.detail.entityId; });
    if (wb) wb.click(); await new Promise(r => setTimeout(r, 300));
    out.humPop = eval(POP); out.humMore = hm;
    if (H._cmPop) H._cmPop.api.close({silent: true}); await new Promise(r => setTimeout(r, 250));
    box.remove();
    return out;
  }, POP);
  check(lh.rows.join(" | ") === "On · 420 W | Offline | On · plug | On · plug", `plug: switch-list kickers (${lh.rows.join(" | ")})`);
  check(lh.more === "switch.pp_lamp" && lh.listPop && lh.listPop.title === "Server/PC/3D Printer" && lh.listPop.hero === "420 W",
    `plug: a switch-list row with power opens the plug pop-up, one without = more-info (${lh.more} / ${lh.listPop && lh.listPop.title})`);
  check(lh.asub === "Running · Normal · 240 W" && lh.wb && lh.wb.text === "240 W" && lh.humPop && lh.humPop.title === "Dehumidifier" && lh.humPop.kick === "Plug · Bedroom" &&
    lh.humPop.hero === "240 W" && !lh.humMore, `plug: humidifier power_entity " · 240 W", the watts open its plug (${lh.asub} / ${lh.humPop && lh.humPop.title})`);

  // ---------- shots ----------
  const dir = path.join(__dirname, "..", "shots", "plug-power");
  fs.mkdirSync(dir, {recursive: true});
  const base = page.url().replace(/\?.*$/, "");
  for (const [mode, w, h, id, name] of [["dark", 1000, 860, "switch.pp_server_pc_3d_printer", "plug-dark-1000"], ["light", 390, 844, "switch.pp_server_pc_3d_printer", "plug-light-390"],
    ["dark", 1000, 860, "switch.pp_serenity", "plug-offline-dark-1000"]]) {
    const p2 = await page.context().browser().newPage({viewport: {width: w, height: h}});
    await p2.goto(base + `?mode=${mode}`);
    await p2.waitForFunction(() => window.__ready);
    await p2.evaluate(() => document.fonts.ready);
    await p2.evaluate(id => { const t = [...document.querySelectorAll("#view jam-tile")].find(x => x._config.entity === id); t.scrollIntoView({block: "center"}); t.shadowRoot.querySelector("button.c-pn").click(); }, id);
    await p2.waitForTimeout(700);
    await p2.evaluate(() => { const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot, ch = sr.querySelector(".c-plch"), b = ch.getBoundingClientRect();
      ch.dispatchEvent(new PointerEvent("pointermove", {clientX: b.left + b.width * .62, clientY: b.top + 60, bubbles: true, pointerType: "mouse"})); });
    await p2.screenshot({path: path.join(dir, name + ".png")});
    const over = await p2.evaluate(() => { const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot, f = sr.querySelector(".sheet > .face"), b = sr.querySelector(".body");
      return {x: f.scrollWidth > f.clientWidth + 1 || b.scrollWidth > b.clientWidth + 1, r: Math.round(f.getBoundingClientRect().right), vw: innerWidth}; });
    check(!over.x && over.r <= over.vw, `plug pop-up ${name}: nothing overflows (${JSON.stringify(over)})`);
    await p2.close();
  }
};
