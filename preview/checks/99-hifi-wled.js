// Hi-Fi light pop-up for a WLED strip (1.11.0). Against preview/fixtures/31-wled.js (light.wl_strip on the wled platform with
// its device's palette select, speed / intensity numbers and preset select; light.wl_bare with no siblings):
//   - detection: the wled platform or `wled: true` gives the WLED pop-up; siblings by translation key;
//   - layout: Strip brightness, the strip preview, My looks | Colour | Animation pinned; only the middle scrolls;
//   - My looks: Save this look = the name panel, then a tile in user data + one {psave, n, ib, sb} (never seg values, which
//     WLED would apply); a tap = one call with col, pal, fx, sx, ix, bri; rename; delete = {pdel}; WLED's own presets are tiles;
//   - Colour: My colours (wheel + Blend = one still send, no scroll), Palettes (ticked ones; saved "Mine"), Whites;
//   - Animation: only the ticked ones (`wled_effects`), a tap = light.turn_on effect; Speed = number.set_value; Stop;
//   - a half-typed name survives a state update.
// Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const errs = [], j = x => JSON.stringify(x), W = "light.wl_strip";
  const onErr = e => errs.push(e.message);
  page.on("pageerror", onErr);
  const calls = () => page.evaluate(() => window.__calls.length);
  const callsFrom = n => page.evaluate(n => window.__calls.slice(n).filter(c => c.domain !== "homeassistant").map(c => ({domain: c.domain, service: c.service, data: c.data})), n);
  const act = async (fn, wait = 250) => { const n = await calls(); await fn(); await page.waitForTimeout(wait); return callsFrom(n); };
  const pay = c => { try { return JSON.parse(c.data.payload); } catch (e) { return {}; } };
  const open = (entity, extra = {}) => page.evaluate(async ([entity, extra]) => {
    for (const s of [...document.querySelectorAll(".jam-sheet-host")].reverse()) window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
    await new Promise(r => setTimeout(r, 200));
    if (window.__wl && window.__wl.card) window.__wl.card.remove();
    const e = document.createElement("jam-light");
    e.setConfig({type: "custom:jam-light", entity, ...extra}); e.hass = window.__hass;
    e.style.cssText = "position:absolute;left:0;top:0;width:300px;z-index:60";
    document.body.append(e);
    await new Promise(r => setTimeout(r, 250));
    const b = [...e.shadowRoot.querySelectorAll("button")].find(x => /open light controls/.test(x.getAttribute("aria-label") || ""));
    if (!b) return false;
    b.click();
    await new Promise(r => setTimeout(r, 600));
    const hs = [...document.querySelectorAll(".jam-sheet-host")];
    window.__wl = {card: e, sr: hs[hs.length - 1].shadowRoot};
    return true;
  }, [entity, extra]);
  const tap = async k => { const ok = await page.evaluate(k => { const b = window.__wl.sr.querySelector(`[data-key="${k}"]`); if (!b) return false; b.click(); return true; }, k); await page.waitForTimeout(200); return ok; };
  const type = v => page.evaluate(v => { const q = window.__wl.sr.querySelector('[data-key="wl:name"]'); q.value = v; q.dispatchEvent(new Event("input")); }, v);
  const tiles = () => page.evaluate(() => [...window.__wl.sr.querySelectorAll(".wx-tile .kl")].map(x => x.textContent));
  const has = k => page.evaluate(k => !!window.__wl.sr.querySelector(`[data-key="${k}"]`), k);
  const mid = () => page.evaluate(() => { const sr = window.__wl.sr, m = sr.querySelector(".wx-mid"), b = sr.querySelector(".body");
    const small = [...sr.querySelectorAll(".wx-top button, .wx-mid button, .wx-mid select, .wx-foot button")].filter(n => n.offsetParent)
      .filter(n => { const r = n.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).map(n => n.dataset.key);
    return {mid: m.scrollHeight - m.clientHeight, side: m.scrollWidth - m.clientWidth, body: b.scrollHeight - b.clientHeight, small}; });

  // ---- detection ----
  const det = await page.evaluate(() => {
    const mk = (entity, extra = {}) => { const e = document.createElement("jam-light"); e.setConfig({type: "custom:jam-light", entity, ...extra}); e.hass = window.__hass; return e._wled(); };
    return {strip: mk("light.wl_strip"), off: mk("light.wl_strip", {wled: false}), forced: mk("light.wled", {wled: true}), plain: mk("light.gs_lamp"),
      over: mk("light.wl_strip", {palette_entity: "select.wl_strip_segment_1_color_palette", speed_entity: "number.x_speed"}), bare: mk("light.wl_bare")};
  });
  check(det.strip && det.strip.palette === "select.wl_strip_color_palette" && det.strip.speed === "number.wl_strip_speed" && det.strip.intensity === "number.wl_strip_intensity" &&
    det.strip.preset === "select.wl_strip_preset" && det.strip.hasCmd && det.strip.cmd.join(".") === "rest_command.wled_json",
    `wled: a light on the wled platform is detected, its device's palette / speed / intensity / preset found by translation key, the command exists (${j(det.strip)})`);
  check(!det.off && !det.plain && det.forced && !det.forced.palette && det.over.palette === "select.wl_strip_segment_1_color_palette" && det.over.speed === "number.x_speed" &&
    det.bare && !det.bare.palette && !det.bare.speed,
    `wled: \`wled: false\` and a plain light are not WLED, \`wled: true\` is (no siblings without a device), config entities win, a bare device has no siblings (${j(det)})`);

  // ---- layout + My looks ----
  check(await open(W), "wled: the strip's pop-up opens");
  const top = await page.evaluate(() => { const sr = window.__wl.sr; return {tabs: [...sr.querySelectorAll(".c-wtabs .c-k")].map(b => b.textContent + ":" + b.getAttribute("aria-pressed")).join(),
    dots: sr.querySelectorAll(".c-wls > i").length, bri: !!sr.querySelector('.wx-top [aria-label="Brightness"]'), kick: sr.querySelector(".kick").textContent}; });
  check(top.tabs === "My looks:true,Colour:false,Animation:false" && top.dots === 44 && top.bri && /WLED/.test(top.kick), `wled: brightness, 44-dot strip and My looks | Colour | Animation pinned (${j(top)})`);
  check(j(await tiles()) === j(["Movie", "Sunset", "Party", "Night light"]), `wled: with nothing saved, the tiles are WLED's presets (${j(await tiles())})`);
  let c = await act(() => tap("wl:ps:Party"));
  check(c.length >= 1 && c[0].domain === "select" && c[0].data.option === "Party", `wled: a preset tile picks that preset (${j(c)})`);
  await tap("wl:save");
  check(await has("wl:name"), "wled: Save this look asks for a name");
  await type("Movie night");
  await page.evaluate(() => { const q = window.__wl.sr.querySelector('[data-key="wl:name"]'); q.focus(); const h = window.__hass, s = h.states["light.wl_strip"];
    window.__wl.card.hass = {...h, states: {...h.states, "light.wl_strip": {...s, attributes: {...s.attributes, brightness: 140}}}}; });
  await page.waitForTimeout(250);
  const kept = await page.evaluate(() => (window.__wl.sr.querySelector('[data-key="wl:name"]') || {}).value);
  check(kept === "Movie night", `wled: a state update while typing keeps the name (${kept})`);
  await page.evaluate(() => { window.__wl.card.hass = window.__hass; });
  c = await act(() => tap("wl:ok"));
  const save = c.length === 1 ? pay(c[0]) : {};
  check(c.length === 1 && c[0].service === "wled_json" && save.psave >= 150 && save.psave <= 249 && save.n === "Movie night" && save.ib === true && save.sb === true && Object.keys(save).length === 4,
    `wled: saving sends one psave that keeps the strip's state, no seg values (${j(c)})`);
  check((await tiles())[0] === "Movie night", `wled: the saved look is the first tile (${j(await tiles())})`);
  c = await act(() => tap("wl:look0"));
  const ap = c.length === 1 ? pay(c[0]) : {}, seg = (ap.seg || [])[0] || {};
  check(c.length === 1 && ap.on === true && ap.bri > 0 && seg.id === 0 && seg.col.length === 3 && Number.isInteger(seg.pal) && Number.isInteger(seg.fx) && seg.frz === false,
    `wled: tapping a look = one call with brightness, colours, palette and effect (${j(c)})`);
  await tap("wl:edit"); await tap("wl:look0"); await type("Cinema"); c = await act(() => tap("wl:ok"));
  check(!c.length && (await tiles())[0] === "Cinema" && !(await tiles()).includes("Movie night"), `wled: rename changes the tile only (${j({c, t: await tiles()})})`);
  await tap("wl:edit"); await tap("wl:look0"); c = await act(() => tap("wl:del"));
  check(c.length === 1 && pay(c[0]).pdel === save.psave && !(await tiles()).includes("Cinema"), `wled: delete removes the tile and its WLED preset (${j(c)})`);

  // ---- Colour ----
  await tap("wl:tab:colour");
  let m = await mid();
  check(await has("wl:wheel") && await has("wl:blend") && m.body <= 1 && m.mid <= 1 && !m.small.length, `wled: My colours = wheel + Blend, no scrolling, keys >= 44px (${j(m)})`);
  await tap("wl:stop1");
  c = await act(async () => { await page.evaluate(() => window.__wl.sr.querySelector('[data-key="wl:wheel"]').focus()); await page.keyboard.press("ArrowRight"); }, 600);
  let s0 = ((c[0] && pay(c[0]).seg) || [])[0] || {};
  check(c.length === 1 && s0.fx === 65 && s0.pal === 4 && s0.col.length === 3, `wled: a wheel step = one still send (${j(c)})`);
  c = await act(() => page.evaluate(() => { const s = window.__wl.sr.querySelector('[data-key="wl:blend"]'); s.value = "5"; s.dispatchEvent(new Event("change")); }), 600);
  s0 = ((c[0] && pay(c[0]).seg) || [])[0] || {};
  check(c.length === 1 && s0.pal === 5, `wled: the Blend list sends its palette (${j(c)})`);
  await tap("wl:savepal"); await type("Warm three"); await tap("wl:ok");
  await tap("wl:mode:pal");
  let t = await tiles();
  check(t[0] === "Warm three" && t.length === 9 && t.includes("Sunset"), `wled: Palettes = mine, then the starter set (${j(t)})`);
  c = await act(() => tap("wl:p:Ocean"), 600);
  s0 = ((c[0] && pay(c[0]).seg) || [])[0] || {};
  check(c.length === 1 && s0.pal === 9, `wled: a palette sends WLED's own id (${j(c)})`);
  c = await act(() => tap("wl:pal0"), 600);
  check(c.length === 1 && pay(c[0]).seg[0].col.length === 3, `wled: a saved palette sends its three colours (${j(c)})`);
  await tap("wl:mode:white");
  c = await act(() => tap("wl:w4000"), 600);
  check(c.length >= 1 && c[0].domain === "light" && c[0].data.color_temp_kelvin === 4000, `wled: a white uses the light's colour temperature (${j(c)})`);

  // ---- Animation ----
  await tap("wl:tab:anim");
  t = await tiles();
  check(j(t) === j(["Solid", "Breathe", "Aurora", "Pacifica", "Chase", "Colorloop", "Twinkle"]), `wled: the starter animations the strip has (${j(t)})`);
  c = await act(() => tap("wl:e:Aurora"));
  check(c.length >= 1 && c[0].domain === "light" && c[0].data.effect === "Aurora" && await has("wl:still"), `wled: an animation = light.turn_on effect, Stop appears (${j(c)})`);
  c = await act(async () => { await page.evaluate(() => window.__wl.sr.querySelector('[data-key="wl:speed"]').focus()); await page.keyboard.press("ArrowRight"); }, 600);
  check(c.length === 1 && c[0].domain === "number" && c[0].data.entity_id === "number.wl_strip_speed", `wled: Speed = number.set_value (${j(c)})`);
  c = await act(() => tap("wl:still"), 600);
  check(c.length === 1 && pay(c[0]).seg[0].fx === 65, `wled: Stop shows still colours (${j(c)})`);
  await open(W, {wled_effects: ["Pacifica", "Blends"], wled_palettes: ["Lava"]});
  await tap("wl:tab:anim");
  t = await tiles();
  await tap("wl:tab:colour"); await tap("wl:mode:pal");
  const p2 = await tiles();
  check(j(t) === j(["Pacifica", "Blends"]) && p2.filter(x => x !== "Warm three").join() === "Lava", `wled: the card settings choose animations and palettes (${j({t, p2})})`);
  const bad = await page.evaluate(() => { try { document.createElement("jam-light").setConfig({type: "custom:jam-light", entity: "light.wl_strip", wled_effects: "Solid"}); return ""; } catch (e) { return e.message; } });
  check(/wled_effects/.test(bad), `wled: wled_effects must be a list (${bad})`);
  await page.evaluate(() => { for (const s of [...document.querySelectorAll(".jam-sheet-host")].reverse()) window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
    if (window.__wl && window.__wl.card) window.__wl.card.remove(); delete window.__wl; });
  page.off("pageerror", onErr);
  check(!errs.length, `wled: no page errors (${j(errs.slice(0, 3))})`);
};
