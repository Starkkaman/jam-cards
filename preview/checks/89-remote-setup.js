// jam-remote-setup (Astrion remote setup, fixtures/89-remote-setup.js fakes the astrion_remote 0.6.0 websocket API):
// the HA100 drawn with 23 keys and their legends + leader lines (SC4's scene.turn_on without a target in red), a key's sheet
// (edit, validate, save = config/validate + config/set), a stale version (changed elsewhere: not saved, banner, Reload), a
// validation error (shown, nothing written), the config_changed event (every card reloads), pages (keyboard move + discard,
// pointer drag + save), settings (theme, timing slider, save; a voice select key calls select.select_option), maintenance
// (Reload config presses its button; Undo last change behind a confirm step), the read-only card of an integration without
// the API. Shots: preview/shots/remote-setup-{night,day}-1280.png (all four sections, a key sheet open) and
// remote-setup-phone-412.png (Day, keys with an open sheet + settings).
const path = require("path");
module.exports = async (page, check) => {
  const shots = path.join(__dirname, "..", "shots");
  const wait = ms => page.waitForTimeout(ms || 120);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  // in-page helpers: the cards by section / entry, a node in a card
  await ev(() => {
    window.__rs = {
      card: (s, e) => [...document.querySelectorAll("#view jam-remote-setup, .rs-probe jam-remote-setup")].find(c => c._config.section === s && c._config.entry_id === (e || "preview_astrion")),
      q: (s, sel, e) => { const c = window.__rs.card(s, e); return c && c.shadowRoot.querySelector(sel); },
      qa: (s, sel, e) => { const c = window.__rs.card(s, e); return c ? [...c.shadowRoot.querySelectorAll(sel)] : []; },
      type: (n, v) => { n.value = v; n.dispatchEvent(new Event(n.localName === "select" ? "change" : "input", {bubbles: true})); },
      sets: () => window.__rsFake.ws.filter(m => m.type === "astrion_remote/config/set"),
    };
  });
  await wait(200);

  // ---------- keys: the drawing, the legends, the flag ----------
  const k0 = await ev(() => {
    const R = window.__rs, sc4 = R.q("keys", '.r-le[data-k="sc4"]');
    return {keys: R.qa("keys", ".r-bd button[data-k]").length, legends: R.qa("keys", "button.r-le[data-k]").length, lines: R.qa("keys", ".r-ln path").length,
      sc4: sc4 ? sc4.textContent : "", sc4bad: !!(sc4 && sc4.querySelector(".r-bad")), screen: (R.q("keys", ".r-lcd") || {}).textContent,
      vol: (R.q("keys", '.r-le[data-k="vol_up"]') || {}).textContent};
  });
  check(k0.keys === 23 && k0.legends === 23 && k0.lines === 24, `remote setup keys: HA100 drawn with ${k0.keys} keys, ${k0.legends} legends, ${k0.lines} leader lines (23 + the screen)`);
  check(k0.sc4bad && /no target/.test(k0.sc4) && /Now/.test(k0.screen) && /Stereo vol \+.*Hold · repeats/.test(k0.vol),
    `remote setup keys: SC4 flagged in red (${k0.sc4}), screen shows the current page (${k0.screen}), Vol + reads "${k0.vol}"`);

  // ---------- night shot: the yellow key's sheet open ----------
  await ev(() => window.__rs.q("keys", '.r-bd button[data-k="yellow"]').click());
  await wait();
  const s0 = await ev(() => {
    const R = window.__rs, sh = R.q("keys", ".r-sh");
    return sh && {label: sh.getAttribute("aria-label"), type: (R.q("keys", '[data-f="ty-tap-choose"]') || {}).ariaPressed, ent: (R.q("keys", '[data-f="f-tap-entity"]') || {}).value,
      save: R.q("keys", '[data-f="sh-save"]').disabled, focus: (R.card("keys").shadowRoot.activeElement || {}).textContent};
  });
  check(!!s0 && s0.label === "Yellow key" && s0.type === "true" && s0.ent === "input_select.light_scenes" && s0.save === true && s0.focus === "Tap",
    `remote setup keys: a key opens its sheet (${JSON.stringify(s0)})`);
  const shoot = async (p, file) => {
    const box = await p.evaluate(() => {
      const cs = [...document.querySelectorAll("#view jam-remote-setup")].filter(c => c._config.entry_id === "preview_astrion").map(c => c.getBoundingClientRect());
      const x = Math.min(...cs.map(r => r.left)), y = Math.min(...cs.map(r => r.top)) + scrollY, r = Math.max(...cs.map(r => r.right)), b = Math.max(...cs.map(r => r.bottom)) + scrollY;
      return {x: Math.max(0, x - 8), y: Math.max(0, y - 8), width: r - x + 16, height: b - y + 16};
    });
    await p.screenshot({path: path.join(shots, file), clip: box, fullPage: true});
  };
  await shoot(page, "remote-setup-night-1280.png");

  // ---------- edit + save ----------
  await ev(() => window.__rs.type(window.__rs.q("keys", '[data-f="f-tap-title"]'), "Scenes"));
  const s1 = await ev(() => ({kick: window.__rs.q("keys", ".r-sh .r-lab").textContent, save: window.__rs.q("keys", '[data-f="sh-save"]').disabled}));
  await ev(() => window.__rs.q("keys", '[data-f="sh-save"]').click());
  await wait(250);
  const s2 = await ev(() => {
    const R = window.__rs, ws = window.__rsFake.ws.map(m => m.type), set = R.sets().pop();
    return {open: !!R.q("keys", ".r-sh"), order: ws.slice(-3).join(" "), title: set && set.config.keys.yellow.tap.title, ver: set && set.version,
      legend: R.q("keys", '.r-le[data-k="yellow"] .r-a').textContent, msg: (R.q("keys", ".r-foot .r-msgs") || {}).textContent};
  });
  check(s1.kick === "Editing · not saved" && !s1.save && !s2.open && /config\/validate astrion_remote\/config\/set/.test(s2.order) && s2.title === "Scenes" &&
    /^[0-9a-f]{16}$/.test(s2.ver || "") && s2.legend === "Pick · Scenes" && /Saved/.test(s2.msg || ""),
    `remote setup keys: edit → "${s1.kick}", Save validates then sets (${s2.order}, version ${s2.ver}), legend "${s2.legend}", "${s2.msg}"`);

  // ---------- stale version: not saved, banner, Reload ----------
  await ev(() => { window.__rsFake.bump(); window.__rs.q("keys", '.r-bd button[data-k="green"]').click(); });
  await wait();
  await ev(() => window.__rs.type(window.__rs.q("keys", '[data-f="f-tap-key"]'), "INFO"));
  await ev(() => window.__rs.q("keys", '[data-f="sh-save"]').click());
  await wait(250);
  const st = await ev(() => ({ban: (window.__rs.q("keys", ".r-ban") || {}).textContent || "", msg: (window.__rs.q("keys", ".r-sh .r-msgs") || {}).textContent || "",
    pages: (window.__rs.q("pages", ".r-ban") || {}).textContent || ""}));
  await ev(() => [...window.__rs.qa("keys", ".r-ban button")].find(b => b.textContent === "Reload").click());
  await wait(250);
  const st2 = await ev(() => ({ban: !!window.__rs.q("keys", ".r-ban"), sheet: !!window.__rs.q("keys", ".r-sh"), green: window.__rsFake.db.preview_astrion.config.keys.green.tap.key,
    legend: window.__rs.q("keys", '.r-le[data-k="green"] .r-a').textContent}));
  check(/Changed elsewhere/.test(st.ban) && /changed elsewhere/.test(st.msg) && /Changed elsewhere/.test(st.pages) && !st2.ban && !st2.sheet && st2.green === "MEDIA_AUDIO_TRACK",
    `remote setup: a stale version is not saved ("${st.msg}"), every card shows the banner, Reload clears it (banner ${st2.ban}, green still ${st2.green}: "${st2.legend}")`);

  // ---------- validation error: shown, nothing written ----------
  const nSet2 = await ev(() => window.__rs.sets().length);
  await ev(() => window.__rs.q("keys", '.r-bd button[data-k="sc2"]').click());
  await wait();
  await ev(() => window.__rs.q("keys", '[data-f="ty-tap-page"]').click());
  await wait(60);
  await ev(() => window.__rs.q("keys", '[data-f="sh-save"]').click());
  await wait(250);
  const va = await ev(() => ({msg: (window.__rs.q("keys", ".r-sh .r-msgs") || {}).textContent || "", sets: window.__rs.sets().length, open: !!window.__rs.q("keys", ".r-sh")}));
  await ev(() => window.__rs.q("keys", '[data-f="sh-cancel"]').click());
  await wait(60);
  check(/SC2 · Tap: page missing/.test(va.msg) && va.sets === nSet2 && va.open, `remote setup keys: a validation error stays in the sheet, nothing written ("${va.msg}")`);

  // ---------- the config_changed event: every card reloads ----------
  const hold0 = await ev(() => window.__rs.q("settings", '[data-f="tm-hold_ms"]').value);
  await ev(() => window.__rsFake.change());
  await wait(250);
  const hold1 = await ev(() => window.__rs.q("settings", '[data-f="tm-hold_ms"]').value);
  check(Number(hold1) === Number(hold0) + 10, `remote setup: astrion_remote_config_changed reloads the cards (hold ${hold0} → ${hold1} ms)`);

  // ---------- pages: keyboard move + discard, pointer drag + save ----------
  const p0 = await ev(() => ({cols: window.__rs.qa("pages", ".r-pc[data-pi]").length, rows: window.__rs.qa("pages", ".r-sec").length,
    kick: (window.__rs.q("pages", ".r-pc .r-sec .r-lab") || {}).textContent}));
  await ev(() => window.__rs.q("pages", ".r-hd").focus());
  await page.keyboard.press("ArrowDown");
  await wait(60);
  const p1 = await ev(() => ({bar: (window.__rs.q("pages", ".r-bar") || {}).hidden, lab: (window.__rs.q("pages", ".r-bar .r-lab") || {}).textContent,
    second: window.__rs.qa("pages", '.r-pc[data-pi="0"] .r-sec .r-lab')[1].textContent, focus: (window.__rs.card("pages").shadowRoot.activeElement || {}).className}));
  await ev(() => window.__rs.q("pages", '[data-f="bar-discard"]').click());
  await wait(60);
  const p2 = await ev(() => ({bar: window.__rs.q("pages", ".r-bar").hidden, first: window.__rs.q("pages", '.r-pc[data-pi="0"] .r-sec .r-lab').textContent}));
  check(p0.cols === 4 && p0.rows === 17 && /^Now playing · while playing · 5 buttons$/.test(p0.kick) && p1.bar === false && p1.lab === "Unsaved changes" &&
    /^Now playing/.test(p1.second) && p1.focus === "r-hd" && p2.bar === true && /^Now playing/.test(p2.first),
    `remote setup pages: ${p0.cols} pages, ${p0.rows} sections ("${p0.kick}"); arrow down moves (focus kept), Discard restores`);
  const hd = await page.evaluateHandle(() => window.__rs.qa("pages", '.r-pc[data-pi="3"] .r-hd')[1]);
  const to = await page.evaluateHandle(() => window.__rs.qa("pages", '.r-pc[data-pi="2"] .r-sec')[0]);
  await hd.scrollIntoViewIfNeeded();
  const a = await hd.boundingBox(), bb = await to.boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + 4, {steps: 6});
  await page.mouse.up();
  await wait(60);
  await ev(() => window.__rs.q("pages", '[data-f="bar-save"]').click());
  await wait(250);
  const p3 = await ev(() => { const set = window.__rs.sets().pop(), pg = set && set.config.pages; return pg && {room: pg[2].sections[0].type, title: pg[2].sections[0].title, music: pg[3].sections.length}; });
  check(!!p3 && p3.room === "tiles" && p3.title === "Players" && p3.music === 1, `remote setup pages: dragging Music's "Players" to the top of Room saves it there (${JSON.stringify(p3)})`);

  // ---------- settings ----------
  await ev(() => window.__rs.q("settings", '[data-f="th-day"]').click());
  await wait(60);
  await ev(() => window.__rs.q("settings", '[data-f="tm-double_ms"]').focus());
  await page.keyboard.press("ArrowRight");
  await ev(() => window.__rs.q("settings", '[data-f="bar-save"]').click());
  await wait(250);
  const se = await ev(() => { const set = window.__rs.sets().pop(); return {theme: set.config.theme, dbl: set.config.timings.double_ms}; });
  const calls0 = await ev(() => window.__calls.length);
  await ev(() => window.__rs.q("settings", '[data-f="sel-select.astrion_remote_assistant-Home Assistant"]').click());
  await wait(60);
  const vc = await ev(n => window.__calls.slice(n).map(c => `${c.domain}.${c.service} ${c.data.entity_id} ${c.data.option}`).join(), calls0);
  check(se.theme.mode === "day" && se.theme.calm === false && se.dbl === 360 && /select\.select_option select\.astrion_remote_assistant Home Assistant/.test(vc),
    `remote setup settings: theme Day + double tap 360 ms saved (${JSON.stringify(se)}), voice key → ${vc}`);

  // ---------- maintenance ----------
  const calls1 = await ev(() => window.__calls.length);
  await ev(() => window.__rs.q("maintenance", '[data-f="m-reload"]').click());
  await ev(() => window.__rs.q("maintenance", '[data-f="m-undo"]').click());
  await wait(60);
  const m0 = await ev(n => ({calls: window.__calls.slice(n).map(c => `${c.domain}.${c.service} ${c.data.entity_id}`).join(), conf: (window.__rs.q("maintenance", ".r-conf") || {}).textContent || "",
    undone: window.__rsFake.ws.filter(m => /undo_reset/.test(m.type)).length}), calls1);
  await ev(() => window.__rs.q("maintenance", '[data-f="cf-go"]').click());
  await wait(300);
  const m1 = await ev(() => ({undone: window.__rsFake.ws.filter(m => /undo_reset/.test(m.type)).length, msg: (window.__rs.q("maintenance", ".r-msgs") || {}).textContent,
    mode: (window.__rs.q("settings", '[data-f="th-night"]') || {}).ariaPressed}));
  check(/button\.press button\.astrion_remote_reload_config/.test(m0.calls) && /Undo change/.test(m0.conf) && m0.undone === 0 && m1.undone === 1 && /undone/.test(m1.msg || ""),
    `remote setup maintenance: Reload config → ${m0.calls}; Undo asks first, then config/undo_reset ("${m1.msg}")`);

  // ---------- read-only: an integration without the API ----------
  const ro = await ev(() => ({ban: (window.__rs.q("keys", ".r-ban", "preview_astrion_old") || {}).textContent || "",
    dis: window.__rs.qa("keys", ".r-bd button", "preview_astrion_old").every(b => b.disabled), legends: window.__rs.qa("keys", "button.r-le", "preview_astrion_old").length}));
  check(/Editing needs Astrion Remote integration 0\.6/.test(ro.ban) && ro.dis && ro.legends === 0, `remote setup: read-only without the API ("${ro.ban}")`);

  // ---------- day + phone shots (fresh pages) ----------
  const browser = page.context().browser();
  const day = await browser.newPage();
  await day.setViewportSize({width: 1280, height: 900});
  await day.goto(page.url().replace(/\?.*$/, "") + "?mode=light");
  await day.waitForFunction(() => window.__ready);
  await day.evaluate(async () => {
    await new Promise(r => setTimeout(r, 300));
    const c = [...document.querySelectorAll("#view jam-remote-setup")].find(c => c._config.section === "keys" && c._config.entry_id === "preview_astrion");
    c.shadowRoot.querySelector('.r-bd button[data-k="sc4"]').click();
    await new Promise(r => setTimeout(r, 100));
    const t = c.shadowRoot.querySelector('[data-f="f-tap-target"]');
    t.value = "scene.movie_night"; t.dispatchEvent(new Event("input", {bubbles: true}));
    await document.fonts.ready; await new Promise(r => setTimeout(r, 300));
  });
  await shoot(day, "remote-setup-day-1280.png");
  const dsh = await day.evaluate(() => { const c = [...document.querySelectorAll("#view jam-remote-setup")].find(c => c._config.section === "keys" && c._config.entry_id === "preview_astrion"); return c.shadowRoot.querySelector(".r-sh .r-lab").textContent; });
  await day.close();
  const ph = await browser.newPage();
  await ph.setViewportSize({width: 412, height: 900});
  await ph.goto(page.url().replace(/\?.*$/, "") + "?mode=light&view=none");
  await ph.waitForFunction(() => window.__ready);
  const phone = await ph.evaluate(async () => {
    const box = document.createElement("div"); box.className = "rs-probe"; box.style.cssText = "display:grid;gap:12px;padding:8px";
    document.body.append(box);
    const mk = s => { const e = document.createElement("jam-remote-setup"); e.setConfig({type: "custom:jam-remote-setup", section: s, entry_id: "preview_astrion"}); e.hass = window.__hass; box.append(e); return e; };
    const k = mk("keys"); mk("settings");
    await new Promise(r => setTimeout(r, 300));
    k.shadowRoot.querySelector('.r-bd button[data-k="vol_up"]').click();
    await document.fonts.ready; await new Promise(r => setTimeout(r, 300));
    const out = [...box.querySelectorAll("jam-remote-setup")].flatMap(c => [...c.shadowRoot.querySelectorAll("*")]).filter(n => n.getClientRects().length && n.getBoundingClientRect().right > 412.5).map(n => n.className);
    return {lg: getComputedStyle(k.shadowRoot.querySelector(".r-lg")).position, sheet: !!k.shadowRoot.querySelector(".r-sh"), hm: (k.shadowRoot.querySelector('[data-f="hm-repeat"]') || {}).ariaPressed, out};
  });
  await ph.locator(".rs-probe").screenshot({path: path.join(shots, "remote-setup-phone-412.png")});
  await ph.close();
  check(/Editing/.test(dsh) && phone.lg === "static" && phone.sheet && phone.hm === "true" && !phone.out.length,
    `remote setup shots: day sheet "${dsh}", phone legend as a list + sheet under it (Vol + held: repeat ${phone.hm}), nothing wider than 412px ${phone.out.slice(0, 3).join(" ")}` +
    " → preview/shots/remote-setup-{night,day}-1280.png, remote-setup-phone-412.png");
  // leave the page as found for the later checks: no open sheet, no confirm, no draft
  await ev(() => { for (const c of document.querySelectorAll("#view jam-remote-setup")) { c._kd = null; c._draft = null; c._confirm = null; c._msgs = null; c._add = null; c._redraw(); } });
  await wait(100);
};
