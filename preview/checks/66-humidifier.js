// jam-humidifier (fixture preview/fixtures/66-humidifier.js): words and readouts of the six cards, the service calls (power,
// − / + with the 250 ms burst and clamping at min / max, the drag on the value, arrow keys, mode keys, Continuous on / off,
// − / + and a mode key while continuous = switch.turn_off then the call, fan keys from percentage_step), no redraw under a
// drag, the tank band (red, the red edge) and the fault band, off = quiet but live, offline = all disabled, text floors
// (15 / 13 / 12 px), 44 px targets, no overflow at 390 / wide / size: kiosk. Shots: preview/shots/humidifier/ (the first row:
// the purifier, jam-fan, next to the dehumidifier at the same width, the look they share).
// Contract: module.exports = async (page, check, helpers) => {}; runs on the dark/1280 preview page, files in name order.
const path = require("path"), fs = require("fs");
const wait = ms => new Promise(r => setTimeout(r, ms));
module.exports = async (page, check) => {
  const r = await page.evaluate(() => [...document.querySelectorAll("#view jam-humidifier")].map(c => {
    const R = c.shadowRoot, q = s => R.querySelector(s), t = s => (q(s) || {}).textContent || "";
    const face = q(".c-hum"), cs = getComputedStyle(face);
    const tank = q("[data-band=tank]"), flt = q("[data-band=fault]");
    return {st: c.dataset.state, name: t(".c-aname"), word: t(".c-asub"), room: q(".c-ro .c-seg7").getAttribute("aria-label"), mid: t(".c-hv"),
      cont: !!q(".c-htc.c-cont"), keys: [...R.querySelectorAll(".c-akeys .c-k")].map(k => k.textContent + (k.getAttribute("aria-pressed") === "true" ? "*" : "") + (k.disabled ? "!" : "")),
      sw: (q(".jsw") || {}).getAttribute ? q(".jsw").getAttribute("aria-checked") + (q(".jsw").dataset.un ? " un" : "") : "",
      tank: tank ? {text: tank.textContent, h: tank.getBoundingClientRect().height, bg: getComputedStyle(tank).backgroundColor, svg: !!tank.querySelector("svg"), fs: parseFloat(getComputedStyle(tank).fontSize)} : null,
      flt: flt ? {text: flt.textContent, bg: getComputedStyle(flt).backgroundColor, fs: parseFloat(getComputedStyle(flt).fontSize)} : null,
      border: cs.borderTopColor, unavail: face.dataset.st === "offline",
      disabled: [...R.querySelectorAll("button")].filter(b => b.disabled).length, buttons: R.querySelectorAll("button").length};
  }));
  const reddish = c => { const m = String(c).match(/\d+/g) || []; return +m[0] > 200 && +m[1] < 120 && +m[2] < 110; };
  check(r.length === 6, `humidifier: six cards on the preview (${r.length})`);
  const [A, B, C, D, E, F] = r;
  check(A.name === "Bedroom dehumidifier" && A.word === "Running · Dehumidify" && A.room === "Room 67 %" && A.mid === "Target 50%" && !A.cont && A.sw === "true",
    `humidifier: running card reads room 67 %, target 50 %, On · Dehumidify (${A.word} / ${A.room} / ${A.mid})`);
  check(A.keys.join(",") === "Dehumidify*,Comfort,Continuous,Low*,Mid,High", `humidifier: mode names + fan Low active (${A.keys})`);
  check(B.word === "Running · Continuous" && B.mid === "Continuous" && B.cont && B.keys.join(",") === "Dehumidify,Comfort,Continuous*,Low,Mid*,High",
    `humidifier: continuous (target 15 < min) = Continuous readout, dimmed control, only Continuous active (${B.mid} / ${B.keys})`);
  check(C.keys.join(",") === "Normal,Comfort*,Continuous,Low,Mid,High*" && C.word === "Running · Comfort", `humidifier: comfort, default title-case names, fan High (${C.keys})`);
  check(!!D.tank && D.tank.text === "Tank full — empty it" && D.tank.h >= 44 && D.tank.svg && reddish(D.tank.bg) && D.border === D.tank.bg && !reddish(A.border),
    `humidifier: tank full = red band with a glyph + red edge (${JSON.stringify(D.tank)} border ${D.border})`);
  check(r.filter(x => x.tank).length === 1, "humidifier: tank band only while the tank sensor is on");
  check(!!E.flt && E.flt.text === "Fault E3 — check the unit's manual" && E.flt.fs >= 13 && !reddish(E.flt.bg), `humidifier: problem = smaller ochre band "Fault E3 — check the unit's manual" (${JSON.stringify(E.flt)})`);
  check(E.st === "off" && E.word === "Off" && E.room === "Room 61 %" && E.disabled === 0 && E.sw === "false" && E.keys[0] === "Dehumidify*",
    `humidifier: off = quiet but live, room humidity still shown (${E.room}, ${E.disabled} disabled)`);
  check(F.st === "offline" && F.word === "Offline" && F.unavail && F.disabled === F.buttons && /un$/.test(F.sw) && F.room === "Room humidity unknown",
    `humidifier: offline = dashed face, Offline, every control disabled (${F.disabled}/${F.buttons})`);

  // ---------- service calls ----------
  const calls = await page.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms));
    const [A, B, C] = document.querySelectorAll("#view jam-humidifier"), out = {};
    const k = (c, key) => c.shadowRoot.querySelector(`[data-key="${key}"]`);
    const take = async (fn, ms = 320) => { const n0 = window.__calls.length; await fn(); await W(ms); return window.__calls.slice(n0).map(x => [x.domain, x.service, x.data]); };
    const reset = c => { c._held = null; c._pv = null; c._sig = null; c.hass = window.__hass; };
    out.power = await take(() => A.shadowRoot.querySelector(".jsw").click(), 30); reset(A);
    out.plus = await take(() => k(A, "plus").click()); reset(A);
    out.burst = await take(() => { k(A, "minus").click(); k(A, "minus").click(); }); reset(A);
    const big = await take(() => { for (let i = 0; i < 20; i++) k(A, "plus").click(); }); out.max = big; reset(A);
    out.min = await take(() => { for (let i = 0; i < 20; i++) k(A, "minus").click(); }); reset(A);
    // clamping: already at max / min = no call
    const st = window.__hass.states, id = "humidifier.master_bedroom_dehumidifier", orig = st[id];
    const withT = t => { const h = {...window.__hass, states: {...st, [id]: {...orig, attributes: {...orig.attributes, humidity: t}}}}; A._held = null; A._sig = null; A.hass = h; };
    withT(85); out.atMax = await take(() => k(A, "plus").click()); out.atMaxShown = A.shadowRoot.querySelector(".c-hv").textContent;
    withT(35); out.atMin = await take(() => k(A, "minus").click());
    reset(A);
    const tv = A.shadowRoot.querySelector(".c-htv");
    out.arrow = await take(() => { tv.focus(); tv.dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowUp", bubbles: true})); tv.dispatchEvent(new KeyboardEvent("keydown", {key: "PageUp", bubbles: true})); }); reset(A);
    out.end = await take(() => tv.dispatchEvent(new KeyboardEvent("keydown", {key: "Home", bubbles: true}))); reset(A);
    out.comfort = await take(() => k(A, "mode-comfort").click(), 30);
    out.contOn = await take(() => k(A, "continuous").click(), 30);
    out.fanMid = await take(() => k(A, "fan-66").click(), 30);
    out.fanHigh = await take(() => k(C, "fan-100").click(), 30);
    out.contOff = await take(() => k(B, "continuous").click(), 30);
    out.contPlus = await take(() => k(B, "plus").click()); reset(B);
    out.contMinus = await take(() => k(B, "minus").click()); reset(B);
    out.contMode = await take(() => k(B, "mode-normal").click(), 60); reset(B);
    for (const c of [A, B, C]) reset(c);
    return out;
  });
  const J = x => JSON.stringify(x);
  const one = (got, dom, svc, data) => got.length === 1 && got[0][0] === dom && got[0][1] === svc && Object.entries(data).every(([k, v]) => got[0][2][k] === v);
  check(one(calls.power, "humidifier", "turn_off", {entity_id: "humidifier.master_bedroom_dehumidifier"}), `humidifier: power switch = humidifier.turn_off (${J(calls.power)})`);
  check(one(calls.plus, "humidifier", "set_humidity", {humidity: 55}), `humidifier: + = set_humidity 55 after the burst (${J(calls.plus)})`);
  check(one(calls.burst, "humidifier", "set_humidity", {humidity: 40}), `humidifier: − − in one burst = one call, 40 (${J(calls.burst)})`);
  check(one(calls.max, "humidifier", "set_humidity", {humidity: 85}) && one(calls.min, "humidifier", "set_humidity", {humidity: 35}),
    `humidifier: + / − clamp at max 85 / min 35 (${J(calls.max)} ${J(calls.min)})`);
  check(!calls.atMax.length && !calls.atMin.length && calls.atMaxShown === "Target 85%", `humidifier: + at max / − at min send nothing (${J(calls.atMax)} ${J(calls.atMin)})`);
  check(one(calls.arrow, "humidifier", "set_humidity", {humidity: 65}) && one(calls.end, "humidifier", "set_humidity", {humidity: 35}),
    `humidifier: slider keys ArrowUp + PageUp = 65 in one call, Home = min (${J(calls.arrow)} ${J(calls.end)})`);
  check(one(calls.comfort, "humidifier", "set_mode", {mode: "comfort"}), `humidifier: mode key = set_mode (${J(calls.comfort)})`);
  check(one(calls.contOn, "switch", "turn_on", {entity_id: "switch.master_bedroom_dehumidifier_continuous"}) &&
    one(calls.contOff, "switch", "turn_off", {entity_id: "switch.hu_cont_continuous"}), `humidifier: Continuous key = switch on / off (${J(calls.contOn)} ${J(calls.contOff)})`);
  check(one(calls.fanMid, "fan", "set_percentage", {entity_id: "fan.master_bedroom_dehumidifier", percentage: 66}) && one(calls.fanHigh, "fan", "set_percentage", {percentage: 100}),
    `humidifier: fan keys = fan.set_percentage 66 / 100 from percentage_step 33.3 (${J(calls.fanMid)} ${J(calls.fanHigh)})`);
  const seq = (got, data) => got.length === 2 && got[0][0] === "switch" && got[0][1] === "turn_off" && got[0][2].entity_id === "switch.hu_cont_continuous" &&
    got[1][0] === "humidifier" && Object.entries(data).every(([k, v]) => got[1][2][k] === v);
  check(seq(calls.contPlus, {humidity: 35}) && seq(calls.contMinus, {humidity: 35}),
    `humidifier: + / − while continuous = switch.turn_off, then set_humidity from min (${J(calls.contPlus)} ${J(calls.contMinus)})`);
  check(seq(calls.contMode, {mode: "normal"}), `humidifier: a mode key while continuous = switch.turn_off, then set_mode (${J(calls.contMode)})`);

  // ---------- drag on the value: the finger's value, one call on release, no redraw under the finger ----------
  await page.evaluate(() => document.querySelector("#view jam-humidifier").scrollIntoView({block: "center"}));
  const box = await page.evaluate(() => { const g = document.querySelector("#view jam-humidifier").shadowRoot.querySelector(".c-hgr").getBoundingClientRect(); return {x: g.left, y: g.top, w: g.width}; });
  const n0 = await page.evaluate(() => window.__calls.length);
  await page.mouse.move(box.x + box.w * .5, box.y + 2); await page.mouse.down();
  await page.mouse.move(box.x + box.w * .8, box.y + 2, {steps: 4});
  const mid = await page.evaluate(() => {
    const c = document.querySelector("#view jam-humidifier"), tv = c.shadowRoot.querySelector(".c-htv");
    const st = window.__hass.states, id = "humidifier.master_bedroom_dehumidifier", o = st[id];
    c.hass = {...window.__hass, states: {...st, [id]: {...o, attributes: {...o.attributes, current_humidity: 66}}}}; // a state update mid-drag
    return {shown: tv.querySelector(".c-hv").textContent, same: c.shadowRoot.querySelector(".c-htv") === tv, calls: window.__calls.length};
  });
  await page.mouse.move(box.x + box.w + 40, box.y + 2, {steps: 3}); await page.mouse.up();
  await wait(60);
  const after = await page.evaluate(n0 => {
    const c = document.querySelector("#view jam-humidifier"), got = window.__calls.slice(n0).map(x => [x.domain, x.service, x.data]);
    const r = {got, room: c.shadowRoot.querySelector(".c-ro .c-seg7").getAttribute("aria-label"), shown: c.shadowRoot.querySelector(".c-hv").textContent};
    c._held = null; c._sig = null; c.hass = window.__hass;
    return r;
  }, n0);
  check(mid.same && mid.calls === n0 && mid.shown === "Target 75%", `humidifier: dragging shows the value under the finger (${mid.shown}), no call and no redraw mid-drag`);
  check(one(after.got, "humidifier", "set_humidity", {humidity: 85}) && after.room === "Room 66 %" && after.shown === "Target 85%",
    `humidifier: release = one set_humidity (85 past the end), the late state drawn after, the sent value held (${J(after.got)} ${after.room} ${after.shown})`);

  // ---------- text floors, targets, overflow at 390 / wide / kiosk ----------
  const cfgs = await page.evaluate(() => [...document.querySelectorAll("#view jam-humidifier")].map(e => e._config));
  const base = page.url().replace(/\?.*$/, "");
  const audit = () => {
    const bad = [], cards = [...document.querySelectorAll("#view jam-humidifier")];
    for (const c of cards) {
      const R = c.shadowRoot, face = R.querySelector(".c-hum"), fr = face.getBoundingClientRect(), id = c._config.entity.split(".")[1] + (c._config.size ? "/k" : "");
      const w = document.createTreeWalker(R, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (!n.textContent.trim()) continue;
        const p = n.parentElement, fs = parseFloat(getComputedStyle(p).fontSize);
        const floor = p.closest(".c-k,[data-band=tank],.c-aname,.c-asub") ? 15 : p.closest("[data-band=fault]") ? 13 : 12;
        if (fs < floor - .01) bad.push(`${id} "${n.textContent.trim()}" ${fs}px < ${floor}`);
      }
      for (const b of R.querySelectorAll("button,[role=slider],[role=button]")) {
        const r = b.getBoundingClientRect(), hit = b.classList.contains("hit") || b.classList.contains("jsw");
        if (!hit && (r.width < 44 || r.height < 44)) bad.push(`${id} target ${b.className} ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
      for (const e of face.querySelectorAll("*")) {
        const r = e.getBoundingClientRect();
        if (r.width && (r.left < fr.left - .5 || r.right > fr.right + .5)) bad.push(`${id} ${e.className || e.localName} spills (${Math.round(r.left)}-${Math.round(r.right)} / ${Math.round(fr.left)}-${Math.round(fr.right)})`);
        if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible" && e.localName !== "svg") bad.push(`${id} ${e.className} overflows`);
      }
      if (fr.right > document.documentElement.clientWidth + .5) bad.push(`${id} face past the viewport`);
    }
    return {n: cards.length, bad};
  };
  const dir = path.join(__dirname, "..", "shots", "humidifier");
  fs.mkdirSync(dir, {recursive: true});
  for (const [mode, w, kiosk] of [["dark", 1280], ["light", 1280], ["dark", 390], ["light", 390], ["dark", 1600, true], ["light", 390, true]]) {
    const p = await page.context().browser().newPage({viewport: {width: w, height: 900}});
    await p.goto(base + `?mode=${mode}&view=none`);
    await p.waitForFunction(() => window.__ready);
    await p.evaluate(([cfgs, kiosk, wide]) => {
      const v = document.getElementById("view");
      // a 2-column sections view: one section column on a phone, a full-width (wide) section on a desktop
      // first the purifier (jam-fan, fixture 70-tv, as on the living-room kiosk: presets false) next to the running dehumidifier,
      // same width: side by side on a desktop, stacked on a phone
      const pair = document.createElement("div"); pair.className = "sec " + (wide ? "full" : "wide");
      const fan = document.createElement("jam-fan");
      fan.setConfig({type: "custom:jam-fan", entity: "fan.vital_200s_series", name: "Air purifier", presets: false, ...(kiosk ? {size: "kiosk"} : {})});
      const hu = document.createElement("jam-humidifier"); hu.setConfig(kiosk ? {...cfgs[0], size: "kiosk"} : cfgs[0]);
      for (const e of [fan, hu]) { if (innerWidth >= 1000) e.className = "half"; e.hass = window.__hass; pair.append(e); }
      v.append(pair);
      for (const half of [cfgs.slice(0, 3), cfgs.slice(3)]) {
        const sec = document.createElement("div"); sec.className = "sec " + (wide ? "full" : "wide");
        for (const c of half) { const e = document.createElement("jam-humidifier"); e.setConfig(kiosk ? {...c, size: "kiosk"} : c); e.hass = window.__hass; sec.append(e); }
        v.append(sec);
      }
    }, [cfgs, !!kiosk, w > 1400]);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    const a = await p.evaluate(audit);
    check(a.n === 7 && !a.bad.length, `humidifier ${mode}/${w}${kiosk ? " kiosk" : ""}: text >= 15 / 13 / 12 px, 44 px targets, nothing spills or overflows` + (a.bad.length ? " — " + a.bad.slice(0, 8).join("; ") : ""));
    await p.screenshot({path: path.join(dir, `humidifier-${mode}-${w}${kiosk ? "-kiosk" : ""}.png`), fullPage: true});
    await p.close();
  }
};
