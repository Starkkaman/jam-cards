// jam-tv with Jamfin in the Hi-Fi look (1.9.0, preview/fixtures/65-tv-jamfin.js). The cards here are the check's own (the
// 70-tv living room TV config from the page, hass = a fixture variant), on pages of their own:
//   1. each phone (360x720, 390x844, 411x840): the face (playing, paused, credits, legacy), the pop-up and its Audio
//      picker: no horizontal overflow, text >= 12px, targets >= 44px; at 360x720 the pop-up's Jamfin block, keys, volume and
//      Remote / power fit with no scrolling (Source follows below) and the Audio picker fits;
//   2. 390x844: the face's words and keys (Playing / Paused · Jamfin, chapter kicker, "ends", previous chapter / play-pause /
//      next chapter, Skip intro / credits, Remote / Source as without Jamfin, what's playing = a button that opens the pop-up
//      (aria-label, >= 44px, focus ring); offline / idle / jamfin_entity false = the
//      plain TV face), the position ticks; every call: play-pause = media_player.media_play_pause on Jamfin's player, chapter
//      keys / Skip = button.press, the scrubber release = jamfin.seek (config entry, position), Chapter / Audio / Subtitles
//      pickers = select.select_option; chapter ticks (the chapters list, else the starts seen); auto-detect (the player whose
//      device matches the TV's name among two; the only one; none; jamfin_entity false / explicit); jamfin_entity
//      validation; not_in_foreground: TV on, open the Jamfin source, "Opening Jamfin on the TV…", retry once, then the error;
//      the retired jam-jamfin stub (one line, not in customCards);
//   3. kiosk sheet (jam-kiosk dock, the 87 ks_tv config + jamfin_entity) at 1024x768 and 961x601: Jamfin's block in the
//      left column, the Chapter picker in place on the right; no body scroll, no overflow, kiosk text >= 15px.
// JAM_TVJF_SHOTS=<dir> saves: face-playing-390-night, pop-top-390-night, pop-audio-390-night, face-playing-1280-day,
// kiosk-1024-night (+ kiosk-chapters-1024-night). Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const fs = require("fs");
  const SHOTS = process.env.JAM_TVJF_SHOTS || "";
  const canShoot = !!SHOTS && (() => { try { fs.mkdirSync(SHOTS, {recursive: true}); return true; } catch (e) { return false; } })();
  const MP = "media_player.phoster_3", MP2 = "media_player.bedroom_shield_jamfin", TV = "media_player.living_room_phoster_android_tv", ENTRY = "01JFENTRY0PHOSTER";
  const j = x => JSON.stringify(x), errs = [];
  const browser = page.context().browser();
  const urlFor = mode => { const u = new URL(page.url()); u.searchParams.set("mode", mode); return u.toString(); };
  const setup = p => p.evaluate(TV => {
    const pick = (tag, f) => [...document.querySelectorAll("#view " + tag)].find(f);
    const tvCard = pick("jam-tv", e => e._config && e._config.media_player === TV && (e._config.sources || []).length);
    window.__tvCfg = tvCard ? JSON.parse(JSON.stringify(tvCard._config)) : null;
    const ks = pick("jam-tv", e => e._config && e._config.media_player === "media_player.ks_tv");
    window.__ksCfg = ks ? JSON.parse(JSON.stringify(ks._config)) : null;
    const spk = pick("jam-speaker", e => e._config && e._config.entity === "media_player.ks_speaker");
    window.__spkCfg = spk ? JSON.parse(JSON.stringify(spk._config)) : null;
    window.__tjPop = () => { const hs = [...document.querySelectorAll(".jam-sheet-host")]; return hs.length ? hs[hs.length - 1].shadowRoot : null; };
    window.__tjClose = async () => { for (let i = 0; i < 3 && window.__tjPop(); i++) { window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true})); await new Promise(r => setTimeout(r, 150)); } };
    window.__tjMount = async (variant, cfg, width, mut) => {
      await window.__tjClose();
      if (window.__tj && window.__tj.card) window.__tj.card.remove();
      const v = document.getElementById("view"); if (v) v.style.display = "none";
      let h = window.__jamfin.apply(window.__hass, variant);
      if (mut) h = mut(h);
      const e = document.createElement("jam-tv");
      e.setConfig({...window.__tvCfg, ...(cfg || {})}); e.hass = h;
      e.style.cssText = `position:absolute;left:8px;top:8px;width:${width}px;z-index:60;display:block`;
      document.body.append(e);
      window.__tj = {card: e, h};
      await new Promise(r => setTimeout(r, 250));
      return true;
    };
    window.__tjSet = async variant => { const h = window.__jamfin.apply(window.__hass, variant); window.__tj.h = h; window.__tj.card.hass = h; await new Promise(r => setTimeout(r, 150)); };
    window.__tjClick = async (where, k, wait) => {
      const root = where === "card" ? window.__tj.card.shadowRoot : window.__tjPop();
      const n = root && root.querySelector(`[data-key="${CSS.escape(k)}"]`);
      if (!n) return false;
      n.click(); await new Promise(r => setTimeout(r, wait == null ? 200 : wait)); return true;
    };
    /* Layout facts: overflow, small text, small targets (card + the open pop-up), the pop-up's body scroll. */
    window.__tjFacts = (floor) => {
      const out = {small: [], tiny: [], over: []}, F = floor || 11.5;
      const R = n => n.getBoundingClientRect(), shown = n => n.getClientRects().length > 0 && getComputedStyle(n).visibility !== "hidden";
      const hit = n => { const b = getComputedStyle(n, "::before"); return Math.max(R(n).height, b.content !== "none" && b.position === "absolute" ? R(n).height + 8 : 0); };
      const scan = (root, box, scope) => {
        const W = Math.min(innerWidth, box.right) + 1, L = Math.max(0, box.left) - 1;
        for (const n of root.querySelectorAll("*")) {
          if (n.closest("svg") || !shown(n)) continue;
          const r = R(n);
          if (r.width && (r.right > W || r.left < L) && getComputedStyle(n).position !== "fixed") out.over.push(scope + ":" + (n.className && n.className.baseVal == null ? n.className : n.tagName) + ":" + Math.round(r.left) + "-" + Math.round(r.right));
          if (n.matches("button, a, input, [role=slider]") && !n.closest("[inert]") && !n.disabled) {
            const h = n.getAttribute("role") === "slider" ? hit(n) : r.height;
            if (h < 43.5 || r.width < 43.5) out.small.push(scope + ":" + (n.getAttribute("aria-label") || n.textContent || n.className).slice(0, 24) + ":" + Math.round(r.width) + "x" + Math.round(h));
          }
        }
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let t = tw.nextNode(); t; t = tw.nextNode()) {
          const pe = t.parentElement;
          if (!t.nodeValue.trim() || !pe || pe.closest("style, svg") || !shown(pe)) continue;
          const fz = parseFloat(getComputedStyle(pe).fontSize);
          if (fz < F) out.tiny.push(scope + ":" + t.nodeValue.trim().slice(0, 20) + ":" + fz);
        }
      };
      const card = window.__tj && window.__tj.card;
      if (card && card.isConnected) { scan(card.shadowRoot, R(card), "card"); const cm = card.shadowRoot.querySelector(".c-cm"); out.cardOver = cm ? cm.scrollWidth - cm.clientWidth : -1; }
      const pop = window.__tjPop();
      if (pop) {
        const face = pop.querySelector(".sheet > .face"), body = pop.querySelector(".body");
        scan(pop, R(face), "pop");
        out.pop = {scrollH: body.scrollHeight, clientH: body.clientHeight, sw: body.scrollWidth - body.clientWidth, faceBottom: Math.round(R(face).bottom), vh: innerHeight};
      }
      out.docOver = document.documentElement.scrollWidth - innerWidth;
      return out;
    };
    /* The face as words. */
    window.__tjFace = () => {
      const sr = window.__tj.card.shadowRoot, q = s => sr.querySelector(s), t = s => (q(s) || {}).textContent || "";
      return {word: t(".c-pn .c-wd"), title: t(".jfwh .c-mtitle") || t(".c-what .c-mtitle"), kick: t(".jfwh .c-lab"), sub: t(".jfwh .c-msub"),
        keys: [...sr.querySelectorAll("[data-key]")].map(k => k.dataset.key), play: t('[data-key="jf:play"]'), skip: t('[data-key="jf:skip"]'), status: t(".jfstt"),
        art: (q(".jfwh img.jfart") || {}).src || ""};
    };
  }, TV);
  const mkPage = async (w, h, mode) => {
    const p = await browser.newPage({viewport: {width: w, height: h}});
    p.on("pageerror", e => errs.push(`${w}: ${e.message}`));
    p.on("console", m => { if (m.type() === "error") errs.push(`${w} console: ${m.text()}`); });
    await p.goto(urlFor(mode || "dark")); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
    await setup(p);
    return p;
  };
  const shot = async (p, name, clip) => { if (!canShoot) return; await p.screenshot({path: `${SHOTS}/${name}.png`, ...(clip ? {clip} : {})}); };
  const cardClip = p => p.evaluate(() => { const r = window.__tj.card.getBoundingClientRect(); return {x: Math.max(0, r.left - 8), y: Math.max(0, r.top - 8), width: r.width + 16, height: r.height + 16}; });
  const openPop = async p => { const ok = await p.evaluate(() => window.__tjClick("card", "jf:open", 450)); return ok && !!(await p.evaluate(() => !!window.__tjPop())); };

  /* ---------- 1. every phone: layout facts ---------- */
  for (const [w, h] of [[360, 720], [390, 844], [411, 840]]) {
    const p = await mkPage(w, h), cw = w - 16;
    const have = await p.evaluate(() => !!window.__tvCfg);
    check(have, `tv+jamfin ${w}: the 70-tv living room TV config is on the page`);
    if (!have) { await p.close(); continue; }
    for (const v of ["playing", "paused", "credits", "legacy"]) {
      await p.evaluate(([v, cw]) => window.__tjMount(v, {}, cw), [v, cw]);
      const f = await p.evaluate(() => window.__tjFacts());
      check(!f.over.length && f.cardOver <= 0 && f.docOver <= 0, `tv+jamfin ${w}x${h} face ${v}: no horizontal overflow (${f.over.slice(0, 4).join(", ")} ${f.cardOver})`);
      check(!f.tiny.length, `tv+jamfin ${w}x${h} face ${v}: text >= 12px (${f.tiny.slice(0, 4).join(", ")})`);
      check(!f.small.length, `tv+jamfin ${w}x${h} face ${v}: targets >= 44px (${f.small.slice(0, 4).join(", ")})`);
      if (v === "credits" || v === "legacy") continue;
      const ok = await openPop(p), g = await p.evaluate(() => window.__tjFacts());
      check(ok && g.pop, `tv+jamfin ${w}x${h} pop ${v}: tapping what's playing opens the TV pop-up`);
      if (!g.pop) continue;
      check(!g.over.length && g.pop.sw <= 0 && g.docOver <= 0, `tv+jamfin ${w}x${h} pop ${v}: no horizontal overflow (${g.over.slice(0, 4).join(", ")} sw ${g.pop.sw})`);
      check(!g.tiny.length, `tv+jamfin ${w}x${h} pop ${v}: text >= 12px (${g.tiny.slice(0, 4).join(", ")})`);
      check(!g.small.length, `tv+jamfin ${w}x${h} pop ${v}: targets >= 44px (${g.small.slice(0, 4).join(", ")})`);
      // 360x720: Jamfin's block, its keys, the volume and Remote / power fit with no scrolling (the Source grid follows below,
      // as in the TV pop-up without Jamfin).
      if (w === 360) { const fit = await p.evaluate(() => { const b = window.__tjPop().querySelector(".body"), k2 = b.querySelector('[data-key="power"]');
          return {k2: k2 ? Math.round(k2.getBoundingClientRect().bottom) : 9999, body: Math.round(b.getBoundingClientRect().bottom), top: b.scrollTop}; });
        check(fit.top === 0 && fit.k2 <= fit.body + 1 && g.pop.faceBottom <= g.pop.vh + 1, `tv+jamfin 360x720 pop ${v}: Jamfin, keys, volume and Remote / power fit without scrolling (${j(fit)}, bottom ${g.pop.faceBottom})`); }
      const pk = await p.evaluate(() => window.__tjClick("pop", "jf:pk:audio", 250)), a = await p.evaluate(() => window.__tjFacts());
      check(pk && a.pop && !a.over.length && !a.tiny.length && !a.small.length, `tv+jamfin ${w}x${h} pop ${v} audio picker: opens, no overflow / small text / small targets (${[...(a.over || []), ...(a.tiny || []), ...(a.small || [])].slice(0, 4)})`);
      if (w === 360) check(a.pop && a.pop.scrollH <= a.pop.clientH + 1, `tv+jamfin 360x720 audio picker: fits, no body scroll (${a.pop && a.pop.scrollH} / ${a.pop && a.pop.clientH})`);
    }
    await p.close();
  }

  /* ---------- 2. 390x844: words, keys, calls ---------- */
  const p = await mkPage(390, 844), CW = 374;
  const calls = () => p.evaluate(() => window.__calls.splice(0).map(c => ({d: c.domain, s: c.service, data: {...(c.data || {}), ...(c.target || {})}})));
  const reset = () => p.evaluate(() => { window.__calls.length = 0; });
  const has = (cs, d, s, data) => cs.some(c => c.d === d && c.s === s && Object.keys(data).every(k => j(c.data[k]) === j(data[k])));
  const click = (where, k, wait) => p.evaluate(([w, k, t]) => window.__tjClick(w, k, t), [where, k, wait]);
  const mount = (v, cfg) => p.evaluate(([v, cfg, cw]) => window.__tjMount(v, cfg, cw), [v, cfg || {}, CW]);
  const face = () => p.evaluate(() => window.__tjFace());

  await mount("playing");
  const f1 = await face();
  check(f1.word === "Playing · Jamfin" && f1.title === "Arrival" && f1.kick === "The Heptapods" && /^42:\d\d \/ 1:56:00 · ends \d{1,2}:\d\d$/.test(f1.sub),
    `tv+jamfin face playing: word, title, chapter kicker, time + ends line (${j(f1)})`);
  check(/^data:image\/svg/.test(f1.art), `tv+jamfin face: the poster image entity's picture (${f1.art.slice(0, 30)})`);
  const kk = ["jf:prev", "jf:play", "jf:next", "remote", "source", "jf:open"];
  check(kk.every(k => f1.keys.includes(k)) && !f1.keys.includes("rew") && !f1.keys.includes("play_pause") && !f1.keys.includes("jf:skip") && f1.play === "Pause",
    `tv+jamfin face playing: previous chapter / Pause / next chapter, Remote + Source, the now-playing button, no TV transport, no Skip (${f1.keys})`);
  const vol = await p.evaluate(() => !!window.__tj.card.shadowRoot.querySelector(".c-vrow"));
  check(vol, "tv+jamfin face: the TV's volume stays");
  const row = await p.evaluate(() => { const r = window.__tj.card.shadowRoot.querySelector('[data-key="remote"]').parentElement; return {cls: r.className, keys: [...r.querySelectorAll("[data-key]")].map(k => k.textContent)}; });
  check(j(row.keys) === j(["Remote", "Source"]) && row.cls === "c-k2" && !f1.keys.includes("jf:now"), `tv+jamfin face: the Remote / Source row as without Jamfin, no Now playing key (${j(row)})`);
  const btn = await p.evaluate(() => { const b = window.__tj.card.shadowRoot.querySelector('[data-key="jf:open"]'); if (!b) return null; b.focus({focusVisible: true});
    const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
    return {tag: b.tagName, aria: b.getAttribute("aria-label"), h: Math.round(r.height), w: Math.round(r.width), art: !!b.querySelector(".jfart"), title: (b.querySelector(".c-mtitle") || {}).textContent, ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2}; });
  check(btn && btn.tag === "BUTTON" && btn.aria === "Arrival: open now playing" && btn.h >= 44 && btn.w >= 44 && btn.art && btn.title === "Arrival",
    `tv+jamfin face: what's playing (artwork + words) is a button "Arrival: open now playing", >= 44px (${j(btn)})`);
  await p.keyboard.press("Tab"); await p.keyboard.press("Shift+Tab");
  const ring = await p.evaluate(() => { const b = window.__tj.card.shadowRoot.activeElement; if (!b || b.dataset.key !== "jf:open") return {focused: b && b.dataset && b.dataset.key}; const cs = getComputedStyle(b); return {ring: cs.outlineStyle, w: cs.outlineWidth}; });
  check(ring.ring === "solid" && parseFloat(ring.w) >= 2, `tv+jamfin face: the now-playing button has a focus ring (${j(ring)})`);
  await p.waitForTimeout(1300);
  const f1b = await face();
  check(f1b.sub !== f1.sub, `tv+jamfin face playing: the position ticks (${f1.sub} -> ${f1b.sub})`);
  await p.evaluate(() => { const a = window.__tj.card.shadowRoot.activeElement; if (a) a.blur(); });
  await shot(p, "face-playing-390-night", await cardClip(p));
  for (const [k, d, s, data] of [["jf:play", "media_player", "media_play_pause", {entity_id: MP}], ["jf:prev", "button", "press", {entity_id: "button.phoster_previous_chapter"}],
    ["jf:next", "button", "press", {entity_id: "button.phoster_next_chapter"}]]) {
    await reset(); const ok = await click("card", k); const cs = await calls();
    check(ok && has(cs, d, s, data) && cs.length === 1, `tv+jamfin face ${k}: ${d}.${s} ${j(data)} (${j(cs)})`);
  }
  await mount("paused");
  const f2 = await face();
  check(f2.word === "Paused · Jamfin" && f2.play === "Play" && f2.skip === "Skip intro" && f2.kick === "The Shells", `tv+jamfin face paused: Paused · Jamfin, Play, Skip intro, chapter (${j(f2)})`);
  await p.waitForTimeout(1200);
  check((await face()).sub === f2.sub, "tv+jamfin face paused: the position stands still");
  await reset(); await click("card", "jf:skip");
  { const cs = await calls(); check(has(cs, "button", "press", {entity_id: "button.phoster_skip_segment"}), `tv+jamfin Skip intro: button.press skip_segment (${j(cs)})`); }
  await mount("credits");
  check((await face()).skip === "Skip credits", "tv+jamfin face: Skip credits while the segment sensor says credits");
  for (const [v, cfg, why] of [["offline", {}, "jamfin_online false"], ["idle", {}, "Jamfin idle"], ["playing", {jamfin_entity: false}, "jamfin_entity false"]]) {
    await mount(v, cfg);
    const f = await face();
    check(!f.keys.some(k => /^jf:/.test(k)) && f.keys.includes("play_pause") && !/· Jamfin$/.test(f.word),
      `tv+jamfin ${why}: the plain TV face (${j({word: f.word, keys: f.keys})})`);
  }

  // The pop-up: block, rows, scrubber, pickers
  await mount("playing");
  await openPop(p);
  const pop = await p.evaluate(() => {
    const r = window.__tjPop(), t = s => (r.querySelector(s) || {}).textContent || "";
    return {lab: t(".jfnp .jfhd .c-lab"), title: t(".jfnp .c-mtitle"), line: t(".jfnp .jfhd .jfrt"), rows: [...r.querySelectorAll(".jfrow")].map(b => b.textContent),
      first: (r.querySelector(".body > *") || {}).className || "", keys: [...r.querySelectorAll("[data-key]")].map(k => k.dataset.key), ticks: r.querySelectorAll(".jftk").length};
  });
  check(/jfnp/.test(pop.first) && pop.lab === "Playing · Jamfin" && pop.title === "Arrival" && /^\d+:\d\d \/ 1:56:00 · ends/.test(pop.line), `tv+jamfin pop: Jamfin's block first (${j(pop)})`);
  check(pop.rows.length === 3 && /^Chapter5 \/ 12 · The Heptapods/.test(pop.rows[0]) && /^AudioEnglish/.test(pop.rows[1]) && /^SubtitlesOff/.test(pop.rows[2]),
    `tv+jamfin pop: Chapter / Audio / Subtitles rows with their values (${pop.rows})`);
  check(["jf:prev", "jf:play", "jf:next", "remote", "power"].every(k => pop.keys.includes(k)) && pop.keys.some(k => /^src:/.test(k)) && !pop.keys.includes("rew"),
    `tv+jamfin pop: Jamfin's transport, Remote / power, Source (${pop.keys.filter(k => !/^src:/.test(k))})`);
  check(pop.ticks === 11, `tv+jamfin scrubber: a tick per chapter from the chapters list (${pop.ticks} of 11 after 0:00)`);
  await shot(p, "pop-top-390-night");
  await reset();
  const sc = p.locator(".jam-sheet-host [data-key='jf:seek']").last();
  const bb = await sc.boundingBox();
  if (bb) {
    await p.mouse.move(bb.x + bb.width * .5, bb.y + bb.height / 2); await p.mouse.down();
    await p.mouse.move(bb.x + bb.width * .6, bb.y + bb.height / 2, {steps: 4});
    const mid = await calls();
    await p.mouse.move(bb.x + bb.width * .75, bb.y + bb.height / 2, {steps: 4}); await p.mouse.up(); await p.waitForTimeout(250);
    const cs = await calls(), sk = cs.find(c => c.d === "jamfin" && c.s === "seek");
    check(!mid.length && sk && sk.data.config_entry_id === ENTRY && Math.abs(sk.data.position - 6960 * .75) < 200 && cs.length === 1,
      `tv+jamfin scrubber: one jamfin.seek on release, near 75% (${j(cs)}; during the drag ${mid.length})`);
  } else check(false, "tv+jamfin scrubber: found");
  for (const [k, ent, opt] of [["audio", "select.phoster_audio_track", "English · Stereo"], ["subs", "select.phoster_subtitles", "English"], ["chap", "select.phoster_chapter", "Time"]]) {
    await reset();
    const ok = await click("pop", "jf:pk:" + k, 250);
    const view = await p.evaluate(() => { const r = window.__tjPop(); return {title: (r.querySelector(".jfpht") || {}).textContent, opts: [...r.querySelectorAll(".jfopt")].map(b => b.textContent),
      on: [...r.querySelectorAll('.jfopt[aria-pressed="true"]')].map(b => b.textContent)}; });
    if (k === "audio") await shot(p, "pop-audio-390-night");
    if (k === "chap") check(view.opts.length === 12 && view.opts[4] === "The Heptapods38:00" && view.opts[0] === "Opening0:00" && view.on[0] === "The Heptapods38:00", `tv+jamfin chapter picker: names with start times, the current one on (${view.opts.slice(0, 5)})`);
    const picked = await click("pop", "jf:opt:" + opt, 250);
    const cs = await calls(), back = await p.evaluate(() => !!window.__tjPop().querySelector(".jfnp"));
    check(ok && picked && has(cs, "select", "select_option", {entity_id: ent, option: opt}) && back, `tv+jamfin picker ${k} (${view.title}): select.select_option ${ent} ${opt}, back to the block (${j(cs)})`);
  }
  await click("pop", "jf:pk:audio", 250); await click("pop", "jf:done", 250);
  check(await p.evaluate(() => !!window.__tjPop().querySelector(".jfnp")), "tv+jamfin picker: Done goes back");
  for (const [k, d, s, data] of [["jf:play", "media_player", "media_play_pause", {entity_id: MP}], ["jf:next", "button", "press", {entity_id: "button.phoster_next_chapter"}]]) {
    await reset(); const ok = await click("pop", k); const cs = await calls();
    check(ok && has(cs, d, s, data), `tv+jamfin pop ${k}: ${d}.${s} (${j(cs)})`);
  }
  await mount("legacy"); await openPop(p);
  { const t0 = await p.evaluate(() => window.__tjPop().querySelectorAll(".jftk").length); check(t0 === 1, `tv+jamfin scrubber (no chapters list): the starts seen so far (${t0})`); }

  // auto-detect, jamfin_entity
  const ids = await p.evaluate(async ([MP2]) => {
    const out = {};
    const mk = async (variant, cfg, mut) => { await window.__tjMount(variant, cfg, 374, mut); return window.__tj.card._jfId(); };
    out.named = await mk("playing", {});
    const den = h => { const s = {...h.states, "media_player.den_tv": {entity_id: "media_player.den_tv", state: "on", attributes: {friendly_name: "Den TV"}, last_changed: "", last_updated: ""}};
      return Object.assign(Object.create(Object.getPrototypeOf(h)), h, {states: s}); };
    out.noneOfTwo = await mk("playing", {media_player: "media_player.den_tv", name: "TV · Den", sources: [], remote: undefined}, den);
    out.onlyOne = await mk("single", {media_player: "media_player.den_tv", name: "TV · Den", sources: [], remote: undefined}, h => den(h));
    out.off = await mk("playing", {jamfin_entity: false});
    out.explicit = await mk("playing", {jamfin_entity: MP2});
    try { document.createElement("jam-tv").setConfig({type: "custom:jam-tv", media_player: "media_player.x", jamfin_entity: "light.kitchen"}); out.bad = "accepted"; } catch (e) { out.bad = e.message; }
    return out;
  }, [MP2]);
  check(ids.named === MP && ids.noneOfTwo === null && ids.onlyOne === "media_player.phoster_3" && ids.off === null && ids.explicit === MP2 && /jamfin_entity/.test(ids.bad),
    `tv+jamfin auto-detect: by name among two, none, the only one, false, explicit, validation (${j(ids)})`);

  // not_in_foreground: TV on, open the Jamfin source, retry once; twice = the error
  await mount("playing");
  const fg = await p.evaluate(async TV => {
    const card = window.__tj.card, h0 = window.__tj.h, seq = [];
    let failed = 0;
    const h = Object.assign(Object.create(Object.getPrototypeOf(h0)), h0, {states: {...h0.states, [TV]: {...h0.states[TV], state: "off"}},
      callService(d, s, data) { seq.push(`${d}.${s}` + (d === "select" ? ":" + data.option : "")); if (d === "jamfin" && !failed++) {
        const e = new Error("Jamfin has to be on screen on Phoster to do that"); e.translation_key = "command_not_in_foreground"; return Promise.reject(e); } return Promise.resolve(); }});
    card.hass = h; card._jfWaitMs = 300;
    await new Promise(r => setTimeout(r, 100));
    const done = card.jfSeek(100);
    await new Promise(r => setTimeout(r, 420));
    const shown = [...card.shadowRoot.querySelectorAll(".jfstt")].map(x => x.textContent).join("|");
    const ok = await done;
    return {seq, shown, ok, after: card.shadowRoot.querySelectorAll(".jfst").length};
  }, TV);
  check(fg.ok && j(fg.seq) === j(["jamfin.seek", "media_player.turn_on", "select.select_option:Jamfin", "jamfin.seek"]) && fg.shown === "Opening Jamfin on the TV…" && fg.after === 0,
    `tv+jamfin not_in_foreground: TV on, the Jamfin source, "Opening Jamfin on the TV…", retry once (${j(fg)})`);
  const fg2 = await p.evaluate(async () => {
    const card = window.__tj.card, h0 = window.__tj.h, seq = [];
    const h = Object.assign(Object.create(Object.getPrototypeOf(h0)), h0, {callService(d, s, data) { seq.push(`${d}.${s}`);
      if (d === "button") { const e = new Error("x"); e.translation_key = "command_not_in_foreground"; return Promise.reject(e); } return Promise.resolve(); }});
    card.hass = h; card._jfWaitMs = 100; await new Promise(r => setTimeout(r, 100));
    const ok = await card.jfNextChapter(card);
    await new Promise(r => setTimeout(r, 100));
    return {seq, ok, err: !!card.shadowRoot.querySelector(".err, .c-err, [role=alert]")};
  });
  check(fg2.ok === false && j(fg2.seq) === j(["button.press", "select.select_option", "button.press"]) && fg2.err, `tv+jamfin not_in_foreground twice: one retry, then the error (${j(fg2)})`);

  // the retired jam-jamfin
  const stub = await p.evaluate(async () => {
    const e = document.createElement("jam-jamfin");
    e.setConfig({type: "custom:jam-jamfin", entity: "media_player.phoster_3", tv_entity: "media_player.living_room_phoster_android_tv"}); e.hass = window.__hass;
    document.body.append(e); await new Promise(r => setTimeout(r, 150));
    const t = e.shadowRoot ? e.shadowRoot.textContent : ""; e.remove();
    return {t, listed: (window.customCards || []).some(c => c.type === "jam-jamfin")};
  });
  check(/Jamfin now lives in the TV card\. Remove this card\./.test(stub.t) && !stub.listed, `jam-jamfin retired: one line, not in the card picker (${j(stub)})`);
  await p.close();

  /* ---------- day face at 1280 ---------- */
  { const d = await mkPage(1280, 900, "light");
    await d.evaluate(() => window.__tjMount("playing", {}, 420));
    const f = await d.evaluate(() => window.__tjFace());
    check(f.word === "Playing · Jamfin", `tv+jamfin 1280 day: the face shows Jamfin (${f.word})`);
    const cl = await d.evaluate(() => { const r = window.__tj.card.getBoundingClientRect(); return {x: 0, y: 0, width: r.right + 8, height: r.bottom + 8}; });
    await shot(d, "face-playing-1280-day", cl);
    await d.close(); }

  /* ---------- 3. kiosk sheet ---------- */
  for (const [w, h] of [[1024, 768], [961, 601]]) {
    const k = await mkPage(w, h, "dark");
    const ok = await k.evaluate(async MP => {
      if (!window.__ksCfg || !window.__spkCfg) return false;
      document.getElementById("view").remove();
      Object.assign(window.__hass, {locale: {language: "en", time_format: "12"}, language: "en"});
      const hs = window.__jamfin.apply(window.__hass, "playing");
      const kiosk = {type: "custom:jam-kiosk", accent: "living", dock: [{name: "TV", accent: "teal", kicker: "Living room", columns: [3, 2], cards: [{...window.__ksCfg, jamfin_entity: MP}]},
        {name: "Music", accent: "violet", kicker: "Living room", cards: [window.__spkCfg]}]};
      const wrap = document.createElement("div"); wrap.style.cssText = "padding:8px 16px 16px";
      const e = document.createElement("jam-kiosk"); e.setConfig(kiosk); e.hass = hs; wrap.append(e); document.body.append(wrap);
      await new Promise(r => setTimeout(r, 400));
      const o = e.shadowRoot.querySelectorAll(".c-kt .c-open")[0]; if (!o) return false;
      o.click(); await new Promise(r => setTimeout(r, 1000));
      return true;
    }, MP);
    check(ok, `tv+jamfin kiosk ${w}x${h}: the TV sheet opens`);
    if (!ok) { await k.close(); continue; }
    const meas = () => k.evaluate(() => {
      const host = [...document.querySelectorAll(".jam-sheet-host")].pop(), sr = host.shadowRoot, b = sr.querySelector(".body");
      const out = {scroll: b.scrollHeight > b.clientHeight + 1 ? `${b.scrollHeight} > ${b.clientHeight}` : "", over: [], tiny: [], small: [], block: 0};
      const walk = root => {
        for (const n of root.querySelectorAll("*")) {
          if (n.shadowRoot) walk(n.shadowRoot);
          if (n.closest("svg") || !n.getClientRects().length) continue;
          const r = n.getBoundingClientRect();
          if (r.width && (r.right > innerWidth + 1 || r.left < -1)) out.over.push((n.className && n.className.baseVal == null ? n.className : n.tagName) + ":" + Math.round(r.right));
          if (n.matches("button, [role=slider]") && !n.disabled && (r.height < 43.5 || r.width < 43.5)) out.small.push((n.getAttribute("aria-label") || n.textContent).slice(0, 20) + ":" + Math.round(r.width) + "x" + Math.round(r.height));
          if (n.classList.contains("jfnp")) out.block++;
          if ([...n.childNodes].some(t => t.nodeType === 3 && t.nodeValue.trim()) && !n.closest("style")) {
            const fz = parseFloat(getComputedStyle(n).fontSize); if (fz < 14.5) out.tiny.push(n.textContent.trim().slice(0, 16) + ":" + fz);
          }
          if (n.scrollHeight > n.clientHeight + 1 && /c-kcol|jfpick/.test(String(n.className)) && getComputedStyle(n).overflowY === "visible") out.over.push("tall " + n.className);
        }
      };
      walk(sr);
      return out;
    });
    const m = await meas();
    check(m.block === 1 && !m.scroll && !m.over.length, `tv+jamfin kiosk ${w}x${h}: Jamfin's block, no body scroll, no overflow (${m.block} ${m.scroll} ${m.over.slice(0, 4)})`);
    check(!m.tiny.length && !m.small.length, `tv+jamfin kiosk ${w}x${h}: text >= 15px, targets >= 44px (${[...m.tiny, ...m.small].slice(0, 5)})`);
    if (w === 1024) await shot(k, "kiosk-1024-night");
    if (w === 1024) {
      const tap = await k.evaluate(async () => {
        const n0 = document.querySelectorAll(".jam-sheet-host").length, sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot;
        const find = root => { for (const n of root.querySelectorAll("*")) { if (n.dataset && n.dataset.key === "jf:open") return n; if (n.shadowRoot) { const x = find(n.shadowRoot); if (x) return x; } } return null; };
        const b = find(sr); if (!b) return {b: false};
        const r = b.getBoundingClientRect(), aria = b.getAttribute("aria-label"), tag = b.tagName;
        b.click(); await new Promise(r => setTimeout(r, 450));
        const hs = [...document.querySelectorAll(".jam-sheet-host")], top = hs[hs.length - 1].shadowRoot, block = !!top.querySelector(".jfnp .jfrows");
        window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true})); await new Promise(r => setTimeout(r, 300));
        return {b: true, tag, aria, h: Math.round(r.height), opened: hs.length === n0 + 1, block, after: document.querySelectorAll(".jam-sheet-host").length};
      });
      check(tap.b && tap.tag === "BUTTON" && tap.aria === "Arrival: open now playing" && tap.h >= 44 && tap.opened && tap.block, `tv+jamfin kiosk: tapping the block's head opens the TV pop-up (${j(tap)})`);
    }
    const pk = await k.evaluate(async () => {
      const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot;
      const find = root => { for (const n of root.querySelectorAll("*")) { if (n.dataset && n.dataset.key === "jf:pk:chap") return n; if (n.shadowRoot) { const x = find(n.shadowRoot); if (x) return x; } } return null; };
      const b = find(sr); if (!b) return false; b.click(); await new Promise(r => setTimeout(r, 300)); return true;
    });
    const m2 = await meas();
    const opts = await k.evaluate(() => { const sr = [...document.querySelectorAll(".jam-sheet-host")].pop().shadowRoot; let n = 0;
      const walk = root => { for (const x of root.querySelectorAll("*")) { if (x.classList.contains("jfopt")) n++; if (x.shadowRoot) walk(x.shadowRoot); } }; walk(sr); return n; });
    check(pk && opts === 12 && !m2.scroll && !m2.over.length && !m2.tiny.length && !m2.small.length, `tv+jamfin kiosk ${w}x${h}: the Chapter picker in place, fits (${opts} ${m2.scroll} ${[...m2.over, ...m2.tiny, ...m2.small].slice(0, 5)})`);
    if (w === 1024) await shot(k, "kiosk-chapters-1024-night");
    await k.close();
  }
  check(!errs.length, "tv+jamfin: no page / console errors" + (errs.length ? " — " + errs.slice(0, 4).join("; ") : ""));
};
