// 1.9.2: WLED colour picks stay (the user, 2026-12-17: "the expected colors either don't show up or show for a sec then
// disappear and the lights show a weird gradient"). Against preview/fixtures/31-wled.js plus an in-page WLED model: the strip
// takes a JSON send at once, HA's WLED entities follow ~300 ms later (light effect / rgb_color, the preset select goes
// "unknown" = WLED's ps -1, palette, speed, intensity), the segment REST sensor only when this check polls it (the real one
// polls every 10 s; homeassistant.update_entity does not bring it in sooner here). Each block failed on 1.9.1:
//   - one pick = one call: a white in a stop's picker = exactly one rest_command.wled_json, nothing through select / light
//     / number; a hue drag = at most one send per 300 ms + the release, nothing else;
//   - the stops hold until the readback: 7 s after a pick (1.9.1 let go at 6 s) with the sensor still on the old preset, a
//     refill shows the picked colour, no "Animation running" from the stale sensor, and the next pick on another stop sends
//     the picked colour (1.9.1 sent the preset's old one back); a stale reading of an earlier send of the same burst keeps
//     the hold; the sensor reporting the sent colours ends it; another app's change after that shows at once;
//   - the WLED presets stay put: a stop's picker no longer hides the Presets (1.9.1 did, so closing the picker dropped the
//     preset keys exactly where its hue strip had been and a tap meant for the hue picked a preset): at 320x568, 360x720,
//     390x844 and 1280x800 every preset key has the same box with the picker open and closed, none of the closed layout's
//     preset / white / your-colour keys lies under the open picker's hue strip or swatches, and a tap at the hue strip's
//     place after closing the picker calls nothing.
// Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const browser = page.context().browser(), j = x => JSON.stringify(x), errs = [];
  const PRESETS = ["Vibes", "Vibes (warm)", "Movie time", "Rainbow"];
  const newPage = async (w, h) => {
    const p = await browser.newPage({viewport: {width: w, height: h}, hasTouch: true});
    p.on("pageerror", e => errs.push(e.message));
    await p.goto(page.url()); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(300);
    // the WLED model: dev = the strip; HA's entities follow a send after 300 ms; the segment sensor only on __poll()
    await p.evaluate(PRESETS => {
      const base = window.__hass, FXN = {0: "Solid", 65: "Palette", 115: "Blends"}, PAL = base.states["select.wl_strip_color_palette"].attributes.options;
      const PS = {1: {name: PRESETS[0], seg: {col: [[140, 60, 255], [255, 60, 140], [0, 0, 255]], pal: 4, fx: 115, sx: 54, ix: 10}},
        4: {name: PRESETS[1], seg: {col: [[255, 120, 40], [200, 40, 90], [255, 0, 0]], pal: 4, fx: 115, sx: 54, ix: 10}}};
      const dev = window.__dev = {ps: 4, seg: JSON.parse(JSON.stringify(PS[4].seg))};
      let states = {...base.states};
      const set = (id, state, attrs) => { const o = states[id]; states = {...states, [id]: {...o, state: String(state), attributes: {...o.attributes, ...(attrs || {})}}}; };
      const push = () => { const h = Object.assign(Object.create(Object.getPrototypeOf(base)), base, {states}); if (window.__c) window.__c.hass = h; window.__h = h; };
      const ha = () => {
        const s = dev.seg;
        set("light.wl_strip", "on", {rgb_color: s.col[0].slice(0, 3), effect: FXN[s.fx] || "Blends"});
        set("select.wl_strip_preset", dev.ps > 0 ? PS[dev.ps].name : "unknown", {options: PRESETS});
        set("select.wl_strip_color_palette", PAL[s.pal] || "Default"); set("number.wl_strip_speed", s.sx); set("number.wl_strip_intensity", s.ix);
      };
      const sensor = seg => { const s = seg || dev.seg; set("sensor.wl_strip_segment", s.fx, {col: s.col.map(c => [...c.slice(0, 3), 0]), pal: s.pal, fx: s.fx, sx: s.sx, ix: s.ix, frz: false}); };
      window.__poll = seg => { sensor(seg); push(); };
      window.__nudge = () => { set("number.wl_strip_speed", Number(states["number.wl_strip_speed"].state) + 1); push(); }; // any watched update: a refill
      window.__log = [];
      const orig = base.callService;
      base.callService = function (domain, service, data) {
        const r = orig.apply(this, arguments);
        window.__log.push({t: Math.round(performance.now()), call: domain + "." + service, data: JSON.parse(JSON.stringify(data || {}))});
        if (domain === "rest_command") { const g = JSON.parse(data.payload).seg[0]; for (const k of ["col", "pal", "fx", "sx", "ix"]) if (g[k] != null) dev.seg[k] = g[k]; dev.ps = -1; setTimeout(() => { ha(); push(); }, 300); }
        if (domain === "select" && data.entity_id === "select.wl_strip_preset") { const n = Object.keys(PS).find(k => PS[k].name === data.option); if (n) { dev.ps = Number(n); dev.seg = JSON.parse(JSON.stringify(PS[n].seg)); } setTimeout(() => { ha(); push(); }, 300); }
        return r;
      };
      ha(); sensor(); push();
    }, PRESETS);
    return p;
  };
  const mount = p => p.evaluate(async () => {
    try { localStorage.removeItem("jam-wled-stops"); } catch (e) { /* none */ }
    const e = document.createElement("jam-light"); e.setConfig({type: "custom:jam-light", entity: "light.wl_strip"}); e.hass = window.__h;
    e.style.cssText = "position:absolute;left:0;top:0;width:300px;z-index:60"; document.body.append(e); window.__c = e;
    await new Promise(r => setTimeout(r, 300));
    [...e.shadowRoot.querySelectorAll("button")].find(x => /open light controls/.test(x.getAttribute("aria-label") || "")).click();
    await new Promise(r => setTimeout(r, 600));
    const hs = [...document.querySelectorAll(".jam-sheet-host")]; window.__sr = hs[hs.length - 1].shadowRoot;
    window.__log.length = 0;
    return !!window.__sr.querySelector(".c-wst");
  });
  const box = (p, k) => p.evaluate(k => { const b = window.__sr.querySelector(`[data-key="${k}"]`); if (!b) return null; const r = b.getBoundingClientRect(); return r.width ? [r.x, r.y, r.width, r.height].map(Math.round) : null; }, k);
  const boxes = (p, sel) => p.evaluate(sel => [...window.__sr.querySelectorAll(sel)].map(b => { const r = b.getBoundingClientRect(); return r.width ? [b.dataset.key, ...[r.x, r.y, r.width, r.height].map(Math.round)] : null; }).filter(Boolean), sel);
  const tap = async (p, k) => { const b = await box(p, k); if (!b) return false; await p.touchscreen.tap(b[0] + b[2] / 2, b[1] + b[3] / 2); await p.waitForTimeout(250); return true; };
  const log = p => p.evaluate(() => window.__log.splice(0));
  const swatches = p => p.evaluate(() => [...window.__sr.querySelectorAll(".c-wst .c-wsc")].map(x => x.style.getPropertyValue("--c")));
  const runNote = p => p.evaluate(() => (window.__sr.querySelector(".c-wrun") || {}).textContent || "");
  const sends = L => L.filter(x => x.call === "rest_command.wled_json").map(x => JSON.parse(x.data.payload).seg[0]);
  const other = L => L.filter(x => !["rest_command.wled_json", "homeassistant.update_entity"].includes(x.call)).map(x => x.call + " " + (x.data.option || x.data.effect || ""));
  const WHITE = "rgb(239,235,225)", PRESET2 = "rgb(200,40,90)";

  // ---------- one pick = one call ----------
  {
    const p = await newPage(390, 844);
    check(await mount(p), "1.9.2 wled one pick: the WLED pop-up opens on the preset Vibes (warm)");
    await tap(p, "wl:stop1"); await tap(p, "wl:w4000"); await p.waitForTimeout(1200);
    let L = await log(p);
    check(sends(L).length === 1 && !other(L).length && j(sends(L)[0].col[1]) === j([239, 235, 225]),
      `1.9.2 wled one pick: a white = exactly one wled_json send, no select / light / number call (${j({sends: sends(L).map(x => x.col), other: other(L)})})`);
    const hue = await box(p, "wl:hue"), y = hue[1] + hue[3] / 2;
    await p.mouse.move(hue[0] + 10, y); await p.mouse.down();
    for (let i = 1; i <= 15; i++) { await p.mouse.move(hue[0] + 10 + i * (hue[2] - 20) / 15, y); await p.waitForTimeout(100); }
    await p.mouse.up(); await p.waitForTimeout(1200);
    L = await log(p);
    const s = L.filter(x => x.call === "rest_command.wled_json"), gaps = s.slice(1).map((x, i) => x.t - s[i].t); // the last gap: the release, sent at once
    check(s.length >= 2 && s.length <= 8 && gaps.slice(0, -1).every(g => g >= 240) && !other(L).length,
      `1.9.2 wled one pick: a 1.5 s hue drag = at most one send per 300 ms + the release, nothing else (${j({n: s.length, gaps, other: other(L)})})`);
    await p.close();
  }

  // ---------- the stops hold until the readback ----------
  {
    const p = await newPage(390, 844);
    await mount(p);
    await tap(p, "wl:stop1"); await tap(p, "wl:w4000");
    await p.waitForTimeout(7000); // past 1.9.1's 6 s; the sensor still reports the preset
    await p.evaluate(() => window.__nudge()); await p.waitForTimeout(200);
    const at7 = await swatches(p), note7 = await runNote(p);
    check(at7[1] === WHITE && !!note7, `1.9.2 wled hold: 7 s after a pick with the sensor still on the preset, a refill shows the picked colour, the preset still running (${j({at7, note7})})`);
    await log(p); // the first pick's send
    await tap(p, "wl:stop2"); await tap(p, "wl:w2200"); await p.waitForTimeout(800);
    let L = await log(p);
    const s2 = sends(L);
    check(s2.length === 1 && j(s2[0].col[1]) === j([239, 235, 225]) && !other(L).length,
      `1.9.2 wled hold: the next pick on another stop sends the picked colour, not the preset's old one (${j({cols: s2.map(x => x.col), other: other(L)})})`);
    // a stale reading of the burst's first send keeps the hold on the last one
    await p.evaluate(() => { const d = window.__dev.seg; window.__poll({...d, col: [d.col[0], [239, 235, 225], [255, 0, 0]]}); }); await p.waitForTimeout(200);
    const mid = await swatches(p);
    check(mid[2] !== "rgb(255,0,0)" && mid[1] === WHITE, `1.9.2 wled hold: a reading of an earlier send of the same burst keeps the last one (${j(mid)})`);
    await p.evaluate(() => window.__poll()); await p.waitForTimeout(200);
    const agreed = await p.evaluate(() => ({held: !!window.__c._wlHeld, sw: [...window.__sr.querySelectorAll(".c-wst .c-wsc")].map(x => x.style.getPropertyValue("--c"))}));
    check(!agreed.held && agreed.sw[1] === WHITE, `1.9.2 wled hold: the sensor reporting the sent colours ends the hold, the stops stay (${j(agreed)})`);
    await p.evaluate(() => window.__poll({col: [[10, 20, 30], [40, 50, 60], [70, 80, 90]], pal: 4, fx: 65, sx: 0, ix: 112})); await p.waitForTimeout(200);
    const app = await swatches(p);
    check(app[1] === "rgb(40,50,60)", `1.9.2 wled hold: another app's change after that shows at once (${j(app)})`);
    // another app changes the strip while a send is still unconfirmed: that change wins
    await tap(p, "wl:w4000"); await p.waitForTimeout(500);
    await p.evaluate(() => window.__poll({col: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], pal: 6, fx: 115, sx: 54, ix: 10})); await p.waitForTimeout(200);
    const other2 = await swatches(p);
    check(other2[1] === "rgb(4,5,6)", `1.9.2 wled hold: a change by another app after the send ends the hold (${j(other2)})`);
    await log(p);
    await p.close();
  }

  // ---------- the WLED presets stay put ----------
  for (const [w, h] of [[320, 568], [360, 720], [390, 844], [1280, 800]]) {
    const at = `1.9.2 wled presets ${w}x${h}`;
    const p = await newPage(w, h);
    await mount(p);
    const SERVICE = '[data-key^="p:"], .c-prs [data-key^="w"], .c-prs [data-key^="y"], [data-key="save"]';
    const closed = await boxes(p, SERVICE), pClosed = closed.filter(x => x[0].startsWith("p:"));
    await tap(p, "wl:stop1");
    const pOpen = (await boxes(p, '[data-key^="p:"]')), pick = await boxes(p, '.c-wpk [data-key]');
    const hit = (a, b) => a[1] < b[1] + b[3] && b[1] < a[1] + a[3] && a[2] < b[2] + b[4] && b[2] < a[2] + a[4];
    const under = closed.filter(k => pick.some(q => hit(k, q))).map(k => k[0]);
    check(pClosed.length === PRESETS.length && j(pOpen) === j(pClosed), `${at}: every WLED preset key has the same box with the picker open (${j({closed: pClosed.map(x => x.slice(0, 3)), open: pOpen.map(x => x.slice(0, 3))})})`);
    check(pick.length >= 3 && !under.length, `${at}: no preset / white / your-colour key of the closed layout lies under the open picker (${j(under)})`);
    const hue = await box(p, "wl:hue"), x = hue[0] + hue[2] * .3, y = hue[1] + hue[3] / 2;
    await p.touchscreen.tap(x, y); await p.waitForTimeout(400);
    await tap(p, "wl:stop1"); // closes the picker
    await p.touchscreen.tap(x, y); await p.waitForTimeout(400);
    await p.touchscreen.tap(hue[0] + hue[2] * .7, y); await p.waitForTimeout(400);
    const L = await log(p);
    check(!other(L).length && sends(L).length >= 1, `${at}: after the picker closes, taps where its hue strip was pick no preset, white or colour (${j({sends: sends(L).length, other: other(L)})})`);
    await p.close();
  }
  check(!errs.length, `1.9.2 wled: no page errors (${j(errs.slice(0, 3))})`);
};
