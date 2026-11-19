// Kiosk Music sheet + Speakers sheet (music5, Isaac 2026-11-18: "Let's go with the previous round and give the speaker
// control its own popup under library. Split each zone into columns with switches to connect other zones."). A scratch
// jam-kiosk with a Music block holding a size: kiosk jam-speaker with `rooms` (as the live dashboards), on fresh preview
// pages at the iPad (1024x768) and the Echo Show (961x601), night, with its own km_* players (Living room = this room,
// Kitchen = the other room, Phoster). Asserts, per state (separate / together = the Living room's music in both rooms /
// together-other = the Kitchen's music in both / three = the Kitchen's music everywhere / idle / paused = kiosk-music
// 2026-11-18, live on MA 2.10: a paused MA player reports "idle" and keeps its track, so the Living room + Kitchen idle
// with Saturn = PAUSED + Play (media_play), Phoster idle without a title = OFF / "Nothing playing"):
//   - Music sheet (music6: one grid, three bands): no Speakers chip row or switch rows; Library and Speakers side by side,
//     the Speakers key reading "This room" / "+ Kitchen" / "+ Kitchen, Phoster" (or "+ 2 more" where that does not fit),
//     never clipped; the room line "Living room + Kitchen · Playing"; the big volume + = media_player.volume_set on this
//     room only; the grid: cover top = kicker top, Library / Speakers / transport share one top + height, the volume row's
//     bottom = the card's padding edge and its left = the cover's; the card fits, nothing scrolls;
//   - Speakers sheet (the Speakers key): columns this room / Kitchen / Phoster, each name, PLAYING / PAUSED / OFF, the music
//     (the same in connected columns) or "Nothing playing", "Together with …" + data-together on connected columns only and
//     "On its own" elsewhere (music6), one switch per other zone, symmetric (on in both columns), an idle zone's Play outlined
//     and tappable (media_play, its last queue), its volume dimmed; every row at the same height in every column
//     (music6); never the words lead / leader
//     / group / sync / joined (text and aria-labels); fits (no element outside its column, no scroll), text >= 15px, every
//     key / switch / fader >= 44px;
//   - the switch -> service-call mapping (see muSpeakers in src/looks/hifi.js): on = media_player.join {entity_id: the
//     column's music player, group_members: [zone]}; off = media_player.unjoin {entity_id: zone}, or, when the zone is the
//     column's music player, unjoin column + music_assistant.transfer_queue {entity_id: column, source_player: zone,
//     auto_play: true} (+ join the rest) + media_stop zone; a tap on the row's name = its switch; a column's Pause / volume;
//   - a state change while the sheet is open redraws it; Close leaves the Music sheet open.
// Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const url = page.url().replace(/\?.*$/, ""), browser = page.context().browser();
  const LR = "media_player.km_living", KI = "media_player.km_kitchen", PH = "media_player.km_phoster";
  const j = x => JSON.stringify(x);
  for (const [w, h] of [[1024, 768], [961, 601]]) for (const st of ["separate", "together", "together-other", "three", "idle", "paused"]) {
    const tag = `kiosk music6 ${st} ${w}`;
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
      const n = {LR: {friendly_name: "Living Room Speakers"}, KI: {friendly_name: "Kitchen Speakers", volume_level: .36}, PH: {friendly_name: "Phoster"}};
      const STATES = {
        separate: {[LR]: pl("playing", {...n.LR, ...sat}), [KI]: pl("playing", {...n.KI, ...lob}), [PH]: pl("idle", n.PH)},
        together: {[LR]: pl("playing", {...n.LR, group_members: [LR, KI], ...sat}), [KI]: pl("playing", {...n.KI, group_members: [LR, KI], ...sat}), [PH]: pl("idle", n.PH)},
        "together-other": {[LR]: pl("playing", {...n.LR, group_members: [KI, LR], ...lob}), [KI]: pl("playing", {...n.KI, group_members: [KI, LR], ...lob}), [PH]: pl("idle", n.PH)},
        three: {[LR]: pl("playing", {...n.LR, group_members: [KI, LR, PH], ...lob}), [KI]: pl("playing", {...n.KI, group_members: [KI, LR, PH], ...lob}),
          [PH]: pl("playing", {...n.PH, group_members: [KI, LR, PH], ...lob})},
        idle: {[LR]: pl("idle", n.LR), [KI]: pl("idle", n.KI), [PH]: pl("idle", n.PH)},
        paused: {[LR]: pl("idle", {...n.LR, group_members: [LR, KI], ...sat, entity_picture: "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4'><rect width='4' height='4' fill='#c49a3a'/></svg>"), app_id: "music_assistant", source: "Music Assistant Queue"}),
          [KI]: pl("idle", {...n.KI, group_members: [LR, KI], ...sat, app_id: "music_assistant"}), [PH]: pl("idle", {...n.PH, media_title: null})},
      };
      const H = {...window.__hass, states: {...window.__hass.states, ...STATES[st]}};
      window.__hass = H;
      window.loadCardHelpers = async () => ({createCardElement: c => { const e = document.createElement(c.type.slice(7)); e.setConfig(c); return e; }});
      const k = document.createElement("jam-kiosk");
      k.setConfig({type: "custom:jam-kiosk", dock: [{name: "Music", state: {entity: LR}, cards: [{type: "custom:jam-speaker", entity: LR, name: "Living room", size: "kiosk",
        speakers: [KI, PH], rooms: [{entity: KI, name: "Kitchen"}]}]}, {name: "Lights", state: {text: "Off"}, cards: []}]});
      k.hass = H; document.body.prepend(k); await wait(400);
      [...k.shadowRoot.querySelectorAll(".c-kt .c-open")].find(x => /Music/.test(x.textContent)).click();
      await wait(1000);
      const hs = [...document.querySelectorAll(".jam-sheet-host")].pop(), body = hs && hs.shadowRoot.querySelector(".body");
      const spk = body && body.querySelector("jam-speaker"), r = spk && spk.shadowRoot, card = r && r.querySelector(".c-kmp");
      if (!card) return {missing: "music"};
      const words = n => n.textContent + " " + [...n.querySelectorAll("[aria-label]")].map(e => e.getAttribute("aria-label")).join(" ");
      const outside = (box, n) => { const cr = box.getBoundingClientRect(); return [...n.querySelectorAll("*")].filter(e => { const b = e.getBoundingClientRect();
        return b.width && (b.bottom > cr.bottom + 1 || b.right > cr.right + 1 || b.left < cr.left - 1 || b.top < cr.top - 1); }).map(e => e.className).slice(0, 4); };
      const tap = async el => { window.__calls.length = 0; el.click(); await wait(250); return window.__calls.map(c => [c.domain + "." + c.service, c.data]); };
      const sk = card.querySelector("[data-key=speakers]");
      const R = sel => card.querySelector(sel).getBoundingClientRect(), cs = getComputedStyle(card), cr = card.getBoundingClientRect();
      const ks = [...card.querySelectorAll(".c-kmpn > .c-k, .c-kmpk > .c-k")].map(b => b.getBoundingClientRect()), near = (a, b) => Math.abs(a - b) <= 1;
      const geo = {kicker: near(R(".c-kmpcov").top, R(".c-kmpi > .c-lab").top), band2: ks.length === 5 && ks.every(b => near(b.top, ks[0].top) && near(b.height, ks[0].height)),
        vol: near(R(".c-kmpv").bottom, cr.bottom - parseFloat(cs.paddingBottom)) && near(R(".c-kmpv").left, R(".c-kmpcov").left),
        clip: [...card.querySelectorAll(".c-kmpn .c-nm, .c-kmpn .c-wd")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)};
      const res = {music: {rows: card.querySelectorAll(".c-kmsr,.c-kmc,.c-kmj,[role=switch]").length, keys: [...card.querySelectorAll(".c-kmpa > .c-k")].map(b => b.dataset.key),
        speakers: sk && [sk.querySelector(".c-nm").textContent, sk.querySelector(".c-wd").textContent], head: card.querySelector(".c-kmpi > .c-lab").textContent, grid: geo,
        out: outside(card, card), scroll: body.scrollHeight > body.clientHeight + 1, words: words(card)}};
      res.music.vol = await tap(card.querySelector("[data-key=vol-up]"));
      { const b = card.querySelector("[data-key=play_pause]"); res.music.pp = [b.textContent, b.disabled, card.querySelector(".c-kmpi .c-mtitle").textContent, !!card.querySelector(".c-kmpcov img"), !!card.querySelector(".c-kmpt")];
        if (st === "paused") res.music.ppCall = await tap(b); }
      // the Speakers sheet
      sk.click(); await wait(800);
      const hs2 = [...document.querySelectorAll(".jam-sheet-host")].pop(), b2 = hs2.shadowRoot.querySelector(".body"), grid = b2.querySelector(".c-kmzs");
      if (!grid || hs2 === hs) return {missing: "speakers", ...res};
      const title = hs2.shadowRoot.querySelector("h2").textContent;
      const read = () => [...grid.querySelectorAll(".c-kmz")].map(c => ({zone: c.dataset.zone, name: c.querySelector(".c-kmzn").textContent, word: c.querySelector(".c-kmzw").textContent,
        tag: c.querySelector(".c-kmzt").textContent, together: c.dataset.together, title: c.querySelector(".c-kmzx .c-nm").textContent,
        pp: (b => [b.textContent, b.disabled])(c.querySelector("[data-key^='pp:']")), st: c.dataset.st, img: !!c.querySelector(".c-kmzm img"),
        quiet: (k => /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(k).backgroundColor))(c.querySelector("[data-key^='pp:']")),
        dim: Number(getComputedStyle(c.querySelector(".c-kmzv .c-hf .c-fl")).opacity) < 1,
        sw: [...c.querySelectorAll(".c-kmzr")].map(x => x.dataset.room + "=" + x.querySelector("[role=switch]").getAttribute("aria-checked"))}));
      const small = [], tiny = [];
      for (const e of grid.querySelectorAll("*")) {
        const cs = getComputedStyle(e), b = e.getBoundingClientRect();
        if (b.width && [...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()) && parseFloat(cs.fontSize) < 15) small.push(parseFloat(cs.fontSize) + "px " + e.textContent.trim().slice(0, 20));
        if (b.width && (e.matches("button") || e.getAttribute("role") === "slider")) {
          const bb = getComputedStyle(e, "::before"), ex = Math.max(0, -(parseFloat(bb.left) || 0)), ey = Math.max(0, -(parseFloat(bb.top) || 0));
          if (b.width + 2 * ex < 44 || b.height + 2 * ey < 44) tiny.push((e.dataset.key || e.className) + ` ${Math.round(b.width)}x${Math.round(b.height)}`);
        }
      }
      const cols = [...grid.querySelectorAll(".c-kmz")];
      const rowTops = [".c-kmzn", ".c-kmzw", ".c-kmzt", ".c-kmzm", ".c-kmzk", ".c-kmzv", ".c-kmzl", ".c-kmzr", ".c-kmzr + .c-kmzr"]
        .filter(sel => !cols.every(c => [Math.round(c.querySelector(sel).getBoundingClientRect().top)].every(t => t === Math.round(cols[0].querySelector(sel).getBoundingClientRect().top))));
      res.spk = {rowTops, title, cols: read(), out: [].concat(...cols.map(c => outside(c, c))), off: cols.some(c => c.getBoundingClientRect().bottom > innerHeight || c.getBoundingClientRect().right > innerWidth),
        scroll: b2.scrollHeight > b2.clientHeight + 1, small: small.slice(0, 4), tiny: tiny.slice(0, 4), words: words(grid)};
      const sw = (col, zone) => grid.querySelector(`.c-kmz[data-zone="${col}"] [data-key="sw:${col}>${zone}"]`);
      const rowName = (col, zone) => grid.querySelector(`.c-kmz[data-zone="${col}"] .c-kmzr[data-room="${zone}"] .c-nm`);
      const C = res.calls = {};
      if (st === "separate") { C.lrKi = await tap(sw(LR, KI)); C.kiPhRow = await tap(rowName(KI, PH)); C.phLr = await tap(sw(PH, LR)); C.kiVol = await tap(grid.querySelector(`[data-key="vol-up:${KI}"]`)); }
      if (st === "together") { C.lrKi = await tap(sw(LR, KI)); C.kiLr = await tap(sw(KI, LR)); C.kiPh = await tap(sw(KI, PH)); C.kiPp = await tap(grid.querySelector(`[data-key="pp:${KI}"]`)); }
      if (st === "together-other") { C.lrKi = await tap(sw(LR, KI)); C.kiLr = await tap(sw(KI, LR)); }
      if (st === "three") { C.lrKi = await tap(sw(LR, KI)); C.phLr = await tap(sw(PH, LR)); }
      if (st === "paused") { C.lrPp = await tap(grid.querySelector(`[data-key="pp:${LR}"]`)); C.kiPp = await tap(grid.querySelector(`[data-key="pp:${KI}"]`)); }
      if (st === "idle") {
        C.lrKi = await tap(sw(LR, KI));
        C.lrPp = await tap(grid.querySelector(`[data-key="pp:${LR}"]`));
        // a state change while the sheet is open redraws it: the Kitchen now plays the Living room's music
        const H2 = {...H, states: {...H.states, [LR]: pl("playing", {...n.LR, group_members: [LR, KI], ...sat}), [KI]: pl("playing", {...n.KI, group_members: [LR, KI], ...sat})}};
        window.__hass = H2; k.hass = H2; await wait(500);
        res.after = read();
      }
      // Close: back to the Music sheet
      hs2.shadowRoot.querySelector(".close").click(); await wait(700);
      const top = [...document.querySelectorAll(".jam-sheet-host")].pop();
      res.back = !!(top && top.shadowRoot.querySelector("jam-speaker"));
      k.remove(); for (const x of document.querySelectorAll(".jam-sheet-host,.jam-sheet-leaving")) x.remove();
      return res;
    }, [st, LR, KI, PH]);
    if (m.missing) { check(false, `${tag}: the ${m.missing} sheet not found`); await p.close(); continue; }
    const bad = /\b(lead|leader|leads|joined|group|grouped|sync)\b/i;
    // Music sheet
    const withW = {separate: "This room", idle: "This room", paused: "+ Kitchen", together: "+ Kitchen", "together-other": "+ Kitchen", three: "+ Kitchen, Phoster"}[st];
    const withOk = x => x === withW || (st === "three" && x === "+ 2 more");
    const headW = {separate: "Living room · Playing", idle: "Living room · Idle", paused: "Living room + Kitchen · Paused", together: "Living room + Kitchen · Playing", "together-other": "Living room + Kitchen · Playing",
      three: "Living room + Kitchen + Phoster · Playing"}[st];
    check(!m.music.rows && j(m.music.keys) === j(["library", "speakers"]) && m.music.speakers && m.music.speakers[0] === "Speakers" && withOk(m.music.speakers[1]),
      `${tag}: Music sheet: no chip / switch rows, Library then Speakers "${withW}" ${j(m.music.speakers)}`);
    check(m.music.grid.kicker && m.music.grid.band2 && m.music.grid.vol && !m.music.grid.clip.length, `${tag}: Music grid: cover top = kicker, Library / Speakers / transport one band, volume flush, no clipped key text ${j(m.music.grid)}`);
    check(m.music.head === headW, `${tag}: room line "${headW}" ${j(m.music.head)}`);
    check(!m.music.out.length && !m.music.scroll && !bad.test(m.music.words), `${tag}: Music card fits, no scroll, no forbidden words ${j(m.music.out)}`);
    check(j(m.music.vol) === j([["media_player.volume_set", {entity_id: LR, volume_level: .45}]]), `${tag}: big volume + = this room only ${j(m.music.vol)}`);
    // Speakers sheet
    const s = m.spk, Z = id => s.cols.find(c => c.zone === id) || {};
    check(s.title === "Speakers" && s.cols.map(c => c.zone).join() === [LR, KI, PH].join() && s.cols.map(c => c.name).join() === "Living room,Kitchen,Phoster",
      `${tag}: Speakers sheet: columns Living room / Kitchen / Phoster ${j(s.cols.map(c => c.name))}`);
    check(s.cols.every(c => c.sw.length === 2 && !c.sw.some(x => x.startsWith(c.zone + "="))), `${tag}: one switch per other zone ${j(s.cols.map(c => c.sw))}`);
    check(!s.out.length && !s.off && !s.scroll, `${tag}: Speakers sheet fits, no scroll ${j(s.out)}`);
    check(!s.small.length && !s.tiny.length, `${tag}: text >= 15px, targets >= 44px ${j([s.small, s.tiny])}`);
    check(!bad.test(s.words), `${tag}: no lead / group / sync / joined wording`);
    check(!s.rowTops.length, `${tag}: every row lines up across the columns ${j(s.rowTops)}`);
    check(s.cols.every(c => c.st !== "off" || (c.quiet && c.dim && c.pp[1] === false)) && s.cols.every(c => c.st === "off" || !c.quiet),
      `${tag}: an OFF zone's Play is outlined + tappable, its volume dim; active zones keep the filled key ${j(s.cols.map(c => [c.st, c.quiet, c.dim, c.pp]))}`);
    // symmetric switches: B on in A's column <=> A on in B's column
    const on = (a, b) => Z(a).sw.includes(b + "=true");
    check([[LR, KI], [LR, PH], [KI, PH]].every(([a, b]) => on(a, b) === on(b, a)), `${tag}: switches are symmetric ${j(s.cols.map(c => c.sw))}`);
    if (st === "separate") {
      check(Z(LR).word === "Playing" && Z(KI).word === "Playing" && Z(PH).word === "Off" && Z(LR).title === "Saturn" && Z(KI).title === "Lobby" && Z(PH).title === "Nothing playing"
        && s.cols.every(c => c.together === "false" && c.tag === "On its own" && c.sw.every(x => x.endsWith("=false"))) && j(Z(PH).pp) === j(["Play", false]) && j(Z(LR).pp) === j(["Pause", false]),
        `${tag}: each zone its own music ("On its own"), all off, Phoster's Play tappable ${j(s.cols)}`);
      check(j(m.calls.lrKi) === j([["media_player.join", {entity_id: LR, group_members: [KI]}]]), `${tag}: Living room column, Kitchen on = join on the Living room ${j(m.calls.lrKi)}`);
      check(j(m.calls.kiPhRow) === j([["media_player.join", {entity_id: KI, group_members: [PH]}]]), `${tag}: Kitchen column, the Phoster row's name = its switch ${j(m.calls.kiPhRow)}`);
      check(j(m.calls.phLr) === j([["media_player.join", {entity_id: PH, group_members: [LR]}]]), `${tag}: Phoster column, Living room on = join on Phoster ${j(m.calls.phLr)}`);
      check(j(m.calls.kiVol) === j([["media_player.volume_set", {entity_id: KI, volume_level: .41}]]), `${tag}: Kitchen column + = the Kitchen's volume ${j(m.calls.kiVol)}`);
    }
    if (st === "together" || st === "together-other") {
      const t = st === "together" ? "Saturn" : "Lobby";
      check(Z(LR).together === "true" && Z(KI).together === "true" && Z(PH).together === "false" && Z(LR).tag === "Together with Kitchen" && Z(KI).tag === "Together with Living room"
        && Z(PH).tag === "On its own" && Z(LR).title === t && Z(KI).title === t && on(LR, KI) && !on(LR, PH) && !on(KI, PH), `${tag}: Living room + Kitchen together, same music ${j(s.cols)}`);
      const keep = (a, b) => [["media_player.unjoin", {entity_id: a}], ["music_assistant.transfer_queue", {entity_id: a, source_player: b, auto_play: true}], ["media_player.media_stop", {entity_id: b}]];
      if (st === "together") {
        check(j(m.calls.lrKi) === j([["media_player.unjoin", {entity_id: KI}]]), `${tag}: Living room column, Kitchen off = unjoin the Kitchen ${j(m.calls.lrKi)}`);
        check(j(m.calls.kiLr) === j(keep(KI, LR)), `${tag}: Kitchen column, Living room off = the music stays in the Kitchen (unjoin, transfer_queue, stop) ${j(m.calls.kiLr)}`);
        check(j(m.calls.kiPh) === j([["media_player.join", {entity_id: LR, group_members: [PH]}]]), `${tag}: Kitchen column, Phoster on = join on the music's player ${j(m.calls.kiPh)}`);
        check(j(m.calls.kiPp) === j([["media_player.media_pause", {entity_id: LR}]]), `${tag}: Kitchen column Pause = the music's player ${j(m.calls.kiPp)}`);
      } else {
        check(j(m.calls.lrKi) === j(keep(LR, KI)), `${tag}: Living room column, Kitchen off = the music stays here (unjoin, transfer_queue, stop) ${j(m.calls.lrKi)}`);
        check(j(m.calls.kiLr) === j([["media_player.unjoin", {entity_id: LR}]]), `${tag}: Kitchen column, Living room off = unjoin the Living room ${j(m.calls.kiLr)}`);
      }
    }
    if (st === "three") {
      check(s.cols.every(c => c.together === "true" && c.title === "Lobby" && c.sw.every(x => x.endsWith("=true"))) && Z(LR).tag === "Together with Kitchen + Phoster",
        `${tag}: all three together ${j(s.cols)}`);
      check(j(m.calls.lrKi) === j([["media_player.unjoin", {entity_id: LR}], ["music_assistant.transfer_queue", {entity_id: LR, source_player: KI, auto_play: true}],
        ["media_player.join", {entity_id: LR, group_members: [PH]}], ["media_player.media_stop", {entity_id: KI}]]),
        `${tag}: Living room column, Kitchen off = the music stays here with Phoster (unjoin, transfer_queue, join the rest, stop) ${j(m.calls.lrKi)}`);
      check(j(m.calls.phLr) === j([["media_player.unjoin", {entity_id: LR}]]), `${tag}: Phoster column, Living room off = unjoin the Living room ${j(m.calls.phLr)}`);
    }
    if (st === "idle") {
      check(s.cols.every(c => c.word === "Off" && c.title === "Nothing playing" && c.together === "false" && c.pp[1] === false), `${tag}: nothing playing anywhere, Play tappable ${j(s.cols)}`);
      check(j(m.calls.lrPp) === j([["media_player.media_play", {entity_id: LR}]]), `${tag}: an idle zone's Play = media_play on it (its last queue) ${j(m.calls.lrPp)}`);
      check(j(m.calls.lrKi) === j([["media_player.join", {entity_id: LR, group_members: [KI]}]]), `${tag}: Kitchen on while idle = join on the Living room ${j(m.calls.lrKi)}`);
      const A = id => m.after.find(c => c.zone === id) || {};
      check(A(LR).together === "true" && A(KI).sw.includes(LR + "=true") && A(KI).title === "Saturn", `${tag}: the open sheet redraws on a state change ${j(m.after)}`);
    }
    if (st === "paused") {
      check(j(m.music.pp) === j(["Play", false, "Saturn", true, true]), `${tag}: Music sheet: idle with a title = Play (enabled), its title, cover and position ${j(m.music.pp)}`);
      check(j(m.music.ppCall) === j([["media_player.media_play", {entity_id: LR}]]), `${tag}: Music sheet Play = media_play on the music's player ${j(m.music.ppCall)}`);
      check(Z(LR).word === "Paused" && Z(KI).word === "Paused" && Z(LR).st === "pause" && Z(KI).st === "pause" && Z(LR).title === "Saturn" && Z(KI).title === "Saturn"
        && j(Z(LR).pp) === j(["Play", false]) && j(Z(KI).pp) === j(["Play", false]) && !Z(LR).quiet && Z(LR).img && Z(LR).tag === "Together with Kitchen" && Z(KI).tag === "Together with Living room",
        `${tag}: idle + title = PAUSED, its music, Play, still together ${j(s.cols)}`);
      check(Z(PH).word === "Off" && Z(PH).st === "off" && Z(PH).title === "Nothing playing" && Z(PH).tag === "On its own" && j(Z(PH).pp) === j(["Play", false]),
        `${tag}: idle without a title = OFF, Nothing playing ${j(Z(PH))}`);
      check(j(m.calls.lrPp) === j([["media_player.media_play", {entity_id: LR}]]) && j(m.calls.kiPp) === j([["media_player.media_play", {entity_id: LR}]]),
        `${tag}: a paused zone's Play = media_play on the music's player ${j([m.calls.lrPp, m.calls.kiPp])}`);
    }
    if (st !== "paused" && st !== "idle") check(m.music.pp[0] === "Pause" && m.music.pp[2] !== "Nothing playing", `${tag}: Music sheet Pause while playing ${j(m.music.pp)}`);
    if (st === "idle") check(m.music.pp[0] === "Play" && m.music.pp[1] === true && m.music.pp[2] === "Nothing playing", `${tag}: Music sheet idle without a title: Nothing playing, Play off ${j(m.music.pp)}`);
    check(m.back, `${tag}: Close leaves the Music sheet open`);
    check(!errs.length, `${tag}: no page errors ${errs.join(" | ")}`);
    await p.close();
  }
};
