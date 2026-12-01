// Hi-Fi light pop-up: group member selection + colour temperature restored (2026-12-01, Isaac: colour temperature "is gone").
// On scratch cards of the dark/1280 preview page, against the gs_* states of preview/fixtures/30-light.js:
//   - a group pop-up shows one chip per member under the title, all selected (aria-pressed) on open, >= 44px tall, the row
//     wraps; each chip = a colour dot (filled on, hollow ring off, dashed offline) + the name (>= 15px), and a power glyph
//     with its own >= 44x44 hit area; the kicker says "All N lights" / "K of N selected";
//   - tapping a chip body only toggles its selection (no call); its power glyph switches just that member (light.turn_off /
//     turn_on {entity_id: member}); the pop-up's power key stays group-wide;
//   - service mapping: every member selected -> entity_id = the group; a subset -> one call with entity_id = the list of the
//     selected members (brightness_pct, turn_off for 0, color_temp_kelvin, hs_color, rgb_color); one member -> [that id];
//     a single light -> its own id;
//   - 0 selected: the brightness / white / colour blocks dim, are inert, send nothing, and "Pick a light above" shows;
//   - displayed values follow the selection: brightness = the average of the selected members that are on, a white key presses
//     in only when every selected member that is on shows it;
//   - colour temperature (whites + the kelvin slider) shows whenever a selected member supports color_temp, decided from the
//     members' own supported_color_modes (gs_sconces reports xy only) and with the colour sliders; a single light in hs mode
//     keeps it; the selection resets when the pop-up opens again.
// Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const errs = [], onErr = e => errs.push(e.message);
  page.on("pageerror", onErr);
  const calls = () => page.evaluate(() => window.__calls.length);
  const callsFrom = n => page.evaluate(n => window.__calls.slice(n).map(c => ({domain: c.domain, service: c.service, data: c.data})), n);
  const open = (entity, extra = {}) => page.evaluate(async ([entity, extra]) => {
    for (const s of [...document.querySelectorAll(".jam-sheet-host")].reverse()) window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
    await new Promise(r => setTimeout(r, 150));
    let e = window.__lg && window.__lg.card;
    if (!e || e._config.entity !== entity || JSON.stringify(extra) !== window.__lg.extra) {
      if (e) e.remove();
      e = document.createElement("jam-light");
      e.setConfig({type: "custom:jam-light", entity, ...extra}); e.hass = window.__hass;
      e.style.cssText = "position:absolute;left:0;top:0;width:300px;z-index:60";
      document.body.append(e);
      await new Promise(r => setTimeout(r, 250));
    }
    const b = [...e.shadowRoot.querySelectorAll("button")].find(x => /open light controls/.test(x.getAttribute("aria-label") || ""));
    if (!b) return false;
    b.click();
    await new Promise(r => setTimeout(r, 600));
    const hs = [...document.querySelectorAll(".jam-sheet-host")];
    window.__lg = {card: e, extra: JSON.stringify(extra), sr: hs[hs.length - 1].shadowRoot};
    return true;
  }, [entity, extra]);
  // what the pop-up shows now
  const view = () => page.evaluate(() => {
    const sr = window.__lg.sr, q = s => sr.querySelector(s), R = n => n.getBoundingClientRect();
    const chips = [...sr.querySelectorAll(".c-mch")].map(ch => {
      const pk = ch.querySelector(".c-mpk"), pw = ch.querySelector(".c-mpw"), dot = ch.querySelector(".c-mdt"), nm = ch.querySelector(".c-mnm");
      return {id: pk.dataset.key.slice(3), sel: pk.getAttribute("aria-pressed") === "true", h: R(ch).height, pw: [R(pw).width, R(pw).height], pwDis: pw.disabled,
        dot: dot.classList.contains("c-mdead") ? "dead" : dot.classList.contains("c-moff") ? "off" : "on", nameSize: parseFloat(getComputedStyle(nm).fontSize), name: nm.textContent};
    });
    const row = q(".c-msl"), title = q("h2"), kick = q(".kick"), bright = q('[role=slider][aria-label="Brightness"]');
    const blocks = [...sr.querySelectorAll(".body .c-blk")].map(b => ({lab: (b.querySelector(".c-lab") || {}).textContent || "", nosel: b.classList.contains("c-nosel"), inert: !!b.inert}));
    const pressedW = [...sr.querySelectorAll('.c-wh [aria-pressed="true"]')].map(b => b.dataset.key);
    const hint = q(".c-mhint");
    return {chips, row: !!row, underTitle: !!row && !!title && R(row).top >= R(title).bottom - 1 && row === sr.querySelector(".body").firstElementChild,
      wraps: !!row && getComputedStyle(row).flexWrap === "wrap", kick: kick ? kick.textContent : "", bright: bright ? +bright.getAttribute("aria-valuenow") : null,
      blocks, white: blocks.some(b => b.lab === "White"), ct: !!q('[role=slider][data-key="ct"]'), hue: !!q('[role=slider][data-key="hue"]'),
      pressedW, hint: hint ? [hint.textContent, parseFloat(getComputedStyle(hint).fontSize)] : null};
  });
  const click = sel => page.evaluate(sel => { const n = window.__lg.sr.querySelector(sel); if (!n) return false; n.click(); return true; }, sel);
  const press = async (sel, keys) => {
    await page.evaluate(sel => window.__lg.sr.querySelector(sel).focus(), sel);
    for (const k of keys) await page.keyboard.press(k);
    await page.waitForTimeout(400);
  };
  const act = async fn => { const n0 = await calls(); await fn(); await page.waitForTimeout(150); return callsFrom(n0); };
  const j = x => JSON.stringify(x);
  const ids = x => (Array.isArray(x) ? x.join("+") : x);

  // ---- a group, both members on at the same white; the group itself reports xy only ----
  check(await open("light.gs_sconces"), "light group: the Sconces pop-up opens");
  let v = await view();
  check(v.row && v.underTitle && v.wraps && v.chips.length === 2 && v.chips.every(c => c.sel) && v.chips.every(c => c.h >= 44) &&
    v.chips.every(c => c.pw[0] >= 44 && c.pw[1] >= 44) && v.chips.every(c => c.nameSize >= 15 && c.dot === "on") && v.chips.map(c => c.name).join() === "Left,Right" && /All 2 lights/.test(v.kick),
    `light group: a wrapping member row under the title, 2 chips all selected, >= 44px, power glyphs >= 44x44, names >= 15px without the group's name, kicker "All 2 lights" (${j(v)})`);
  check(v.white && v.ct && v.hue && v.pressedW.join() === "w2700" && v.bright === 50,
    `light group: whites + kelvin slider from the members' color_temp (the group reports xy), with the colour sliders; 2700 K pressed (both at 2700), brightness = the members' average 50 % (${j(v)})`);
  // every member selected: services go to the group
  let c = await act(() => click(".c-wh button")); // Cozy 2200 K, clamped to the members' shared range (2202 K)
  check(c.length === 1 && c[0].service === "turn_on" && c[0].data.entity_id === "light.gs_sconces" && c[0].data.color_temp_kelvin === 2202,
    `light group, all selected: a white key -> light.turn_on {entity_id: the group, color_temp_kelvin} (${j(c)})`);
  c = await act(() => press('[role=slider][aria-label="Brightness"]', ["End"]));
  check(c.length === 1 && c[0].service === "turn_on" && c[0].data.entity_id === "light.gs_sconces" && c[0].data.brightness_pct === 100,
    `light group, all selected: brightness End -> light.turn_on {entity_id: the group, brightness_pct: 100} (${j(c)})`);
  // tapping a chip body only selects
  c = await act(() => click('[data-key="ms:light.gs_sconce_r"]'));
  v = await view();
  check(!c.length && v.chips.map(x => x.sel).join() === "true,false" && /1 of 2 selected/.test(v.kick) && v.bright === 40 && v.pressedW.join() === "w2700",
    `light group: tapping a chip body toggles it (no call), kicker "1 of 2 selected", brightness = the selected member's 40 % (${j({c, v})})`);
  // one member selected: one call with entity_id = [that member]
  c = await act(() => click('[data-key="w5000"]'));
  check(c.length === 1 && c[0].service === "turn_on" && Array.isArray(c[0].data.entity_id) && ids(c[0].data.entity_id) === "light.gs_sconce_l" && c[0].data.color_temp_kelvin === 5000,
    `light group, one member: a white key -> light.turn_on {entity_id: [the member], color_temp_kelvin: 5000} (${j(c)})`);
  c = await act(() => press('[role=slider][aria-label="Brightness"]', ["Home"]));
  check(c.length === 1 && c[0].service === "turn_off" && ids(c[0].data.entity_id) === "light.gs_sconce_l" && Array.isArray(c[0].data.entity_id),
    `light group, one member: brightness 0 -> light.turn_off {entity_id: [the member]} (${j(c)})`);
  c = await act(() => press('[role=slider][data-key="hue"]', ["ArrowRight"]));
  check(c.length === 1 && c[0].service === "turn_on" && ids(c[0].data.entity_id) === "light.gs_sconce_l" && Array.isArray(c[0].data.hs_color),
    `light group, one member: the hue slider -> light.turn_on {entity_id: [the member], hs_color} (${j(c)})`);
  c = await act(() => click('[data-key="y0"]'));
  check(c.length === 1 && ids(c[0].data.entity_id) === "light.gs_sconce_l" && Array.isArray(c[0].data.rgb_color),
    `light group, one member: a saved colour -> light.turn_on {entity_id: [the member], rgb_color} (${j(c)})`);
  c = await act(() => press('[role=slider][data-key="ct"]', ["End"]));
  check(c.length === 1 && ids(c[0].data.entity_id) === "light.gs_sconce_l" && c[0].data.color_temp_kelvin === 6535,
    `light group, one member: the kelvin slider spans that member's range, End -> color_temp_kelvin 6535 to [the member] (${j(c)})`);
  // the chip's power glyph: just that member; the pop-up power key: the whole group
  c = await act(() => click('[data-key="mp:light.gs_sconce_r"]'));
  v = await view();
  check(c.length === 1 && c[0].service === "turn_off" && c[0].data.entity_id === "light.gs_sconce_r" && v.chips.map(x => x.sel).join() === "true,false",
    `light group: a chip's power glyph -> light.turn_off {entity_id: that member}, the selection unchanged (${j(c)})`);
  c = await act(() => click(".c-pwr"));
  check(c.length === 1 && c[0].service === "turn_off" && c[0].data.entity_id === "light.gs_sconces",
    `light group: the pop-up's power key stays group-wide with a subset selected (${j(c)})`);
  // nothing selected: the controls dim, take no input, send nothing; the hint shows
  await click('[data-key="ms:light.gs_sconce_l"]'); await page.waitForTimeout(100);
  v = await view();
  const aimed = v.blocks.filter(b => ["Brightness", "White", "Colour", "Your colours"].includes(b.lab));
  const hitW = await page.evaluate(() => { const b = window.__lg.sr.querySelector(".c-wh button"), r = b.getBoundingClientRect();
    const t = window.__lg.sr.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && b.contains(t); });
  c = await act(async () => { await click(".c-wh button"); await press('[role=slider][aria-label="Brightness"]', ["End"]); });
  check(v.chips.every(x => !x.sel) && /0 of 2 selected/.test(v.kick) && v.hint && v.hint[0] === "Pick a light above" && v.hint[1] >= 15 && aimed.length === 4 &&
    aimed.every(b => b.nosel && b.inert) && !hitW && !c.length,
    `light group, 0 selected: brightness / white / colour / your colours dim + inert, a tap and keys send nothing, hint "Pick a light above" (${j({v, hitW, c})})`);
  // the selection is not saved: the pop-up opens with every member selected again
  check(await open("light.gs_sconces"), "light group: the pop-up opens again");
  v = await view();
  check(v.chips.length === 2 && v.chips.every(x => x.sel) && /All 2 lights/.test(v.kick) && !v.hint && v.blocks.every(b => !b.nosel),
    `light group: reopening selects every member again (${j(v)})`);

  // ---- a subset of a 3-member group: one call with the list ----
  check(await open("light.stove_lights"), "light group: the 3-bulb Stove lights pop-up opens");
  await click('[data-key="ms:light.stove_3"]'); await page.waitForTimeout(100);
  c = await act(() => press('[role=slider][aria-label="Brightness"]', ["End"]));
  v = await view();
  check(c.length === 1 && c[0].service === "turn_on" && Array.isArray(c[0].data.entity_id) && ids(c[0].data.entity_id) === "light.stove_1+light.stove_2" && c[0].data.brightness_pct === 100 &&
    /2 of 3 selected/.test(v.kick) && !v.white,
    `light group, a subset: brightness -> one light.turn_on {entity_id: [stove_1, stove_2], brightness_pct}; hs-only members: no whites (${j({c, kick: v.kick, white: v.white})})`);

  // ---- 1 on + 1 off ----
  check(await open("light.gs_stove"), "light group: the Stove pair pop-up opens");
  v = await view();
  check(v.chips.map(x => x.dot).join() === "on,off" && v.bright === 80 && v.white && v.ct && v.hue && !v.pressedW.length,
    `light group, 1 on + 1 off: dot filled / hollow ring, brightness = the on member's 80 %, whites + kelvin slider + colour, no white pressed (hs) (${j(v)})`);
  await click('[data-key="ms:light.gs_stove_1"]'); await page.waitForTimeout(100);
  v = await view();
  c = await act(() => click('[data-key="w2700"]'));
  check(v.bright === 0 && c.length === 1 && ids(c[0].data.entity_id) === "light.gs_stove_2" && c[0].data.color_temp_kelvin === 2700,
    `light group, only the off member selected: brightness 0, a white -> [the off member] (${j({bright: v.bright, c})})`);

  // ---- 1 on + 1 unavailable ----
  check(await open("light.gs_hall"), "light group: the Hall pair pop-up opens");
  v = await view();
  check(v.chips.map(x => x.dot).join() === "on,dead" && v.chips[1].pwDis && !v.chips[0].pwDis && v.white && v.ct && !v.hue && v.pressedW.join() === "w4000",
    `light group, 1 unavailable: dashed dot + disabled power glyph on the offline chip, whites + kelvin slider (${j(v)})`);

  // ---- a single light in hs mode: no member row, colour temperature still there ----
  check(await open("light.gs_lamp"), "light group: a single hs light's pop-up opens");
  v = await view();
  c = await act(() => click('[data-key="w4000"]'));
  check(!v.row && v.white && v.ct && v.hue && c.length === 1 && c[0].data.entity_id === "light.gs_lamp" && c[0].data.color_temp_kelvin === 4000,
    `light single (hs mode): no member row, whites + kelvin slider with the colour sliders, a white -> {entity_id: the light} (${j({v, c})})`);

  await page.evaluate(() => { for (const s of [...document.querySelectorAll(".jam-sheet-host")].reverse()) window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
    if (window.__lg && window.__lg.card) window.__lg.card.remove(); delete window.__lg; });
  await page.waitForTimeout(200);
  page.off("pageerror", onErr);
  check(!errs.length, "light group: no page errors" + (errs.length ? " — " + errs.slice(0, 4).join("; ") : ""));
};
