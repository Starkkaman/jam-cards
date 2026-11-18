// Kiosk Music sheet, Speakers (music4, Isaac 2026-11-18: "Real toggle switches"). A scratch jam-kiosk with a Music block
// holding a size: kiosk jam-speaker with `rooms` (as the live dashboards), on fresh preview pages at the iPad (1024x768) and
// the Echo Show (961x601), night, with its own km_* players (Living room = this room, Kitchen = the other room, Phoster).
// Asserts, per state:
//   - three switch rows in order this room / the other room / Phoster; this room's switch on, locked (disabled), "This room";
//   - the status line ("Playing in Living room" / "... + Kitchen" / "Nothing playing"); "All rooms" over the big volume only
//     with more than one speaker on; never the words lead / leader / joined / group / sync (text and aria-labels);
//   - separate: the Kitchen off with its music as subtitle and one "Play the Kitchen's music here instead" (>= 44px tall),
//     none for Phoster; tapping the Kitchen's row (not the switch) = media_player.join {entity_id: here, group_members:
//     [kitchen]}; the line = media_player.join {entity_id: kitchen, group_members: [here]};
//   - together (here plays, the Kitchen on): its row's switch off = media_player.unjoin {entity_id: kitchen};
//   - together-other (here listens to the Kitchen's music, MA's leader is the Kitchen): the Kitchen's switch off keeps the
//     music here: unjoin here, music_assistant.transfer_queue {entity_id: here, source_player: kitchen, auto_play: true},
//     media_stop kitchen, in that order; the room line names both rooms;
//   - "All rooms" +: media_player.volume_set on each room that is on, each by +5 from its own level;
//   - every switch has a >= 44px hit area, the rows fit in the card (no overflow), the sheet body does not scroll.
// Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const url = page.url().replace(/\?.*$/, ""), browser = page.context().browser();
  const LR = "media_player.km_living", KI = "media_player.km_kitchen", PH = "media_player.km_phoster";
  for (const [w, h] of [[1024, 768], [961, 601]]) for (const st of ["separate", "together", "together-other", "idle"]) {
    const tag = `kiosk music ${st} ${w}`;
    const p = await browser.newPage({viewport: {width: w, height: h}});
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(url + "?mode=dark");
    await p.waitForFunction(() => window.__ready);
    const m = await p.evaluate(async ([st, LR, KI, PH]) => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), F = 8322623;
      const pl = (state, a) => ({state, last_changed: "2026-11-18T10:00:00Z", last_updated: "2026-11-18T10:00:00Z",
        attributes: {supported_features: F, volume_level: .4, group_members: [], ...a}});
      const sat = {media_title: "Saturn", media_artist: "The Olympians", media_duration: 247, media_position: 20, media_position_updated_at: "2026-11-18T10:00:00Z"};
      const lob = {media_title: "Lobby", media_artist: "AERwave", media_duration: 214, media_position: 30, media_position_updated_at: "2026-11-18T10:00:00Z"};
      const S = {
        separate: {[LR]: pl("playing", {friendly_name: "Living Room Speakers", ...sat}), [KI]: pl("playing", {friendly_name: "Kitchen Speakers", volume_level: .36, ...lob}),
          [PH]: pl("paused", {friendly_name: "Phoster", media_title: "lost", media_artist: "almost monday"})},
        together: {[LR]: pl("playing", {friendly_name: "Living Room Speakers", group_members: [LR, KI], ...sat}),
          [KI]: pl("playing", {friendly_name: "Kitchen Speakers", volume_level: .36, group_members: [LR, KI], ...sat}), [PH]: pl("idle", {friendly_name: "Phoster"})},
        "together-other": {[LR]: pl("playing", {friendly_name: "Living Room Speakers", group_members: [KI, LR], ...lob}),
          [KI]: pl("playing", {friendly_name: "Kitchen Speakers", volume_level: .36, group_members: [KI, LR], ...lob}), [PH]: pl("idle", {friendly_name: "Phoster"})},
        idle: {[LR]: pl("idle", {friendly_name: "Living Room Speakers"}), [KI]: pl("idle", {friendly_name: "Kitchen Speakers"}), [PH]: pl("idle", {friendly_name: "Phoster"})},
      }[st];
      const H = {...window.__hass, states: {...window.__hass.states, ...S}};
      window.__hass = H;
      window.loadCardHelpers = async () => ({createCardElement: c => { const e = document.createElement(c.type.slice(7)); e.setConfig(c); return e; }});
      const k = document.createElement("jam-kiosk");
      k.setConfig({type: "custom:jam-kiosk", dock: [{name: "Music", state: {entity: LR}, cards: [{type: "custom:jam-speaker", entity: LR, name: "Living room", size: "kiosk",
        speakers: [KI, PH], rooms: [{entity: KI, name: "Kitchen"}]}]}, {name: "Lights", state: {text: "Off"}, cards: []}]});
      k.hass = H; document.body.prepend(k); await wait(400);
      [...k.shadowRoot.querySelectorAll(".c-kt .c-open")].find(x => /Music/.test(x.textContent)).click();
      await wait(1000);
      const hs = [...document.querySelectorAll(".jam-sheet-host")].pop(), sr = hs && hs.shadowRoot, body = sr && sr.querySelector(".body");
      const spk = body && body.querySelector("jam-speaker"), r = spk && spk.shadowRoot, card = r && r.querySelector(".c-kmp");
      if (!card) return {missing: true};
      const rows = [...card.querySelectorAll(".c-kmsr")].map(x => { const sw = x.querySelector("[role=switch]"), b = sw.getBoundingClientRect(), bb = getComputedStyle(sw, "::before");
        return {room: x.dataset.room, on: sw.getAttribute("aria-checked"), locked: sw.disabled, sub: x.querySelector(".c-wd").textContent, h: x.getBoundingClientRect().height,
          hitW: b.width - 2 * parseFloat(bb.left), hitH: b.height - 2 * parseFloat(bb.top), vol: !!x.querySelector(".c-kmcv")}; });
      const cr = card.getBoundingClientRect(), out = [...card.querySelectorAll("*")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.bottom > cr.bottom + 1 || b.right > cr.right + 1); }).map(e => e.className).slice(0, 4);
      const ins = [...card.querySelectorAll(".c-kmins")];
      const res = {rows, out, scroll: body.scrollHeight > body.clientHeight + 1, status: card.querySelector(".c-kmst").textContent,
        head: card.querySelector(".c-kmpi > .c-lab").textContent, vlab: (card.querySelector(".c-kmvb > .c-lab") || {}).textContent || "",
        instead: ins.map(b => b.textContent), insH: ins.map(b => b.getBoundingClientRect().height),
        words: card.textContent + " " + [...card.querySelectorAll("[aria-label]")].map(e => e.getAttribute("aria-label")).join(" "), calls: []};
      const tap = async n => { window.__calls.length = 0; n.click(); await wait(250); return window.__calls.map(c => [c.domain + "." + c.service, c.data]); };
      const row = id => [...card.querySelectorAll(".c-kmsr")].find(x => x.dataset.room === id);
      if (st === "separate") { res.calls.push(await tap(row(KI).querySelector(".c-kmsub"))); res.calls.push(await tap(ins[0])); }
      if (st === "together" || st === "together-other") { res.calls.push(await tap(row(KI).querySelector("[role=switch]"))); res.calls.push(await tap(card.querySelector("[data-key=vol-up]"))); }
      res.calls.push(await tap(row(LR))); // this room: locked, no call
      k.remove(); hs.remove();
      return res;
    }, [st, LR, KI, PH]);
    if (m.missing) { check(false, `${tag}: the Music sheet's player not found`); await p.close(); continue; }
    const R = id => m.rows.find(x => x.room === id) || {}, j = x => JSON.stringify(x);
    check(m.rows.map(x => x.room).join() === [LR, KI, PH].join() && R(LR).on === "true" && R(LR).locked && R(LR).sub === "This room" && R(LR).vol,
      `${tag}: rows this room (on, locked, own volume) / Kitchen / Phoster ${j(m.rows)}`);
    check(m.rows.every(x => x.hitW >= 44 && x.hitH >= 44 && x.h >= 44), `${tag}: switches have a >= 44px hit area, rows >= 44px tall`);
    check(!/\b(lead|leader|leads|joined|group|grouped|sync)\b/i.test(m.words), `${tag}: no lead / joined / group / sync wording`);
    check(!m.out.length && !m.scroll, `${tag}: the card fits, nothing scrolls ${j(m.out)}`);
    check(j(m.calls[m.calls.length - 1]) === "[]", `${tag}: this room's row does nothing ${j(m.calls[m.calls.length - 1])}`);
    if (st === "separate") {
      check(R(KI).on === "false" && R(KI).sub === "Lobby · AERwave" && R(PH).sub === "lost · almost monday" && m.status === "Playing in Living room" && !m.vlab,
        `${tag}: Kitchen off with its music, status ${j([m.status, m.vlab, m.rows])}`);
      check(j(m.instead) === j(["Play the Kitchen's music here instead"]) && m.insH[0] >= 44, `${tag}: one Play-instead line, >= 44px ${j([m.instead, m.insH])}`);
      check(j(m.calls[0]) === j([["media_player.join", {entity_id: LR, group_members: [KI]}]]), `${tag}: Kitchen row on = join on this room ${j(m.calls[0])}`);
      check(j(m.calls[1]) === j([["media_player.join", {entity_id: KI, group_members: [LR]}]]), `${tag}: Play instead = this room joins the Kitchen ${j(m.calls[1])}`);
    }
    if (st === "together" || st === "together-other") {
      check(R(KI).on === "true" && R(KI).sub === "Playing this music" && R(KI).vol && !m.instead.length && m.status === "Playing in Living room + Kitchen" && m.vlab === "All rooms"
        && m.head === "Living room + Kitchen · Playing", `${tag}: both on, status, All rooms, room line ${j([m.status, m.head, m.vlab, m.rows])}`);
      const want = st === "together" ? [["media_player.unjoin", {entity_id: KI}]]
        : [["media_player.unjoin", {entity_id: LR}], ["music_assistant.transfer_queue", {entity_id: LR, source_player: KI, auto_play: true}], ["media_player.media_stop", {entity_id: KI}]];
      check(j(m.calls[1]) === j([["media_player.volume_set", {entity_id: LR, volume_level: .45}], ["media_player.volume_set", {entity_id: KI, volume_level: .41}]]),
        `${tag}: the All rooms + moves every room that is on by 5 ${j(m.calls[1])}`);
      check(j(m.calls[0]) === j(want), `${tag}: Kitchen off ${st === "together" ? "= unjoin the Kitchen" : "keeps the music here (unjoin, transfer_queue, stop)"} ${j(m.calls[0])}`);
    }
    if (st === "idle") check(m.status === "Nothing playing" && R(KI).sub === "Off" && R(PH).sub === "Off" && !m.instead.length && !m.vlab, `${tag}: nothing playing ${j([m.status, m.rows])}`);
    check(!errs.length, `${tag}: no page errors ${errs.join(" | ")}`);
    await p.close();
  }
};
