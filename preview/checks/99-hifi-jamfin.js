// jam-jamfin in the Hi-Fi look (1.8.0, preview/fixtures/65-jamfin.js): each phone (360x720, 390x844, 411x840), on a page of
// its own, mounts the card (width = viewport - 16) per fixture variant (playing, paused, trailer, idle, setup, lobby, reveal,
// match, countdown, tie, bracket, champion) and asserts:
//   - no page / console errors; no horizontal overflow in the card or the pop-up (Now playing, Browse, Movie night);
//   - every text >= 12px, every button / link / input / slider >= 44px (sliders: the hit area);
//   - at 360x720 the Now playing and Movie night tabs fit with no body scroll (Browse may scroll);
//   - join_url (the night's secret) only ever as an <a href>: no text node, no other attribute holds the token.
// At 390x844 the calls: play / pause, each picker's select_option, the scrubber release = jamfin.seek (config entry, position),
// −10 / +30 = jamfin.seek, chapter keys / Skip = button.press, Stop = media_stop + go_home; Browse search (300 ms debounce,
// media_player/search_media) -> detail -> Play on TV = jamfin.play_item; Continue watching -> Resume (no start) / Play from
// the start (start_position 0); start_movie_night with its fields; every movienight_control command; trailer a / b; the
// champion's play_item; not_in_foreground: the first jamfin call rejects -> TV turn_on (TV off) -> launch select -> retry,
// "Opening Jamfin on the TV…" while it waits. JAM_JF_SHOTS=<dir> saves the 390x844 screenshots there
// (card-playing, card-movienight-lobby, pop-now, pop-browse, pop-detail, mn-setup, mn-lobby, mn-match-countdown, mn-champion). Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const fs = require("fs");
  const SHOTS = process.env.JAM_JF_SHOTS || "";
  const MP = "media_player.phoster_3", j = x => JSON.stringify(x);
  const errs = [];
  const VIEWS = [[360, 720], [390, 844], [411, 840]];
  const CARD_VARIANTS = ["playing", "legacy", "idle_old", "paused", "trailer", "idle", "lobby", "reveal", "match", "countdown", "tie", "bracket", "champion"];
  const POP_CASES = [["playing", "now"], ["paused", "now"], ["trailer", "now"], ["idle", "now"], ["playing", "browse"], ["setup", "mn"], ["setup_old", "mn"], ["legacy", "now"], ["lobby", "mn"], ["reveal", "mn"],
    ["match", "mn"], ["countdown", "mn"], ["tie", "mn"], ["bracket", "mn"], ["champion", "mn"]];
  const setup = async p => {
    await p.evaluate(() => {
      window.__jfMount = async (variant, cfg, width) => {
        for (const s of [...document.querySelectorAll(".jam-sheet-host")]) window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
        await new Promise(r => setTimeout(r, 120));
        if (window.__jf && window.__jf.card) window.__jf.card.remove();
        document.getElementById("view").style.display = "none";
        const h = window.__jamfin.apply(window.__hass, variant), e = document.createElement("jam-jamfin");
        e.setConfig({type: "custom:jam-jamfin", entity: "media_player.phoster_3", launch_wait: 250, ...(cfg || {})}); e.hass = h;
        e.style.cssText = `position:absolute;left:8px;top:8px;width:${width}px;z-index:60;display:block`;
        document.body.append(e);
        window.__jf = {card: e, h};
        await new Promise(r => setTimeout(r, 250));
        return true;
      };
      window.__jfSet = async variant => { const h = window.__jamfin.apply(window.__hass, variant); window.__jf.h = h; window.__jf.card.hass = h; await new Promise(r => setTimeout(r, 120)); };
      window.__jfPop = () => { const hs = [...document.querySelectorAll(".jam-sheet-host")]; return hs.length ? hs[hs.length - 1].shadowRoot : null; };
      window.__jfClick = async (where, k, wait) => {
        const root = where === "card" ? window.__jf.card.shadowRoot : window.__jfPop();
        const n = root && root.querySelector(`[data-key="${CSS.escape(k)}"]`);
        if (!n) return false;
        n.click(); await new Promise(r => setTimeout(r, wait == null ? 150 : wait)); return true;
      };
      window.__jfOpen = async tab => { // open the pop-up on a tab (from the card), as a person would
        const sr = window.__jf.card.shadowRoot;
        const b = sr.querySelector(".jfhd, .jfmn") || sr.querySelector('[data-key="jf:browse"]');
        if (!b) return false;
        b.click(); await new Promise(r => setTimeout(r, 350));
        const pop = window.__jfPop(); if (!pop) return false;
        const t = pop.querySelector(`[data-key="jf:tab:${tab}"]`);
        if (t && t.getAttribute("aria-pressed") !== "true") { t.click(); await new Promise(r => setTimeout(r, 350)); }
        return true;
      };
      /* Layout facts of the card and the pop-up: overflow, small text, small targets, token leaks, body scroll. */
      window.__jfFacts = () => {
        const tok = window.__jamfin.token, out = {small: [], tiny: [], over: [], leak: [], hrefs: 0};
        const R = n => n.getBoundingClientRect(), shown = n => n.getClientRects().length > 0 && getComputedStyle(n).visibility !== "hidden";
        const hit = n => { const b = getComputedStyle(n, "::before"); return Math.max(R(n).height, b.content !== "none" && b.position === "absolute" ? R(n).height + 8 : 0); };
        const scan = (root, box, scope) => {
          const W = Math.min(innerWidth, box.right) + 1, L = Math.max(0, box.left) - 1;
          for (const n of root.querySelectorAll("*")) {
            if (n.closest("svg") || !shown(n)) continue;
            const r = R(n);
            if (r.width && (r.right > W || r.left < L) && !n.closest(".jfgr") && getComputedStyle(n).position !== "fixed") out.over.push(scope + ":" + (n.className && n.className.baseVal == null ? n.className : n.tagName) + ":" + Math.round(r.left) + "-" + Math.round(r.right));
            if (n.matches("button, a, input, [role=slider]") && !n.closest("[inert]") && !n.disabled) {
              const h = n.getAttribute("role") === "slider" ? hit(n) : r.height;
              if (h < 43.5 || r.width < 43.5) out.small.push(scope + ":" + (n.getAttribute("aria-label") || n.textContent || n.className).slice(0, 24) + ":" + Math.round(r.width) + "x" + Math.round(h));
            }
            for (const a of n.attributes) if (String(a.value).includes(tok)) { if (n.tagName === "A" && a.name === "href") out.hrefs++; else out.leak.push(scope + ":attr " + a.name); }
          }
          const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          for (let t = tw.nextNode(); t; t = tw.nextNode()) {
            if (t.nodeValue.includes(tok)) out.leak.push(scope + ":text");
            const pe = t.parentElement;
            if (!t.nodeValue.trim() || !pe || pe.closest("style, svg") || !shown(pe)) continue;
            const fz = parseFloat(getComputedStyle(pe).fontSize);
            if (fz < 11.5) out.tiny.push(scope + ":" + t.nodeValue.trim().slice(0, 20) + ":" + fz);
          }
        };
        const card = window.__jf.card;
        scan(card.shadowRoot, R(card), "card");
        out.cardOver = card.shadowRoot.querySelector(".jf") ? card.shadowRoot.querySelector(".jf").scrollWidth - card.shadowRoot.querySelector(".jf").clientWidth : -1;
        const pop = window.__jfPop();
        if (pop) {
          const face = pop.querySelector(".sheet > .face"), body = pop.querySelector(".body");
          scan(pop, R(face), "pop");
          out.pop = {scrollH: body.scrollHeight, clientH: body.clientHeight, sw: body.scrollWidth - body.clientWidth, faceBottom: Math.round(R(face).bottom), vh: innerHeight,
            title: (pop.querySelector(".t h2") || {}).textContent || ""};
        }
        out.docOver = document.documentElement.scrollWidth - innerWidth;
        return out;
      };
    });
  };
  const browser = page.context().browser();
  const mkPage = async (w, h) => {
    const p = await browser.newPage({viewport: {width: w, height: h}});
    p.on("pageerror", e => errs.push(`${w}: ${e.message}`));
    p.on("console", m => { if (m.type() === "error") errs.push(`${w} console: ${m.text()}`); });
    await p.route("**/api/jamfin/**", r => r.fulfill({contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="100%" height="100%" fill="#7d5a3c"/><rect x="12%" y="62%" width="76%" height="6%" fill="#fff" opacity=".35"/></svg>'}));
    await p.goto(page.url()); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
    await setup(p);
    return p;
  };
  const shotDir = SHOTS;
  const canShoot = !!shotDir && (() => { try { fs.mkdirSync(shotDir, {recursive: true}); return true; } catch (e) { return false; } })();
  const shotCard = async (p, name) => { if (!canShoot) return; const b = await p.evaluate(() => { const r = window.__jf.card.getBoundingClientRect(); return {x: r.left - 8, y: r.top - 8, width: r.width + 16, height: r.height + 16}; });
    await p.screenshot({path: `${shotDir}/${name}.png`, clip: b}); };
  const shotPop = async (p, name) => { if (canShoot) await p.screenshot({path: `${shotDir}/${name}.png`}); };

  /* ---------- 1. every phone: layout facts ---------- */
  for (const [w, h] of VIEWS) {
    const p = await mkPage(w, h), cw = w - 16;
    for (const v of CARD_VARIANTS) {
      await p.evaluate(([v, cw]) => window.__jfMount(v, {}, cw), [v, cw]);
      const f = await p.evaluate(() => window.__jfFacts());
      check(!f.over.length && f.cardOver <= 0 && f.docOver <= 0, `jamfin ${w}x${h} card ${v}: no horizontal overflow (${f.over.slice(0, 4).join(", ")} ${f.cardOver})`);
      check(!f.tiny.length, `jamfin ${w}x${h} card ${v}: text >= 12px (${f.tiny.slice(0, 4).join(", ")})`);
      check(!f.small.length, `jamfin ${w}x${h} card ${v}: targets >= 44px (${f.small.slice(0, 4).join(", ")})`);
      check(!f.leak.length, `jamfin ${w}x${h} card ${v}: join_url only as an href (${f.leak.join(", ")})`);
    }
    for (const [v, tab] of POP_CASES) {
      await p.evaluate(([v, cw]) => window.__jfMount(v, {}, cw), [v, cw]);
      const ok = await p.evaluate(t => window.__jfOpen(t), tab);
      if (tab === "browse") await p.waitForTimeout(250);
      const f = await p.evaluate(() => window.__jfFacts());
      check(ok && f.pop, `jamfin ${w}x${h} pop ${v}/${tab}: opens`);
      if (!f.pop) continue;
      check(!f.over.length && f.pop.sw <= 0 && f.docOver <= 0, `jamfin ${w}x${h} pop ${v}/${tab}: no horizontal overflow (${f.over.slice(0, 4).join(", ")} sw ${f.pop.sw})`);
      check(!f.tiny.length, `jamfin ${w}x${h} pop ${v}/${tab}: text >= 12px (${f.tiny.slice(0, 4).join(", ")})`);
      check(!f.small.length, `jamfin ${w}x${h} pop ${v}/${tab}: targets >= 44px (${f.small.slice(0, 4).join(", ")})`);
      check(!f.leak.length, `jamfin ${w}x${h} pop ${v}/${tab}: join_url only as an href (${f.leak.join(", ")})`);
      if (v === "lobby") check(f.hrefs === 1, `jamfin ${w}x${h} lobby: one "Join on this phone" link carries join_url (${f.hrefs})`);
      if (tab !== "browse" && (w === 360 || process.env.JAM_FIT_LOG)) {
        if (process.env.JAM_FIT_LOG) console.log(`INFO jamfin fit ${w}x${h} ${v}/${tab}: body ${f.pop.scrollH} / ${f.pop.clientH}`);
        if (w === 360) check(f.pop.scrollH <= f.pop.clientH + 1 && f.pop.faceBottom <= f.pop.vh + 1, `jamfin 360x720 pop ${v}/${tab}: fits, no body scroll (${f.pop.scrollH} > ${f.pop.clientH})`);
      }
    }
    await p.close();
  }

  /* ---------- 2. 390x844: the calls, the flows, the screenshots ---------- */
  const p = await mkPage(390, 844), CW = 374;
  const calls = () => p.evaluate(() => window.__calls.splice(0).map(c => ({d: c.domain, s: c.service, data: c.data})));
  const reset = () => p.evaluate(() => { window.__calls.length = 0; });
  const has = (cs, d, s, data) => cs.some(c => c.d === d && c.s === s && Object.entries(data || {}).every(([k, v]) => j(c.data[k]) === j(v)));
  const click = (where, k, wait) => p.evaluate(([w, k, t]) => window.__jfClick(w, k, t), [where, k, wait]);
  const ENTRY = await p.evaluate(() => window.__jamfin.entry);
  const E = {config_entry_id: ENTRY};

  // playing card
  await p.evaluate(cw => window.__jfMount("playing", {}, cw), CW);
  const face = await p.evaluate(() => { const sr = window.__jf.card.shadowRoot; return {kk: (sr.querySelector(".jfkk") || {}).textContent, ti: (sr.querySelector(".jfti") || {}).textContent,
    cl: (sr.querySelector(".jfcl") || {}).textContent, pos: (sr.querySelector(".jfpr .jfmo") || {}).textContent}; });
  check(face.kk === "JAMFIN · PLAYING · FILM" && face.ti === "Arrival" && /Ch 5 · The Heptapods/.test(face.cl || ""), `jamfin card playing: kicker, title, chapter line (${j(face)})`);
  await p.waitForTimeout(1300);
  const pos2 = await p.evaluate(() => (window.__jf.card.shadowRoot.querySelector(".jfpr .jfmo") || {}).textContent);
  check(pos2 && pos2 !== face.pos, `jamfin card playing: the position ticks while playing (${face.pos} -> ${pos2})`);
  await shotCard(p, "card-playing");
  await reset(); await click("card", "jf:play");
  check(has(await calls(), "media_player", "media_play_pause", {entity_id: MP}), "jamfin card: play / pause = media_player.media_play_pause");
  // pickers from the card keys
  for (const [k, ent, opt] of [["audio", "select.phoster_audio_track", "English · Stereo"], ["subs", "select.phoster_subtitles", "English SDH"], ["chap", "select.phoster_chapter", "Time"]]) {
    await p.evaluate(cw => window.__jfMount("playing", {}, cw), CW);
    await click("card", "jf:" + k, 400);
    const picked = await p.evaluate(async o => { const pop = window.__jfPop(); const b = pop && [...pop.querySelectorAll(".jfopt")].find(x => x.querySelector(".jfon").textContent === o); if (!b) return false; b.click(); await new Promise(r => setTimeout(r, 200)); return true; }, opt);
    const cs = await calls();
    check(picked && has(cs, "select", "select_option", {entity_id: ent, option: opt}), `jamfin picker ${k}: select.select_option ${ent} ${opt} (${j(cs)})`);
  }
  // Now playing: screenshot, scrubber, transport, skip, stop
  await p.evaluate(cw => window.__jfMount("playing", {}, cw), CW);
  await p.evaluate(() => window.__jfOpen("now"));
  const title = await p.evaluate(() => window.__jfFacts().pop.title);
  check(title === "Now playing", `jamfin pop: title Now playing (${title})`);
  await shotPop(p, "pop-now");
  await reset();
  const sc = p.locator(".jam-sheet-host [data-key='jf:seek']").last();
  const bb = await sc.boundingBox();
  if (bb) {
    await p.mouse.move(bb.x + bb.width * .5, bb.y + bb.height / 2); await p.mouse.down();
    await p.mouse.move(bb.x + bb.width * .6, bb.y + bb.height / 2, {steps: 4});
    const mid = await calls();
    await p.mouse.move(bb.x + bb.width * .75, bb.y + bb.height / 2, {steps: 4}); await p.mouse.up(); await p.waitForTimeout(200);
    const cs = await calls(), sk = cs.find(c => c.d === "jamfin" && c.s === "seek");
    check(!mid.length && sk && sk.data.config_entry_id === ENTRY && Math.abs(sk.data.position - 6960 * .75) < 200 && cs.length === 1,
      `jamfin scrubber: one jamfin.seek on release, near 75% (${j(cs)}; during the drag ${mid.length})`);
  } else check(false, "jamfin scrubber: found");
  for (const [k, d, s, data] of [["jf:prev", "button", "press", {entity_id: "button.phoster_previous_chapter"}], ["jf:next", "button", "press", {entity_id: "button.phoster_next_chapter"}],
    ["jf:skip", "button", "press", {entity_id: "button.phoster_skip_segment"}], ["jf:play", "media_player", "media_play_pause", {entity_id: MP}]]) {
    await reset(); const ok = await click("pop", k); const cs = await calls();
    check(ok && has(cs, d, s, data), `jamfin now playing ${k}: ${d}.${s} ${j(data)} (${j(cs)})`);
  }
  for (const [k, sign] of [["jf:b10", -1], ["jf:f30", 1]]) {
    await reset(); const before = await p.evaluate(() => window.__jf.card._pos().pos); await click("pop", k); const cs = await calls(), sk = cs.find(c => c.d === "jamfin" && c.s === "seek");
    check(sk && sk.data.config_entry_id === ENTRY && Math.abs(sk.data.position - (before + sign * (sign < 0 ? 10 : 30))) <= 2, `jamfin now playing ${k}: jamfin.seek ${sign < 0 ? "-10" : "+30"} s (${before} -> ${j(cs)})`);
  }
  const skipTxt = await p.evaluate(() => (window.__jfPop().querySelector('[data-key="jf:skip"]') || {}).textContent);
  const ticks = await p.evaluate(() => window.__jfPop().querySelectorAll('[data-key="jf:seek"] .jftk').length);
  check(ticks === 11, `jamfin scrubber: a tick per chapter from the chapters list (${ticks} of 11 after 0:00)`);
  check(skipTxt === "Skip intermission", `jamfin now playing: Skip <segment> while the segment has an action (${skipTxt})`);
  await reset(); await click("pop", "jf:stop", 250);
  { const cs = await calls(); check(has(cs, "media_player", "media_stop", {entity_id: MP}) && has(cs, "button", "press", {entity_id: "button.phoster_go_home"}), `jamfin stop: media_stop + go_home (${j(cs)})`); }
  // chapter picker: names + start times (chapters list); before 0.4.0: one tick (the current chapter's start seen so far)
  await p.evaluate(cw => window.__jfMount("playing", {}, cw), CW);
  await click("card", "jf:chap", 400);
  const opts = await p.evaluate(() => [...window.__jfPop().querySelectorAll(".jfopt")].map(x => x.textContent));
  check(opts.length === 12 && opts[4] === "The Heptapods38:00" && opts[0] === "Opening0:00", `jamfin chapter picker: names with their start times (${opts.slice(0, 5)})`);
  await p.evaluate(cw => window.__jfMount("legacy", {}, cw), CW);
  await p.evaluate(() => window.__jfOpen("now"));
  const t0 = await p.evaluate(() => window.__jfPop().querySelectorAll('[data-key="jf:seek"] .jftk').length);
  check(t0 === 1, `jamfin scrubber (no chapters list): the starts seen so far (${t0})`);
  // paused / trailer titles
  for (const [v, t, kk] of [["paused", "Paused", "JAMFIN · PAUSED · FILM"], ["trailer", "Trailer", "JAMFIN · PLAYING · TRAILER"]]) {
    await p.evaluate(([v, cw]) => window.__jfMount(v, {}, cw), [v, CW]);
    const k = await p.evaluate(() => (window.__jf.card.shadowRoot.querySelector(".jfkk") || {}).textContent);
    await p.evaluate(() => window.__jfOpen("now"));
    const tt = await p.evaluate(() => window.__jfFacts().pop.title);
    check(k === kk && tt === t, `jamfin ${v}: kicker ${kk}, pop title ${t} (${k}, ${tt})`);
  }
  // Browse: grid, search (debounced), detail, play
  await p.evaluate(cw => window.__jfMount("playing", {}, cw), CW);
  await p.evaluate(() => window.__jfOpen("browse")); await p.waitForTimeout(250);
  const grid = await p.evaluate(() => [...window.__jfPop().querySelectorAll(".jftl .jftt")].map(x => x.textContent));
  check(grid.join() === "Continue watching,Films,Series", `jamfin browse: the root folders (${grid})`);
  await p.evaluate(async () => { const t = [...window.__jfPop().querySelectorAll(".jftl")].find(x => /Films/.test(x.textContent)); t.click(); await new Promise(r => setTimeout(r, 250)); });
  await shotPop(p, "pop-browse");
  await p.evaluate(() => { window.__ws = []; });
  const inp = p.locator(".jam-sheet-host input.jfqi").last();
  await inp.click(); await inp.pressSequentially("ar", {delay: 40});
  const early = await p.evaluate(() => window.__ws.filter(m => m.type === "media_player/search_media").length);
  await p.waitForTimeout(450);
  const ws = await p.evaluate(() => window.__ws.filter(m => m.type === "media_player/search_media"));
  const res = await p.evaluate(() => [...window.__jfPop().querySelectorAll(".jftl .jftt")].map(x => x.textContent));
  const focused = await p.evaluate(() => { const a = window.__jfPop().activeElement; return !!a && a.classList.contains("jfqi"); });
  check(early === 0 && ws.length === 1 && ws[0].search_query === "ar" && ws[0].entity_id === MP && res.includes("Arrival (2016)") && focused,
    `jamfin search: one search_media 300 ms after typing, results, focus kept (${early}, ${j(ws)}, ${res}, ${focused})`);
  await p.evaluate(async () => { const t = [...window.__jfPop().querySelectorAll(".jftl")].find(x => /Arrival/.test(x.textContent)); t.click(); await new Promise(r => setTimeout(r, 250)); });
  await shotPop(p, "pop-detail");
  await reset(); await click("pop", "jf:playtv");
  { const cs = await calls(); check(has(cs, "jamfin", "play_item", {...E, jellyfin_item_id: "01".repeat(16)}) && !cs.some(c => "start_position" in (c.data || {})), `jamfin detail: Play on TV = jamfin.play_item (${j(cs)})`); }
  // Continue watching (0.4.0: jamfin.browse path continue, a response) -> Resume (from_start false) / Play from the start (true)
  await p.evaluate(() => { window.__ws = []; });
  await p.evaluate(cw => window.__jfMount("idle", {}, cw), CW);
  await p.waitForTimeout(300);
  const cont = await p.evaluate(() => [...window.__jf.card.shadowRoot.querySelectorAll(".jfct")].map(x => ({t: x.textContent, src: (x.querySelector("img") || {getAttribute: () => null}).getAttribute("src"), bar: !!x.querySelector(".jfcpr")})));
  const svc = await p.evaluate(() => window.__ws.filter(m => m.type === "call_service"));
  check(cont.length === 3 && /Moon/.test(cont[0].t) && cont.every(c => /^\/api\/jamfin\/.+\/art\/poster\/.+\?token=/.test(c.src || "") && c.bar) && svc.length === 1 && svc[0].domain === "jamfin" && svc[0].service === "browse" &&
    svc[0].return_response === true && svc[0].service_data.path === "continue", `jamfin idle: Continue watching from jamfin.browse (posters from the answer, progress) (${j(cont)} ${j(svc)})`);
  await shotCard(p, "card-idle-continue");
  const idleKeys = await p.evaluate(() => ["jf:browse", "jf:mnset"].map(k => !!window.__jf.card.shadowRoot.querySelector(`[data-key="${k}"]`)));
  check(idleKeys.every(Boolean), `jamfin idle: Browse + Movie night keys (${idleKeys})`);
  await p.evaluate(async () => { window.__jf.card.shadowRoot.querySelector(".jfct").click(); await new Promise(r => setTimeout(r, 400)); });
  const left = await p.evaluate(() => (window.__jfPop().querySelector(".jfdtx .jfcl") || {}).textContent);
  check(/min left/.test(left || ""), `jamfin resume detail: time left from the answer (${left})`);
  await reset(); await click("pop", "jf:resume");
  { const cs = await calls(); check(has(cs, "jamfin", "play_item", {...E, jellyfin_item_id: "06".repeat(16), from_start: false}) && !cs.some(c => "start_position" in (c.data || {})), `jamfin resume: play_item from_start false (${j(cs)})`); }
  await reset(); await click("pop", "jf:start");
  { const cs = await calls(); check(has(cs, "jamfin", "play_item", {...E, jellyfin_item_id: "06".repeat(16), from_start: true}), `jamfin play from the start: from_start true (${j(cs)})`); }
  // before 0.4.0: the browse folder, start_position
  await p.evaluate(cw => window.__jfMount("idle_old", {}, cw), CW);
  await p.waitForTimeout(300);
  const cont0 = await p.evaluate(() => [...window.__jf.card.shadowRoot.querySelectorAll(".jfct")].map(x => x.textContent));
  check(cont0.length === 3 && /Moon/.test(cont0[0]), `jamfin idle (no jamfin.browse): Continue watching from the browse folder (${cont0})`);
  await p.evaluate(async () => { window.__jf.card.shadowRoot.querySelector(".jfct").click(); await new Promise(r => setTimeout(r, 400)); });
  await reset(); await click("pop", "jf:resume");
  { const cs = await calls(); check(has(cs, "jamfin", "play_item", {...E, jellyfin_item_id: "06".repeat(16)}) && !cs.some(c => "start_position" in c.data || "from_start" in c.data), `jamfin resume (old): play_item, no start (${j(cs)})`); }
  await reset(); await click("pop", "jf:start");
  { const cs = await calls(); check(has(cs, "jamfin", "play_item", {...E, jellyfin_item_id: "06".repeat(16), start_position: 0}) && !cs.some(c => "from_start" in c.data), `jamfin play from the start (old): start_position 0 (${j(cs)})`); }
  // Movie night setup (0.4.0 themes, grouped) -> start_movie_night with the theme id
  await p.evaluate(cw => window.__jfMount("setup", {}, cw), CW);
  await click("card", "jf:mnset", 400);
  await shotPop(p, "mn-setup");
  const groups = await p.evaluate(() => [...window.__jfPop().querySelectorAll(".jfths .jfthg")].map(x => x.textContent));
  const freeText = await p.evaluate(() => !!window.__jfPop().querySelector("input.jfthi"));
  check(j(groups) === j(["Theme", "Mood", "Season", "Style"]) && !freeText, `jamfin setup: the integration's themes by group, no free text (${groups}, ${freeText})`);
  await click("pop", "jf:th:xmas"); await click("pop", "jf:more"); await click("pop", "jf:rating"); await click("pop", "jf:rating");
  await click("pop", "jf:length"); await click("pop", "jf:unw");
  await reset(); await click("pop", "jf:mn:start");
  { const cs = await calls(); check(has(cs, "jamfin", "start_movie_night", {...E, theme: "xmas", picks_per_player: 3, max_rating: "PG", max_minutes: 120, unwatched_only: true}),
    `jamfin start_movie_night: theme id, picks, rating, length, unwatched (${j(cs)})`); }
  await p.evaluate(cw => window.__jfMount("setup", {}, cw), CW);
  await click("card", "jf:mnset", 400); await reset(); await click("pop", "jf:mn:start");
  { const cs = await calls(), c = cs.find(x => x.s === "start_movie_night"); check(c && !("theme" in c.data) && c.data.picks_per_player === 2 && c.data.max_rating === "any" && c.data.max_minutes === 0 && c.data.unwatched_only === false,
    `jamfin start_movie_night defaults: no theme for Anything (${j(cs)})`); }
  // no themes list (before 0.4.0): free text + presets
  await p.evaluate(cw => window.__jfMount("setup_old", {}, cw), CW);
  await click("card", "jf:mnset", 400); await click("pop", "jf:th:Christmas"); await reset(); await click("pop", "jf:mn:start");
  { const cs = await calls(); check(has(cs, "jamfin", "start_movie_night", {...E, theme: "Christmas"}), `jamfin start_movie_night (no themes list): the free-text theme (${j(cs)})`); }
  // phases: card + pop shots, host keys
  await p.evaluate(cw => window.__jfMount("lobby", {}, cw), CW);
  await shotCard(p, "card-movienight-lobby");
  await p.evaluate(() => window.__jfOpen("mn"));
  await shotPop(p, "mn-lobby");
  const join = await p.evaluate(() => { const a = window.__jfPop().querySelector("a.jfjoin"); return a ? {t: a.textContent, ok: a.href.endsWith(window.__jamfin.token), rel: a.rel} : null; });
  check(join && join.t === "Join on this phone" && join.ok && /noopener/.test(join.rel), `jamfin lobby: "Join on this phone" is the join_url link (${j(join && {t: join.t, rel: join.rel})})`);
  const CMD = [["lobby", "jf:mn:reveal", "reveal"], ["lobby", "jf:mn:end", "end"], ["reveal", "jf:mn:show_now", "show_now"], ["reveal", "jf:mn:resume", "resume"], ["match", "jf:mn:revote", "revote"],
    ["match", "jf:mn:pause", "pause"], ["tie", "jf:mn:flip_now", "flip_now"], ["bracket", "jf:mn:show_now", "show_now"], ["countdown", "jf:mn:end", "end"]];
  for (const [v, k, cmd] of CMD) {
    await p.evaluate(([v, cw]) => window.__jfMount(v, {}, cw), [v, CW]); await p.evaluate(() => window.__jfOpen("mn"));
    await reset(); const ok = await click("pop", k); const cs = await calls();
    check(ok && has(cs, "jamfin", "movienight_control", {...E, command: cmd}), `jamfin ${v} ${k}: movienight_control ${cmd} (${j(cs)})`);
  }
  await p.evaluate(cw => window.__jfMount("countdown", {}, cw), CW); await p.evaluate(() => window.__jfOpen("mn"));
  await shotPop(p, "mn-match-countdown");
  const posters = () => p.evaluate(() => [...window.__jfPop().querySelectorAll(".jffp, .jfcp2")].map(x => x.getAttribute("src")));
  const pc = await posters();
  check(pc.length === 2 && /poster\/(02){16}\?token=run1a7$/.test(pc[0]) && /poster\/(03){16}\?token=/.test(pc[1]), `jamfin matchup: both posters from matchup.a / b.poster (${pc})`);
  await p.evaluate(async () => { const h0 = window.__jf.h, id = "sensor.phoster_movie_night", s = h0.states[id], m = s.attributes.matchup;
    const ns = {...s, attributes: {...s.attributes, matchup: {...m, a: {...m.a, poster: m.a.poster.replace("run1a7", "run2b8")}}}};
    const h = Object.assign(Object.create(Object.getPrototypeOf(h0)), h0, {states: {...h0.states, [id]: ns}}); window.__jf.h = h; window.__jf.card.hass = h; await new Promise(r => setTimeout(r, 200)); });
  const pc2 = await posters();
  check(/token=run2b8$/.test(pc2[0] || "") && /token=run1a7$/.test(pc2[1] || ""), `jamfin matchup: a new poster URL in the state draws the new src (${pc2})`);
  const cd1 = await p.evaluate(() => (window.__jfPop().querySelector(".jfbnr") || {}).textContent);
  await p.waitForTimeout(1200);
  const cd2 = await p.evaluate(() => (window.__jfPop().querySelector(".jfbnr") || {}).textContent);
  check(/in \d/.test(cd1 || "") && cd1 !== cd2, `jamfin countdown: counts down from countdown_ends_at (${cd1} -> ${cd2})`);
  for (const side of ["a", "b"]) { await reset(); await click("pop", "jf:tr:" + side); const cs = await calls(); check(has(cs, "jamfin", "movienight_trailer", {...E, side}), `jamfin trailer ${side}: movienight_trailer (${j(cs)})`); }
  await p.evaluate(cw => window.__jfMount("champion", {}, cw), CW); await p.evaluate(() => window.__jfOpen("mn"));
  await shotPop(p, "mn-champion");
  const cp = await posters();
  check(cp.length === 1 && /poster\/(02){16}\?token=/.test(cp[0]), `jamfin champion: the poster from champion.poster (${cp})`);
  for (const [v, n] of [["match", 0], ["tie", 1]]) {
    await p.evaluate(([v, cw]) => window.__jfMount(v, {}, cw), [v, CW]); await p.evaluate(() => window.__jfOpen("mn"));
    const ps = await posters(), tiles = await p.evaluate(() => window.__jfPop().querySelectorAll(".jffilm").length);
    check(ps.length === n && tiles === 2, `jamfin ${v}: ${n} poster(s), colour tiles without one (${ps.length}, ${tiles} tiles)`);
  }
  await p.evaluate(cw => window.__jfMount("champion", {}, cw), CW); await p.evaluate(() => window.__jfOpen("mn"));
  await reset(); await click("pop", "jf:mn:play");
  { const cs = await calls(); check(has(cs, "jamfin", "play_item", {...E, jellyfin_item_id: "02".repeat(16)}), `jamfin champion: Play it on the TV = play_item with the champion's id (${j(cs)})`); }

  /* ---------- 3. not_in_foreground: launch Jamfin, retry once ---------- */
  await p.evaluate(cw => window.__jfMount("playing", {}, cw), CW);
  const fg = await p.evaluate(async () => {
    const card = window.__jf.card, h0 = window.__jf.h, seq = [];
    let failed = 0;
    const tv = "media_player.living_room_phoster_android_tv";
    const h = Object.assign(Object.create(Object.getPrototypeOf(h0)), h0, {states: {...h0.states, [tv]: {...h0.states[tv], state: "off"}},
      callService(d, s, data) { seq.push(`${d}.${s}` + (d === "select" ? ":" + data.option : "")); if (d === "jamfin" && !failed++) {
        const e = new Error("Jamfin has to be on screen on Phoster to do that"); e.translation_key = "command_not_in_foreground"; return Promise.reject(e); } return Promise.resolve(); }});
    card.hass = h;
    await new Promise(r => setTimeout(r, 100));
    const done = card.seek(100);
    await new Promise(r => setTimeout(r, 330));
    const shown = [...card.shadowRoot.querySelectorAll(".jfstt")].map(x => x.textContent).join("|");
    const ok = await done;
    const after = card.shadowRoot.querySelectorAll(".jfst").length;
    return {seq, shown, ok, after};
  });
  check(fg.ok && j(fg.seq) === j(["jamfin.seek", "media_player.turn_on", "select.select_option:Jamfin TV", "jamfin.seek"]) && fg.shown === "Opening Jamfin on the TV…" && fg.after === 0,
    `jamfin not_in_foreground: TV on, launch select, "Opening Jamfin on the TV…", retry once (${j(fg)})`);
  const fg2 = await p.evaluate(async () => {
    const card = window.__jf.card, h0 = window.__jf.h, seq = [];
    const h = Object.assign(Object.create(Object.getPrototypeOf(h0)), h0, {callService(d, s, data) { seq.push(`${d}.${s}`);
      if (d === "jamfin") { const e = new Error("x"); e.translation_key = "command_not_in_foreground"; return Promise.reject(e); } return Promise.resolve(); }});
    card.hass = h; await new Promise(r => setTimeout(r, 100));
    const ok = await card.night("reveal");
    return {seq, ok};
  });
  check(fg2.ok === false && j(fg2.seq) === j(["jamfin.movienight_control", "select.select_option", "jamfin.movienight_control"]), `jamfin not_in_foreground twice: one retry, then the error (${j(fg2)})`);
  await p.close();
  check(!errs.length, "jamfin: no page / console errors" + (errs.length ? " — " + errs.slice(0, 4).join("; ") : ""));
};
