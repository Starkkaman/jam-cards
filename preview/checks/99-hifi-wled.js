// Hi-Fi light pop-up for a WLED strip (2026-12-01): gradients and effects. Against preview/fixtures/31-wled.js (light.wl_strip
// on the wled platform with its device's palette select, speed / intensity numbers and preset select; light.wl_bare with no
// siblings; hass.services with rest_command.wled_json), on scratch cards of the dark/1280 page and a 961x601 kiosk page:
//   - detection: the wled platform (hass.entities) or `wled: true` gives the WLED pop-up, `wled: false` / another light not;
//     the siblings come from the light's device by translation key (not the playlist / live override / segment-1 selects);
//   - order (2026-12-02, not a kiosk): Brightness, then the Colour | Animation switch (two 44px keys, aria-pressed, Colour
//     on open): Colour = Presets, Gradient (stop keys: a swatch + "1" / "2" / "3", aria-label "Colour N"), then "Single
//     colour" (Temperature + Colour), closed by default; Animation = the effects (preview/checks/99-hifi-light-fit.js: both tabs fit every phone);
//   - Gradient: a 44-dot strip preview (stop 1 at the left, stop 3 at the right), three stops; a stop opens the compact
//     picker (a hue strip, whites, your colours): keys = one rest_command call 250 ms after the burst, a drag sends at most
//     every 300 ms (>= 250 ms apart) and once on release; payload = {seg: [{id: 0, col: [3 stops], pal: the Blend index,
//     fx: 65, sx: 0, ix: 112, c1: 0, o1: false, o2: false, o3: false}]} (1.6.1: the still "Palette" effect, one spread);
//     a Blend chip = one call with col + its palette index (the select's option order) on the same effect; More palettes =
//     a scrolling list of every palette, one = select.select_option on the palette select;
//   - readback (1.6.1, sensor.wl_strip_segment "TV strip segment", window.__jamWledSeg): found by its shape + friendly name
//     (config segment_entity wins, a strip without one has none); the stop keys and the preview show its col, not this
//     browser's localStorage (offline sensor: localStorage again); the pressed Blend key follows its pal; pal 200 = the
//     quiet "Custom gradient from another app" and no Blend key pressed; fx 115 = "Animation running: Blends" in the
//     Gradient heading (one line) + the shimmer; a Blend tap sends fx 65 and the line goes at once; one
//     homeassistant.update_entity on the sensor ~500 ms after a send; both lines fit a 360x720 phone and the kiosk;
//   - frozen (1.6.2, __jamWledSeg.frozen: frz true, another app painted the LEDs): every gradient / Blend send carries
//     frz: false (STILL); the Colour tab shows "Custom gradient from another app", no Blend key pressed, no "Animation
//     running", the stops the segment's col; an effect / palette / preset picked while frozen = its HA call, then one
//     {seg: [{id: 0, frz: false}]} through the command (not frozen: the HA call only);
//   - Animation: search, Favourites (only names in effect_list), the effect grid (Solid first, the running effect pressed,
//     2-3 columns, it fills the height left and scrolls inside), an effect = light.turn_on {entity_id, effect}; Speed / Intensity =
//     number.set_value; the search filters the grid in place;
//   - without the command service (or a `wled_command` HA lacks): no gradient editor, one quiet line "Gradients need the WLED
//     command in Home Assistant"; a `wled_command` HA has gets the call;
//   - motion: the strip shimmers while a moving effect runs, never for Solid or with reduced motion;
//   - text >= 15 / 13 / 12 px, every key >= 44px; the kiosk pop-up at 961x601: two columns (Gradient left, Animation right),
//     neither the page nor the pop-up body scrolls, the effect grid scrolls inside its block, also with the stop picker or
//     the palette list open.
// JAM_WLED_SHOTS=<dir>: writes wled-desktop-dark.png, wled-kiosk-961.png and wled-stop-picker.png there.
// Contract: module.exports = async (page, check) => {}.
const path = require("path");
module.exports = async (page, check) => {
  const errs = [], onErr = e => errs.push(e.message);
  page.on("pageerror", onErr);
  const SHOTS = process.env.JAM_WLED_SHOTS || "";
  const j = x => JSON.stringify(x);
  // call log with times (the fake hass records calls only)
  await page.evaluate(() => {
    const h = window.__hass;
    if (!h.callService.__wl) {
      const o = h.callService;
      h.callService = function (...a) { const n = window.__calls.length, r = o.apply(this, a), c = window.__calls[n]; if (c) c.t = performance.now(); return r; };
      h.callService.__wl = true;
    }
  });
  const calls = () => page.evaluate(() => window.__calls.length);
  const callsFrom = n => page.evaluate(n => window.__calls.slice(n).map(c => ({domain: c.domain, service: c.service, data: c.data, t: c.t})), n);
  const open = (p, entity, extra = {}) => p.evaluate(async ([entity, extra]) => {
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
  const view = p => p.evaluate(() => {
    const sr = window.__wl.sr, q = s => sr.querySelector(s), R = n => n.getBoundingClientRect(), cs = n => getComputedStyle(n);
    const labOf = b => { const l = b.querySelector(":scope > .c-lab, :scope > .c-bh > .c-lab"); return l ? l.textContent : b.classList.contains("c-wone") ? "Single colour" : ""; };
    const blocks = [...sr.querySelectorAll(".body .c-blk")].filter(b => !b.parentElement.closest(".c-blk")).map(labOf).filter(Boolean);
    const dots = [...sr.querySelectorAll(".c-wls > i")].map(d => cs(d).backgroundColor);
    const keys = [...sr.querySelectorAll(".c-wlg button, .c-wan button, .c-wan input, .c-wone > button")].filter(b => b.offsetParent && !b.closest(".c-wfx, .c-wpl, .c-wfv") || (b.offsetParent && R(b).height));
    const small = keys.filter(b => { const r = R(b); return r.height < 44 || r.width < 44; }).map(b => (b.getAttribute("aria-label") || b.textContent).slice(0, 30) + ":" + Math.round(R(b).width) + "x" + Math.round(R(b).height));
    const texts = [...sr.querySelectorAll(".c-wlg .kl, .c-wan .kl, .c-wq, .c-wone .kl")].filter(n => n.offsetParent).map(n => parseFloat(cs(n).fontSize));
    const labs = [...sr.querySelectorAll(".c-wlg .c-lab, .c-wan .c-lab")].map(n => parseFloat(cs(n).fontSize));
    const note = q(".c-wlg .c-wnote"), grid = q(".c-wfx"), pl = q(".c-wpl"), body = q(".body"), face = q(".sheet > .face");
    const gridKeys = grid ? [...grid.children].filter(b => !b.hidden) : [];
    const cols = gridKeys.length ? new Set(gridKeys.slice(0, 6).map(b => Math.round(R(b).left))).size : 0;
    const strip = q(".c-wls"), dot0 = strip && strip.firstElementChild;
    return {blocks: blocks.join(","), kick: (q(".kick") || {}).textContent || "", dots: dots.length, first: dots[0], mid: dots[22], last: dots[43],
      stops: [...sr.querySelectorAll(".c-wst .c-k")].map(b => b.getAttribute("aria-label") + "=" + b.textContent), picker: !!q(".c-wpk"), hue: !!q('[data-key="wl:hue"]'),
      blend: [...sr.querySelectorAll(".c-wbl .c-k")].map(b => b.textContent + (b.getAttribute("aria-pressed") === "true" ? "*" : "")).join(","),
      more: !!q('[data-key="wl:more"]'), pals: pl ? pl.children.length : 0, palScroll: pl ? pl.scrollHeight > pl.clientHeight + 2 : null,
      search: !!q(".c-wq"), favs: [...sr.querySelectorAll(".c-wfv .c-k")].map(b => b.textContent).join(","),
      fx: gridKeys.map(b => b.textContent), fxPressed: grid ? [...grid.querySelectorAll('[aria-pressed="true"]')].map(b => b.textContent).join() : "",
      gridH: grid ? Math.round(grid.clientHeight) : 0, gridScroll: grid ? grid.scrollHeight > grid.clientHeight + 2 : null, cols,
      speed: !!q('[data-key="wl:speed"]'), intensity: !!q('[data-key="wl:intensity"]'),
      oneOpen: (q('[data-key="wl:one"]') || {getAttribute: () => null}).getAttribute("aria-expanded"),
      ct: !!q('[data-key="ct"]'), hs: !!q('[data-key="hue"]'), note: note ? [note.textContent, parseFloat(cs(note).fontSize), !!note.offsetParent] : null,
      moving: !!strip && strip.classList.contains("c-wmv"), anim: dot0 ? cs(dot0).animationName : "",
      small, minText: texts.length ? Math.min(...texts) : 0, minLab: labs.length ? Math.min(...labs) : 0,
      bodyScroll: body ? body.scrollHeight - body.clientHeight : 0, pageScroll: document.scrollingElement.scrollHeight - innerHeight,
      face: face ? [Math.round(R(face).top), Math.round(R(face).bottom), innerHeight] : null};
  });
  const tabs = p => p.evaluate(() => [...window.__wl.sr.querySelectorAll(".c-wtabs .c-k")].map(b => b.textContent + ":" + b.getAttribute("aria-pressed")).join(","));
  const toTab = async (p, k) => { await p.evaluate(k => window.__wl.sr.querySelector(`[data-key="wl:tab:${k}"]`).click(), k); await p.waitForTimeout(150); };
  const click = (p, sel) => p.evaluate(sel => { const n = window.__wl.sr.querySelector(sel); if (!n) return false; n.click(); return true; }, sel);
  const press = async (p, sel, keys) => {
    await p.evaluate(sel => window.__wl.sr.querySelector(sel).focus(), sel);
    for (const k of keys) await p.keyboard.press(k);
    await p.waitForTimeout(400);
  };
  const isUpd = x => x.domain === "homeassistant" && x.service === "update_entity"; // the readback's refresh, checked on its own
  const act = async fn => { const n0 = await calls(); await fn(); await page.waitForTimeout(150); return (await callsFrom(n0)).filter(x => !isUpd(x)); };
  const STILL = {fx: 65, sx: 0, ix: 112, c1: 0, o1: false, o2: false, o3: false, frz: false};
  // the segment sensor's state (attributes; null = unavailable), then the open card gets a new hass (a state update)
  const setSeg = (p, attrs) => p.evaluate(async attrs => {
    const h = window.__hass, id = "sensor.wl_strip_segment", o = h.states[id];
    h.states = {...h.states, [id]: {...o, state: attrs ? String(attrs.fx) : "unavailable", attributes: attrs || {friendly_name: o.attributes.friendly_name}, last_updated: new Date().toISOString()}};
    if (window.__wl && window.__wl.card) window.__wl.card.hass = {...h};
    await new Promise(r => setTimeout(r, 200));
  }, attrs);
  const SEG = await page.evaluate(() => window.__jamWledSeg);
  const pay = c => { try { return JSON.parse(c.data.payload); } catch (e) { return null; } };
  const rgbS = a => `rgb(${a.join(", ")})`;
  const shot = async (p, name) => {
    if (!SHOTS) return;
    const box = await p.evaluate(() => { const r = window.__wl.sr.querySelector(".sheet > .face").getBoundingClientRect(); return {x: r.left, y: r.top, width: r.width, height: r.height}; });
    const vp = p.viewportSize(), pad = 16;
    const clip = {x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad)};
    clip.width = Math.min(vp.width - clip.x, box.width + pad * 2); clip.height = Math.min(vp.height - clip.y, box.height + pad * 2);
    await p.screenshot({path: path.join(SHOTS, name), clip: name.includes("kiosk") ? undefined : clip});
  };
  const W = "light.wl_strip";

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

  // ---- the desktop pop-up (dark, 1280) ----
  check(await open(page, W), "wled: the strip's pop-up opens");
  let v = await view(page), tb = await tabs(page);
  check(v.blocks === "Brightness,Presets,Gradient,Single colour" && tb === "Colour:true,Animation:false" && /WLED/.test(v.kick) && v.oneOpen === "false" && !v.ct && !v.hs && !v.search,
    `wled: Brightness, the Colour | Animation switch on Colour: Presets, Gradient, then "Single colour" closed (no Temperature / Colour sliders); kicker says WLED (${j({b: v.blocks, tb, k: v.kick, one: v.oneOpen})})`);
  check(v.dots === 44 && v.first === rgbS([255, 175, 84]) && v.last === rgbS([255, 0, 85]) && v.mid !== v.first && v.mid !== v.last && v.stops.join() === "Colour 1=1,Colour 2=2,Colour 3=3",
    `wled: the strip preview = 44 dots from stop 1 (the light's colour) to stop 3, three stops (${j({n: v.dots, a: v.first, m: v.mid, z: v.last, s: v.stops})})`);
  check(v.blend === "Color Gradient*,Colors 1&2,Colors Only,Color 1" && v.more && !v.pals,
    `wled: Blend = the four colour palettes, "* Color Gradient" pressed; More palettes closed (${v.blend})`);
  check(!v.small.length && v.minText >= 15 && v.minLab >= 12, `wled Colour: every key >= 44px, words >= 15px, labels >= 12px (${j({small: v.small, t: v.minText, l: v.minLab})})`);
  check(!v.moving, `wled: the segment on the still Palette effect (fx 65): no shimmer, whatever the light's effect says (${j({m: v.moving})})`);
  await setSeg(page, SEG.blends);
  v = await view(page);
  check(v.moving && v.anim === "c-wl-sh", `wled: the strip shimmers while a moving effect (segment fx 115, Blends) runs (${j({m: v.moving, a: v.anim})})`);
  await setSeg(page, SEG.still);
  await shot(page, "wled-desktop-dark.png");
  await toTab(page, "anim");
  v = await view(page); tb = await tabs(page);
  check(v.blocks === "Brightness,Animation" && tb === "Colour:false,Animation:true" && !v.dots, `wled: the Animation key swaps Gradient + Single colour for the effects (${j({b: v.blocks, tb})})`);
  check(v.search && v.favs === "Solid,Breathe,Colorloop,Rainbow,Fire 2012,Twinkle,Aurora" && v.fx[0] === "Solid" && v.fx.length === 40 && v.fxPressed === "Blends" &&
    v.cols >= 2 && v.cols <= 3 && v.gridScroll && v.gridH >= 3 * 44 && v.bodyScroll <= 1 && v.speed && v.intensity,
    `wled: Animation = search, Favourites, 40 effects (Solid first, Blends pressed) in ${v.cols} columns; the grid fills the height left (${v.gridH}px) and scrolls, the body does not (${v.bodyScroll}); Speed + Intensity (${j({f: v.favs, fx0: v.fx[0], n: v.fx.length, p: v.fxPressed})})`);
  check(!v.small.length && v.minText >= 15 && v.minLab >= 12, `wled Animation: every key >= 44px, words >= 15px, labels >= 12px (${j({small: v.small, t: v.minText, l: v.minLab})})`);
  await toTab(page, "colour");

  // a stop: the compact picker, keys = one call after the burst with all three stops and the Blend palette's index
  let c = await act(() => click(page, '[data-key="wl:stop1"]'));
  v = await view(page);
  check(!c.length && v.picker && v.hue, `wled: tapping Colour 2 opens the picker (hue strip, whites, your colours) and sends nothing (${j({c, p: v.picker})})`);
  await shot(page, "wled-stop-picker.png");
  c = await act(() => press(page, '[data-key="wl:hue"]', ["End"]));
  let p0 = c[0] && pay(c[0]);
  check(c.length === 1 && c[0].domain === "rest_command" && c[0].service === "wled_json" && Object.keys(c[0].data).join() === "payload" && p0 &&
    j(p0) === j({seg: [{id: 0, col: [[255, 175, 84], [255, 0, 0], [255, 0, 85]], pal: 4, ...STILL}]}),
    `wled: a stop's hue (End = 360°) -> one rest_command.wled_json {payload: {seg: [{id: 0, col: [stop 1, red, stop 3], pal: 4, fx: 65, sx: 0, ix: 112, c1: 0, o1-o3: false}]}} (${j(c.map(x => x.data))})`);
  v = await view(page);
  const sw1 = await page.evaluate(() => getComputedStyle(window.__wl.sr.querySelector('[data-key="wl:stop1"] .c-wsc')).backgroundColor);
  check(v.picker && sw1 === rgbS([255, 0, 0]) && v.mid !== rgbS([255, 106, 0]), `wled: the stop and the preview show the new colour 2 (${j({sw1, mid: v.mid})})`);
  c = await act(() => click(page, '[data-key="wl:w2200"]'));
  p0 = c[0] && pay(c[0]);
  check(c.length === 1 && p0 && p0.seg[0].col[1].join() === "244,202,138" && p0.seg[0].col[0].join() === "255,175,84" && p0.seg[0].pal === 4,
    `wled: a white in the picker (Cozy 2200 K) -> one call with that stop (${j(p0)})`);
  // a drag: at most one call per 300 ms while dragging (>= 250 ms apart), the last value on release
  const hb = await page.evaluate(() => { const r = window.__wl.sr.querySelector('[data-key="wl:hue"]').getBoundingClientRect(); return {x: r.left, y: r.top + r.height / 2, w: r.width}; });
  c = await act(async () => {
    await page.mouse.move(hb.x + 20, hb.y); await page.mouse.down();
    for (let i = 1; i <= 24; i++) { await page.mouse.move(hb.x + 20 + i * (hb.w - 40) / 24, hb.y); await page.waitForTimeout(50); }
    await page.mouse.up(); await page.waitForTimeout(200);
  });
  // the last call is the release's (the final value); every call while dragging is >= 250 ms after the one before
  const gaps = c.slice(1).map((x, i) => Math.round(x.t - c[i].t)), lastP = c.length ? pay(c[c.length - 1]) : null;
  check(c.length >= 2 && c.length <= 1200 / 300 + 3 && c.every(x => x.service === "wled_json") && gaps.slice(0, -1).every(g => g >= 250) && lastP && lastP.seg[0].col[1][0] > 200,
    `wled: dragging the hue sends at most every 300 ms (${c.length} calls in ~1.2 s, gaps ${gaps.join(" / ")} ms) and the final value on release (${j(lastP)})`);
  await click(page, '[data-key="wl:stop1"]'); await page.waitForTimeout(100);
  v = await view(page);
  check(!v.picker, "wled: tapping the open stop again closes the picker");

  // Blend chip -> one call with col + that palette's index (the select's option order)
  c = await act(() => click(page, '[data-key="wl:b3"]'));
  p0 = c[0] && pay(c[0]);
  check(c.length === 1 && c[0].service === "wled_json" && p0 && p0.seg[0].pal === 3 && p0.seg[0].id === 0 && Array.isArray(p0.seg[0].col) && p0.seg[0].col.length === 3 &&
    Object.entries(STILL).every(([k, x]) => p0.seg[0][k] === x),
    `wled: the "Colors 1&2" Blend chip -> one rest_command with col (3 stops) + pal 3 on the still Palette effect (fx 65, sx 0, ix 112, c1 0, o1-o3 false) (${j(p0)})`);
  v = await view(page);
  check(/Colors 1&2\*/.test(v.blend), `wled: the picked Blend chip presses in (${v.blend})`);
  // More palettes -> the list, one -> select.select_option
  await click(page, '[data-key="wl:more"]'); await page.waitForTimeout(100);
  v = await view(page);
  check(v.pals === 24 && v.palScroll && !v.blend, `wled: More palettes swaps the Blend chips for every palette (${v.pals}) in a list that scrolls inside its block (${v.palScroll})`);
  c = await act(() => click(page, '[data-key="wl:p:Ocean"]'));
  check(c.length === 1 && c[0].domain === "select" && c[0].service === "select_option" && c[0].data.entity_id === "select.wl_strip_color_palette" && c[0].data.option === "Ocean",
    `wled: a palette in the list -> select.select_option {palette select, option} (${j(c)})`);
  await click(page, '[data-key="wl:more"]'); await page.waitForTimeout(100);

  // effects (the Animation tab)
  await toTab(page, "anim");
  c = await act(() => click(page, '[data-key="wl:e:Fireworks"]'));
  check(c.length === 1 && c[0].domain === "light" && c[0].service === "turn_on" && c[0].data.entity_id === W && c[0].data.effect === "Fireworks" && Object.keys(c[0].data).length === 2,
    `wled: an effect chip -> light.turn_on {entity_id, effect} (${j(c)})`);
  c = await act(() => click(page, '[data-key="wl:f:Fire 2012"]'));
  check(c.length === 1 && c[0].data.effect === "Fire 2012", `wled: a Favourite -> light.turn_on effect (${j(c)})`);
  await page.evaluate(() => { const q = window.__wl.sr.querySelector(".c-wq"); q.focus(); });
  await page.keyboard.type("fire");
  v = await view(page);
  check(v.fx.join() === "Fireworks,Fire 2012" && !(await page.evaluate(() => !!window.__wl.sr.querySelector(".c-wan > .c-wnote:not([hidden])"))),
    `wled: the search filters the grid in place (${v.fx.join()})`);
  await page.evaluate(() => { const q = window.__wl.sr.querySelector(".c-wq"); q.value = ""; q.dispatchEvent(new Event("input")); });
  // speed / intensity
  c = await act(() => press(page, '[data-key="wl:speed"]', ["End"]));
  check(c.length === 1 && c[0].domain === "number" && c[0].service === "set_value" && c[0].data.entity_id === "number.wl_strip_speed" && c[0].data.value === 255,
    `wled: the Speed slider -> number.set_value {speed, 255} (${j(c)})`);
  c = await act(() => press(page, '[data-key="wl:intensity"]', ["ArrowRight"]));
  check(c.length === 1 && c[0].data.entity_id === "number.wl_strip_intensity" && c[0].data.value === 15,
    `wled: the Intensity slider -> number.set_value {intensity, 10 + 5} (${j(c)})`);
  // Single colour disclosure (the Colour tab)
  await toTab(page, "colour");
  await click(page, '[data-key="wl:one"]'); await page.waitForTimeout(100);
  v = await view(page);
  check(v.oneOpen === "true" && v.ct && v.hs, `wled: "Single colour" opens on Temperature + Colour (${j({o: v.oneOpen, ct: v.ct, hs: v.hs})})`);

  // ---- readback: the segment sensor (a fresh card, nothing held) ----
  const rb = await page.evaluate(() => {
    const mk = (entity, extra = {}) => { const e = document.createElement("jam-light"); e.setConfig({type: "custom:jam-light", entity, ...extra}); e.hass = window.__hass; return [e._wlSegId(), (e._wlSeg() || {}).fx]; };
    let bad = "";
    try { document.createElement("jam-light").setConfig({type: "custom:jam-light", entity: "light.wl_strip", segment_entity: "light.x"}); } catch (e) { bad = e.message; }
    return {auto: mk("light.wl_strip"), cfg: mk("light.wl_strip", {segment_entity: "sensor.other_segment"}), bare: mk("light.wl_bare"), bad};
  });
  check(rb.auto[0] === "sensor.wl_strip_segment" && rb.auto[1] === 65 && rb.cfg[0] === "sensor.other_segment" && rb.bare[0] === null && /segment_entity must be a sensor/.test(rb.bad),
    `wled readback: the segment sensor is found by its shape + "TV strip segment", config segment_entity wins, the bare strip has none, a non-sensor is refused (${j(rb)})`);
  const SEGC = [[0, 80, 255, 0], [0, 200, 120, 0], [255, 255, 255, 0]];
  await setSeg(page, {...SEG.still, col: SEGC, pal: 3});
  check(await open(page, W), "wled readback: the pop-up opens");
  v = await view(page);
  const ls = await page.evaluate(() => JSON.parse(localStorage.getItem("jam-wled-stops") || "{}")["light.wl_strip"]);
  const swc = () => page.evaluate(() => [...window.__wl.sr.querySelectorAll(".c-wst .c-wsc")].map(n => getComputedStyle(n).backgroundColor));
  let sws = await swc();
  check(j(sws) === j(SEGC.map(x => rgbS(x.slice(0, 3)))) && v.first === rgbS([0, 80, 255]) && v.last === rgbS([0, 200, 120]) && j(ls) !== j(SEGC.map(x => x.slice(0, 3))),
    `wled readback: the stop keys and the preview show the segment's col, not this browser's stops (${j({sws, a: v.first, z: v.last, ls})})`);
  check(v.blend === "Color Gradient,Colors 1&2*,Colors Only,Color 1" && !(await page.evaluate(() => !!window.__wl.sr.querySelector(".c-wrun, .c-wcus"))),
    `wled readback: the pressed Blend key follows the segment's pal (3 = Colors 1&2; the select says Color Gradient), no notes (${v.blend})`);
  await setSeg(page, {...SEG.still, col: SEGC, pal: 5});
  v = await view(page);
  check(v.blend === "Color Gradient,Colors 1&2,Colors Only*,Color 1", `wled readback: a new pal (5) moves the pressed Blend key (${v.blend})`);
  const notes = () => page.evaluate(() => {
    const sr = window.__wl.sr, m = sel => { const n = sr.querySelector(sel); if (!n || !n.offsetParent) return null; const r = n.getBoundingClientRect(), cs = getComputedStyle(n);
      return {t: n.textContent, fs: parseFloat(cs.fontSize), h: Math.round(r.height), lh: parseFloat(cs.lineHeight) || 0, out: r.right > n.parentElement.getBoundingClientRect().right + 1}; };
    return {run: m(".c-wlg .c-wrun"), cus: m(".c-wlg .c-wcus")};
  });
  await setSeg(page, {...SEG.still, col: SEGC, pal: 200});
  v = await view(page);
  let nt = await notes();
  check(nt.cus && nt.cus.t === "Custom gradient from another app" && nt.cus.fs >= 13 && !nt.cus.out && !/\*/.test(v.blend) && v.blend.split(",").length === 4 && !nt.run,
    `wled readback: a custom palette (pal 200) -> the quiet "Custom gradient from another app", no Blend key pressed (${j({nt, b: v.blend})})`);
  await setSeg(page, null);
  sws = await swc();
  check(j(sws) === j(ls.map(x => rgbS(x))) || j(sws.slice(1)) === j(ls.slice(1).map(x => rgbS(x))),
    `wled readback: the sensor offline -> the stops this browser last sent again (${j({sws, ls})})`);
  await setSeg(page, {...SEG.blends});
  v = await view(page);
  nt = await notes();
  check(nt.run && nt.run.t === "Animation running: Blends" && nt.run.fs >= 13 && nt.run.h <= Math.ceil(nt.run.lh) + 1 && !nt.run.out && v.blocks === "Brightness,Presets,Gradient,Single colour" &&
    v.blend === "Color Gradient*,Colors 1&2,Colors Only,Color 1" && v.moving,
    `wled readback: fx 115 -> one line "Animation running: Blends" in the Gradient heading of the Colour tab, the shimmer (${j({nt: nt.run, b: v.blocks, m: v.moving})})`);
  await page.evaluate(() => { const s = window.__hass.states["light.wl_strip"]; window.__hass.states = {...window.__hass.states, "light.wl_strip": {...s, attributes: {...s.attributes, effect: undefined}}}; window.__wl.card.hass = {...window.__hass}; });
  await page.waitForTimeout(200);
  nt = await notes();
  check(nt.run && nt.run.t === "Animation running: effect 115", `wled readback: no effect name on the light -> "effect 115" (${j(nt.run)})`);
  await page.evaluate(() => { const s = window.__hass.states["light.wl_strip"]; window.__hass.states = {...window.__hass.states, "light.wl_strip": {...s, attributes: {...s.attributes, effect: "Blends"}}}; window.__wl.card.hass = {...window.__hass}; });
  const n0 = await calls();
  c = await act(() => click(page, '[data-key="wl:b4"]'));
  p0 = c[0] && pay(c[0]);
  nt = await notes();
  check(c.length === 1 && p0 && Object.entries(STILL).every(([k, x]) => p0.seg[0][k] === x) && p0.seg[0].pal === 4 && !nt.run,
    `wled readback: the next gradient tap sends the still Palette effect (fx 65) and the "Animation running" line goes (${j({p0, nt})})`);
  await page.waitForTimeout(700);
  const all = await callsFrom(n0), sent = all.find(x => x.service === "wled_json"), up = all.filter(isUpd);
  check(up.length === 1 && up[0].data.entity_id === "sensor.wl_strip_segment" && Object.keys(up[0].data).length === 1 && sent && up[0].t - sent.t >= 400 && up[0].t - sent.t <= 900,
    `wled readback: one homeassistant.update_entity {entity_id: the segment sensor} ~500 ms after the send (${j(up.map(x => [x.data, Math.round(x.t - (sent ? sent.t : 0))]))})`);
  check(await open(page, "light.wl_bare"), "wled readback: the bare strip's pop-up opens");
  const n1 = await calls();
  await click(page, '[data-key="wl:b4"]'); await page.waitForTimeout(800);
  const bareUp = (await callsFrom(n1)).filter(isUpd);
  check(!bareUp.length, `wled readback: no segment sensor -> no update_entity (${j(bareUp)})`);
  // ---- frozen (1.6.2): another app painted the strip LED by LED ----
  await setSeg(page, SEG.frozen);
  check(await open(page, W), "wled frozen: the pop-up opens");
  v = await view(page);
  nt = await notes();
  sws = await swc();
  check(nt.cus && nt.cus.t === "Custom gradient from another app" && !nt.cus.out && !/\*/.test(v.blend) && v.blend.split(",").length === 4 && !nt.run &&
    j(sws) === j(SEG.frozen.col.map(x => rgbS(x.slice(0, 3)))),
    `wled frozen: frz true -> "Custom gradient from another app", no Blend key pressed, no "Animation running", the stops the segment's col (${j({nt, b: v.blend, sws})})`);
  c = await act(() => click(page, '[data-key="wl:b4"]'));
  p0 = c[0] && pay(c[0]);
  check(c.length === 1 && c[0].service === "wled_json" && p0 && p0.seg[0].frz === false && p0.seg[0].fx === 65 && p0.seg[0].pal === 4,
    `wled frozen: a Blend tap sends frz: false with the gradient (${j(p0)})`);
  await click(page, '[data-key="wl:stop0"]'); await page.waitForTimeout(100);
  c = await act(() => click(page, '[data-key="wl:w2200"]'));
  p0 = c[0] && pay(c[0]);
  check(c.length === 1 && p0 && p0.seg[0].frz === false && Array.isArray(p0.seg[0].col), `wled frozen: a stop sends frz: false with the gradient (${j(p0)})`);
  const UNF = j({seg: [{id: 0, frz: false}]});
  await setSeg(page, SEG.frozen);
  check(await open(page, W), "wled frozen: the pop-up opens again (nothing held)");
  await toTab(page, "anim");
  c = await act(() => click(page, '[data-key="wl:e:Fireworks"]'));
  check(c.length === 2 && c[0].domain === "light" && c[0].service === "turn_on" && c[0].data.effect === "Fireworks" &&
    c[1].domain === "rest_command" && c[1].service === "wled_json" && c[1].data.payload === UNF,
    `wled frozen: an effect -> light.turn_on, then one rest_command {seg: [{id: 0, frz: false}]} (${j(c)})`);
  await toTab(page, "colour");
  c = await act(() => click(page, '[data-key="p:Movie"]'));
  check(c.length === 2 && c[0].domain === "select" && c[0].data.option === "Movie" && c[1].service === "wled_json" && c[1].data.payload === UNF,
    `wled frozen: a preset -> select.select_option, then the unfreeze (${j(c)})`);
  await click(page, '[data-key="wl:more"]'); await page.waitForTimeout(100);
  c = await act(() => click(page, '[data-key="wl:p:Ocean"]'));
  check(c.length === 2 && c[0].domain === "select" && c[0].data.option === "Ocean" && c[1].service === "wled_json" && c[1].data.payload === UNF,
    `wled frozen: a palette in the list -> select.select_option, then the unfreeze (${j(c)})`);
  await setSeg(page, SEG.still);
  c = await act(() => click(page, '[data-key="wl:p:Party"]'));
  check(c.length === 1 && c[0].domain === "select", `wled not frozen: a palette -> select.select_option only (${j(c)})`);
  await click(page, '[data-key="wl:more"]'); await page.waitForTimeout(100);
  // a 360x720 phone with both lines (custom palette + an animation): the pop-up still fits
  {
    const pp = await page.context().browser().newPage({viewport: {width: 360, height: 720}});
    pp.on("pageerror", onErr);
    await pp.goto(page.url()); await pp.waitForFunction(() => window.__ready); await pp.waitForTimeout(500);
    await setSeg(pp, {...SEG.blends, pal: 200});
    check(await open(pp, W), "wled readback 360x720: the pop-up opens");
    const pv = await view(pp), pn = await pp.evaluate(() => [".c-wrun", ".c-wcus"].map(s => { const n = window.__wl.sr.querySelector(s); return n && n.offsetParent ? Math.round(n.getBoundingClientRect().height) : 0; }));
    check(pv.bodyScroll <= 1 && pv.face[0] >= 0 && pv.face[1] <= pv.face[2] && pn[0] > 0 && pn[0] <= 17 && pn[1] > 0 && pn[1] <= 44 && !pv.small.length,
      `wled readback 360x720: both lines (one line / at most two in the Blend row) and the pop-up fits, no body scroll (${j({bs: pv.bodyScroll, face: pv.face, pn, small: pv.small})})`);
    await pp.close();
  }
  await setSeg(page, SEG.still);

  // reduced motion: no shimmer; Solid: no shimmer
  await page.emulateMedia({reducedMotion: "reduce"});
  check(await open(page, W), "wled: the pop-up opens with reduced motion");
  await setSeg(page, SEG.blends);
  v = await view(page);
  check(!v.moving && v.anim === "none", `wled: no shimmer with reduced motion (${j({m: v.moving, a: v.anim})})`);
  await setSeg(page, SEG.still);
  await page.emulateMedia({reducedMotion: "no-preference"});
  check(await open(page, "light.wl_bare"), "wled: the bare strip's pop-up opens");
  v = await view(page);
  await toTab(page, "anim");
  const va = await view(page);
  check(!v.moving && v.blocks === "Brightness,Presets,Gradient,Single colour" && va.blocks === "Brightness,Animation" && !va.speed && !va.intensity && !v.more && va.fxPressed === "Solid" &&
    v.blend === "Color Gradient,Colors 1&2,Colors Only,Color 1",
    `wled: a strip without siblings: Solid = no shimmer, no Speed / Intensity / More palettes, Blend from WLED's own indexes (${j({m: v.moving, b: v.blocks, ba: va.blocks, bl: v.blend})})`);
  await toTab(page, "colour");
  c = await act(() => click(page, '[data-key="wl:b5"]'));
  check(c.length === 1 && pay(c[0]).seg[0].pal === 5, `wled: without a palette select "Colors Only" still sends pal 5 (${j(c.map(x => x.data))})`);

  // ---- without the command ----
  await page.evaluate(() => { window.__wlSaved = window.__hass.services.rest_command; delete window.__hass.services.rest_command; });
  check(await open(page, W), "wled: the pop-up opens without rest_command.wled_json");
  v = await view(page);
  c = await act(() => click(page, '[data-key="wl:b4"]'));
  check(v.note && v.note[0] === "Gradients need the WLED command in Home Assistant" && v.note[1] >= 13 && v.note[2] && !v.dots && !v.stops.length && !v.blend && v.more && !c.length &&
    v.blocks === "Brightness,Presets,Gradient,Single colour",
    `wled: no command service -> no strip, stops or Blend; one quiet line; More palettes stays (${j({note: v.note, d: v.dots, more: v.more})})`);
  await page.evaluate(() => { window.__hass.services.rest_command = window.__wlSaved; window.__hass.services.script = {...window.__hass.services.script, my_wled: {}}; });
  check(await open(page, W, {wled_command: "script.nope"}), "wled: the pop-up opens with a wled_command HA lacks");
  v = await view(page);
  check(!!v.note && !v.dots, `wled: a wled_command HA lacks -> the quiet line (${j(v.note)})`);
  check(await open(page, W, {wled_command: "script.my_wled"}), "wled: the pop-up opens with a custom wled_command");
  c = await act(() => click(page, '[data-key="wl:b2"]'));
  check(c.length === 1 && c[0].domain === "script" && c[0].service === "my_wled" && pay(c[0]).seg[0].pal === 2, `wled: wled_command picks the service (${j(c.map(x => [x.domain, x.service]))})`);

  // ---- a plain light keeps its pop-up ----
  check(await open(page, "light.gs_lamp"), "wled: a plain light's pop-up opens");
  v = await view(page);
  check(!/Gradient|Animation|Single colour/.test(v.blocks) && v.ct && v.hs, `wled: a plain light has no WLED parts (${v.blocks})`);
  await page.evaluate(() => { for (const s of [...document.querySelectorAll(".jam-sheet-host")].reverse()) window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
    if (window.__wl && window.__wl.card) window.__wl.card.remove(); delete window.__wl; });

  // ---- kiosk pop-up at 961x601 ----
  const browser = page.context().browser();
  for (const [w, h] of [[961, 601], [1024, 768]]) {
    const kp = await browser.newPage({viewport: {width: w, height: h}});
    kp.on("pageerror", onErr);
    await kp.goto(page.url()); await kp.waitForFunction(() => window.__ready); await kp.waitForTimeout(500);
    check(await open(kp, W, {size: "kiosk"}), `wled kiosk ${w}x${h}: the pop-up opens`);
    const kv = async () => {
      const x = await view(kp);
      x.cols2 = await kp.evaluate(() => {
        const sr = window.__wl.sr, two = sr.querySelector(".c-kp2"), L = two && two.children[0], Rc = two && two.children[1];
        return {two: !!two, gl: !!L && !!L.querySelector(".c-wlg"), ar: !!Rc && !!Rc.querySelector(".c-wan"),
          over: [...sr.querySelectorAll(".c-kp2 > div > *")].filter(n => { const r = n.getBoundingClientRect(), b = sr.querySelector(".body").getBoundingClientRect(); return r.bottom > b.bottom + 1; }).map(n => n.className)};
      });
      return x;
    };
    let k = await kv();
    check(k.cols2.two && k.cols2.gl && k.cols2.ar && k.bodyScroll <= 1 && !k.cols2.over.length && k.face[0] >= 0 && k.face[1] <= k.face[2] &&
      k.gridScroll && k.gridH >= 88 && k.minText >= 15 && !k.small.length,
      `wled kiosk ${w}x${h}: Gradient left, Animation right, the face inside the screen, no body scroll, nothing past the body, the effect grid scrolls inside (${k.gridH}px), words >= 15px, keys >= 44px (${j({c: k.cols2, bs: k.bodyScroll, face: k.face, t: k.minText, small: k.small})})`);
    if (w === 961) await shot(kp, "wled-kiosk-961.png");
    await click(kp, '[data-key="wl:stop0"]'); await kp.waitForTimeout(150);
    k = await kv();
    check(k.picker && k.bodyScroll <= 1 && !k.cols2.over.length, `wled kiosk ${w}x${h}: the stop picker open still fits (${j({bs: k.bodyScroll, over: k.cols2.over})})`);
    await click(kp, '[data-key="wl:stop0"]'); await click(kp, '[data-key="wl:more"]'); await kp.waitForTimeout(150);
    k = await kv();
    check(k.pals === 24 && k.palScroll && k.bodyScroll <= 1 && !k.cols2.over.length, `wled kiosk ${w}x${h}: More palettes open still fits, the list scrolls inside (${j({bs: k.bodyScroll, over: k.cols2.over, ps: k.palScroll})})`);
    await click(kp, '[data-key="wl:more"]'); await setSeg(kp, {...SEG.blends, pal: 200});
    k = await kv();
    const kn = await kp.evaluate(() => [".c-wrun", ".c-wcus"].map(s => { const n = window.__wl.sr.querySelector(s); return n && n.offsetParent ? [n.textContent, parseFloat(getComputedStyle(n).fontSize)] : null; }));
    check(kn[0] && kn[1] && kn[0][1] >= 15 && kn[1][1] >= 15 && k.bodyScroll <= 1 && !k.cols2.over.length && k.minText >= 15,
      `wled kiosk ${w}x${h}: "Animation running" + the custom palette line (>= 15px) still fit (${j({kn, bs: k.bodyScroll, over: k.cols2.over})})`);
    await kp.close();
  }

  page.off("pageerror", onErr);
  check(!errs.length, "wled: no page errors" + (errs.length ? " — " + errs.slice(0, 4).join("; ") : ""));
};
