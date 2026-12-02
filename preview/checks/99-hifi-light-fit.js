// Hi-Fi light pop-ups fit every phone (2026-12-02): at the CSS viewports of the phones the family uses inside the HA app
// (worst case: 360x720 Galaxy A32, 384x780 S21+, 390x763 iPhone 13, 393x780 iPhone 14 Pro, 411x840 Pixel 9a, 440x880
// iPhone 16 Pro Max), each on a page of its own, every phone light pop-up (group light.gs_sconces, single light.gs_lamp, the
// WLED strip light.wl_strip on its Colour and Animation tabs, with and without preset_entity, colour temperature only
// light.kitchen_lamp, brightness only light.garage, on / off only light.gs_onoff) asserts:
//   - the body does not scroll (scrollHeight <= clientHeight + 1), the face stays on screen, nothing runs off the side
//     (no horizontal overflow: body scrollWidth, every node in the body outside the effect grid / palette list);
//   - the head (the space the pop-up leaves its body at most: viewport - (face max height - face chrome)) <= 120px;
//   - no "Turn off in" (the 15 / 30 / 1 h keys are gone; script.jam_light_off_in still exists in the fixture);
//   - the Brightness track is 36 +- 1px tall with a hit area >= 44px (its ::before), a cap >= 44px wide with a >= 15px
//     number; Temperature / Hue / Saturation tracks are 36 +- 1px too;
//   - every text >= 12px; every button / input / slider >= 44px (sliders: the hit area);
//   - WLED: the Colour | Animation switch (two keys, aria-pressed, 44px), opens on Colour; Colour = Gradient + Single
//     colour, Animation = the effects (search, favourites, grid, Speed / Intensity) and the grid scrolls inside itself.
// At 360x720 also: the tab choice survives a state update (a refill) while open and resets to Colour on the next open.
// JAM_FIT_LOG=1 prints body vs available per pop-up and viewport.
// Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const errs = [], onErr = e => errs.push(e.message);
  const LOG = !!process.env.JAM_FIT_LOG;
  const j = x => JSON.stringify(x);
  const PHONES = [["Galaxy A32", 360, 720], ["S21+", 384, 780], ["iPhone 13", 390, 763], ["iPhone 14 Pro", 393, 780], ["Pixel 9a", 411, 840], ["iPhone 16 Pro Max", 440, 880]];
  const W = "light.wl_strip", PE = {preset_entity: "select.wl_strip_preset"};
  const CASES = [["group", "light.gs_sconces", {}, null], ["single", "light.gs_lamp", {}, null], ["wled colour", W, {}, "colour"], ["wled animation", W, {}, "anim"],
    ["wled+preset colour", W, PE, "colour"], ["wled+preset animation", W, PE, "anim"], ["ct only", "light.kitchen_lamp", {}, null],
    ["brightness only", "light.garage", {}, null], ["on/off", "light.gs_onoff", {}, null]];
  const open = (p, entity, extra) => p.evaluate(async ([entity, extra]) => {
    for (const s of [...document.querySelectorAll(".jam-sheet-host")].reverse()) window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
    await new Promise(r => setTimeout(r, 200));
    let e = window.__lf && window.__lf.card;
    if (!e || e._config.entity !== entity || JSON.stringify(extra) !== window.__lf.extra) {
      if (e) e.remove();
      e = document.createElement("jam-light");
      e.setConfig({type: "custom:jam-light", entity, ...extra}); e.hass = window.__hass;
      e.style.cssText = "position:absolute;left:0;top:0;width:200px;z-index:60";
      document.body.append(e);
      await new Promise(r => setTimeout(r, 250));
    }
    const b = [...e.shadowRoot.querySelectorAll("button")].find(x => /open light controls/.test(x.getAttribute("aria-label") || ""));
    if (!b) return false;
    b.click();
    await new Promise(r => setTimeout(r, 600));
    const hs = [...document.querySelectorAll(".jam-sheet-host")];
    window.__lf = {card: e, extra: JSON.stringify(extra), sr: hs[hs.length - 1].shadowRoot};
    return true;
  }, [entity, extra]);
  const tab = (p, k) => p.evaluate(async k => { const b = window.__lf.sr.querySelector(`[data-key="wl:tab:${k}"]`); if (!b) return false; b.click(); await new Promise(r => setTimeout(r, 250)); return true; }, k);
  const view = p => p.evaluate(() => {
    const sr = window.__lf.sr, q = s => sr.querySelector(s), R = n => n.getBoundingClientRect(), cs = n => getComputedStyle(n);
    const face = q(".sheet > .face"), body = q(".body"), fr = R(face), br = R(body), shown = n => n.getClientRects().length > 0 && cs(n).visibility !== "hidden";
    const maxH = parseFloat(cs(face).maxHeight) || innerHeight, chrome = fr.height - body.clientHeight, avail = Math.min(maxH, innerHeight) - chrome;
    const hit = n => { const b = getComputedStyle(n, "::before"); return Math.max(R(n).height, b.content !== "none" && b.position === "absolute" ? parseFloat(b.height) || 0 : 0); }; // the hit area
    const bri = q('.body [role=slider][aria-label="Brightness"]'), cap = bri && bri.querySelector(".c-cp"), num = cap && cap.querySelector("b");
    const tones = [...sr.querySelectorAll(".body .c-hf.c-tone")].filter(shown).map(n => Math.round(R(n).height * 10) / 10);
    const small = [...face.querySelectorAll("button, input, [role=slider]")].filter(shown).filter(n => !n.closest("[inert]")).map(n => {
      const r = R(n), h = n.getAttribute("role") === "slider" ? hit(n) : r.height;
      return h < 44 - .5 || r.width < 44 - .5 ? (n.getAttribute("aria-label") || n.textContent || n.className).slice(0, 24) + ":" + Math.round(r.width) + "x" + Math.round(h) : null;
    }).filter(Boolean);
    const tiny = [];
    for (const n of face.querySelectorAll("*")) {
      if (!shown(n) || ![...n.childNodes].some(t => t.nodeType === 3 && t.textContent.trim())) continue;
      const fs = parseFloat(cs(n).fontSize); if (fs < 12) tiny.push(n.textContent.trim().slice(0, 16) + ":" + fs);
    }
    const wide = [...body.querySelectorAll("*")].filter(n => shown(n) && !n.closest("[data-scroll]")).filter(n => { const r = R(n); return r.width && (r.right > br.right + 1 || r.left < br.left - 1); })
      .map(n => n.className.toString().slice(0, 20) + ":" + Math.round(R(n).right));
    const labOf = b => { const l = b.querySelector(":scope > .c-lab, :scope > .c-bh > .c-lab"); return l ? l.textContent : b.classList.contains("c-wone") ? "Single colour" : ""; };
    const tabs = [...sr.querySelectorAll(".c-wtabs .c-k")].map(b => [b.textContent, b.getAttribute("aria-pressed"), Math.round(R(b).height)]);
    const grid = q(".c-wfx");
    return {bodyScroll: body.scrollHeight, bodyClient: body.clientHeight, avail: Math.round(avail), head: Math.round(innerHeight - avail),
      onScreen: fr.top >= -1 && fr.bottom <= innerHeight + 1, hScroll: body.scrollWidth - body.clientWidth, pageW: document.scrollingElement.scrollWidth - innerWidth,
      timer: /Turn off in/i.test(face.textContent) || !!q('[data-key="t15"],[data-key="t30"],[data-key="t60"]'),
      bri: bri ? {h: Math.round(R(bri).height * 10) / 10, hit: Math.round(hit(bri)), capW: Math.round(R(cap).width), num: parseFloat(cs(num).fontSize)} : null,
      tones, small, tiny, wide: wide.slice(0, 4), tabs,
      blocks: [...sr.querySelectorAll(".body .c-blk")].filter(b => !b.parentElement.closest(".c-blk")).map(labOf).filter(Boolean).join(","),
      grid: grid ? {h: Math.round(grid.clientHeight), scroll: grid.scrollHeight > grid.clientHeight + 2, ov: cs(grid).overflowY} : null,
      search: !!q(".c-wq"), speed: !!q('[data-key="wl:speed"]')};
  });
  const browser = page.context().browser();
  for (const [phone, w, h] of PHONES) {
    const p = await browser.newPage({viewport: {width: w, height: h}});
    p.on("pageerror", onErr);
    await p.goto(page.url()); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(500);
    for (const [name, entity, extra, tb] of CASES) {
      const at = `light fit ${phone} ${w}x${h} ${name}`;
      if (!(await open(p, entity, extra))) { check(false, `${at}: the pop-up opens`); continue; }
      if (tb === "anim" && !(await tab(p, "anim"))) { check(false, `${at}: the Animation key exists`); continue; }
      const v = await view(p);
      if (LOG) console.log(`${at}: body ${v.bodyScroll} / client ${v.bodyClient} / available ${v.avail}, head ${v.head}${v.grid ? ", grid " + v.grid.h : ""} | ${v.blocks}`);
      check(v.bodyScroll <= v.bodyClient + 1 && v.onScreen && v.head <= 120,
        `${at}: the body does not scroll (${v.bodyScroll} vs ${v.bodyClient}, available ${v.avail}), the face is on screen (${v.onScreen}), head ${v.head} <= 120`);
      check(v.hScroll <= 1 && v.pageW <= 1 && !v.wide.length, `${at}: no horizontal overflow (${j({body: v.hScroll, page: v.pageW, wide: v.wide})})`);
      check(!v.timer, `${at}: no "Turn off in"`);
      if (name !== "on/off") {
        check(!!v.bri && Math.abs(v.bri.h - 36) <= 1 && v.bri.hit >= 44 && v.bri.capW >= 44 && v.bri.num >= 15,
          `${at}: Brightness = a 36px track (hit area >= 44, cap >= 44 wide, number >= 15px) (${j(v.bri)})`);
      } else check(!v.bri, `${at}: an on / off light has no Brightness (${j(v.bri)})`);
      check(v.tones.every(x => Math.abs(x - 36) <= 1), `${at}: Temperature / Hue / Saturation tracks are 36px (${j(v.tones)})`);
      if (name === "single" || name === "group") check(v.tones.length === 3, `${at}: Temperature, Hue and Saturation show (${j(v.tones)})`);
      if (name === "ct only") check(v.tones.length === 1, `${at}: the Temperature slider shows (${j(v.tones)})`);
      check(!v.tiny.length, `${at}: every text >= 12px (${j(v.tiny.slice(0, 6))})`);
      check(!v.small.length, `${at}: every target >= 44px (${j(v.small.slice(0, 6))})`);
      if (tb) {
        const anim = tb === "anim";
        check(v.tabs.length === 2 && v.tabs[0][0] === "Colour" && v.tabs[1][0] === "Animation" && v.tabs.every(x => x[2] >= 44) &&
          v.tabs[0][1] === String(!anim) && v.tabs[1][1] === String(anim),
          `${at}: the Colour | Animation switch, ${anim ? "Animation" : "Colour"} pressed (${j(v.tabs)})`);
        if (anim) check(v.blocks === "Presets,Brightness,Animation" && v.search && v.speed && v.grid && v.grid.scroll && v.grid.ov === "auto" && v.grid.h >= 44,
          `${at}: Animation = Presets, Brightness, then the effects; the grid scrolls inside itself (${j({b: v.blocks, g: v.grid})})`);
        else check(v.blocks === "Presets,Brightness,Gradient,Single colour" && !v.search, `${at}: Colour = Presets, Brightness, Gradient, Single colour (${v.blocks})`);
      }
    }
    if (w === 360) {
      // the tab survives a refill while open, and the next open starts on Colour again
      await open(p, W, {}); await tab(p, "anim");
      await p.evaluate(async () => { const hs = window.__hass, s = hs.states["light.wl_strip"]; window.__lf.card.hass = {...hs, states: {...hs.states, "light.wl_strip": {...s, attributes: {...s.attributes, brightness: 140}}}};
        await new Promise(r => setTimeout(r, 300)); });
      let v = await view(p);
      check(v.tabs.length === 2 && v.tabs[1][1] === "true" && v.blocks === "Presets,Brightness,Animation", `light fit 360x720: Animation stays after a state update (${j({t: v.tabs, b: v.blocks})})`);
      await p.evaluate(() => { window.__lf.card.hass = window.__hass; });
      await open(p, W, {});
      v = await view(p);
      check(v.tabs.length === 2 && v.tabs[0][1] === "true" && /Gradient/.test(v.blocks), `light fit 360x720: the pop-up opens on Colour again (${j({t: v.tabs, b: v.blocks})})`);
    }
    await p.evaluate(() => { for (const s of [...document.querySelectorAll(".jam-sheet-host")].reverse()) window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
      if (window.__lf && window.__lf.card) window.__lf.card.remove(); delete window.__lf; });
    await p.close();
  }
  check(!errs.length, "light fit: no page errors" + (errs.length ? " — " + errs.slice(0, 4).join("; ") : ""));
};
