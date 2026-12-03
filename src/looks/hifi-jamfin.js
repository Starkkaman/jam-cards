/* ---------- Hi-Fi drawing of jam-jamfin (1.8.0; the owner's prototype jamfin-dash/Prototype.dc.html) ----------
   hifiJamfin(P) is called once by src/looks/hifi.js with the pack's parts (P: ce, key, lab, ic, popup, fillPop, fader) and
   returns {render(card, body), css}: R["jam-jamfin"] and the pack CSS it adds. Classes are jf-prefixed (the pack's own
   c- names come through P.ce). The card (src/cards/jam-jamfin.js) keeps the model and the calls.
   Card face (the Living tab): playing / paused / trailer = poster, kicker JAMFIN · PLAYING · FILM, title, chapter line,
   progress (ticks each second while playing), play / pause in the film colour, Audio / Subs / Chapter keys (open their
   pickers in the pop-up); movie night = the gold band, MOVIE NIGHT · <phase>, headline, players with status; idle = Browse,
   Movie night, Continue watching (when Jamfin's browse has such a folder). "Opening Jamfin on the TV…" shows while the card
   launches Jamfin.
   Pop-up (Hi-Fi popup()): Now playing | Browse | Movie night. Now playing: backdrop + logo or title, film-colour band, the
   readout (timecode, left), the chapter-tick scrubber (release = jamfin.seek), Skip <segment>, transport, pickers, Stop and
   go to Jamfin home. Browse: search (300 ms debounce), the grid, a detail (Resume / Play from start / Play on TV). Movie
   night: the setup form, then the phases from the sensor with the host keys. Phone fit: Now playing and Movie night show
   whole at 360x720 (the taller bottom sheet, as the remote's); Browse scrolls. */
function hifiJamfin(P) {
  const {ce, key, lab, popup, fillPop, fader, jamState} = P;
  const NS = "http://www.w3.org/2000/svg";
  const glyph = (d, fill) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "jfg");
    s.innerHTML = d; if (fill) s.setAttribute("fill", "currentColor"); else { s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.8"); } return s; }; // static markup only
  const G = {pause: ['<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>', true], play: ['<path d="M7 4v16l13-8z"/>', true],
    prev: ['<path d="M6 5v14"/><path d="M19 5 9 12l10 7z"/>'], next: ['<path d="M18 5v14"/><path d="M5 5l10 7-10 7z"/>'],
    skip: ['<path d="M5 5l9 7-9 7z"/><path d="M18 5v14"/>'], search: ['<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>'],
    folder: ['<path d="M3 6h7l2 2h9v11H3z"/>']};
  const gl = k => glyph(G[k][0], G[k][1]);
  const span = (cls, t) => ce("span", cls, t);
  const btn = (cls, run, aria) => { const b = ce("button", cls); b.type = "button"; if (aria) b.setAttribute("aria-label", aria); if (run) b.addEventListener("click", e => { e.stopPropagation(); run(b, e); }); return b; };
  const img = (src, cls) => { const i = ce("img", cls); i.alt = ""; i.decoding = "async"; i.src = src; return i; };
  const inkFor = hex => { const c = parseRgb(hex); return c && luminance(c) < .18 ? "#f4efe4" : "#141820"; };
  const lum = hex => { const c = parseRgb(hex); return c ? luminance(c) : .5; };
  const GOLD = "#e0b43a";
  const up = s => String(s == null ? "" : s).toUpperCase();
  const kindWord = j => (j.kind === "episode" ? "EPISODE" : j.kind === "trailer" ? "TRAILER" : "FILM");
  const secsTo = iso => { const t = Date.parse(iso || ""); return isFinite(t) ? Math.max(0, Math.ceil((t - Date.now()) / 1000)) : null; };
  /* a select's option, short: "English · DTS-HD MA 5.1" -> "English" */
  const short = o => String(o || "").split(" · ")[0];
  const chapterLine = j => {
    if (j.kind === "trailer") return "Preview: the lights stay as they are";
    const ep = j.kind === "episode" && j.series ? [j.series, j.season != null && j.episode != null ? `S${j.season} E${j.episode}` : ""].filter(Boolean).join(" · ") : "";
    const ch = j.chapter ? `Ch ${j.chapter.index != null ? j.chapter.index + 1 : "?"} · ${j.chapter.name}` : "";
    return [ep, ch].filter(Boolean).join(" · ");
  };
  const colourOf = j => j.colour || null;
  const setColour = (node, j) => { const c = colourOf(j); if (c) { node.style.setProperty("--jfc", c); node.style.setProperty("--jfi", inkFor(c)); } };
  const status = card => { if (!card._jfBusy) return null; const s = ce("div", "jfst"); s.setAttribute("role", "status");
    s.append(lab(card._place() || "The TV"), span("jfstt", card._jfBusy)); return s; };
  const playKey = (card, j, cls) => { const b = btn("jfpl" + (cls ? " " + cls : ""), b => card.playPause(b), j.playing ? "Pause" : "Play"); b.dataset.key = "jf:play";
    b.append(gl(j.playing ? "pause" : "play")); return b; };
  const players = mn => (Array.isArray(mn.players) ? mn.players.filter(p => p && p.name) : []);
  const initial = (p, cls) => { const i = ce("i", "jfin" + (cls ? " " + cls : ""), String(p.name).trim().charAt(0).toUpperCase()); const c = jfHex(p.colour) || "#8a8f9c";
    i.style.background = c; i.style.color = inkFor(c); i.setAttribute("aria-hidden", "true"); return i; };
  const matchWord = mn => `MATCH ${mn.match || 1} OF ${mn.matches_in_round || 1}`;
  const phaseWord = mn => ({lobby: "LOBBY", reveal: "REVEAL", match: matchWord(mn), countdown: matchWord(mn), tie: "TIE", bracket: "BRACKET", champion: "CHAMPION"})[mn.phase] || up(mn.phase);
  const pickedN = mn => players(mn).filter(p => p.of > 0 && p.picked >= p.of).length;
  const allPicked = mn => players(mn).length >= 2 && pickedN(mn) === players(mn).length;
  const sumPicked = mn => players(mn).reduce((n, p) => n + (Number(p.picked) || 0), 0);
  const filmT = f => (f && (f.title || "A film")) || "";
  function headline(mn) {
    const m = mn.matchup || {};
    switch (mn.phase) {
      case "lobby": return allPicked(mn) ? "Everyone has picked" : "Waiting for picks";
      case "reveal": return `${sumPicked(mn)} films in the bracket`;
      case "match": case "countdown": case "tie": return m.a && m.b ? `${filmT(m.a)} vs ${filmT(m.b)}` : "Head to head";
      case "bracket": return mn.round_name ? `${mn.round_name} next` : "The bracket is on the TV";
      case "champion": return filmT(mn.champion) || "We have a champion";
      default: return "Movie night";
    }
  }
  function pStatus(mn, p) {
    if (mn.phase === "lobby") return p.of > 0 && p.picked >= p.of ? "ready" : `${p.picked || 0}/${p.of || mn.picks_per_player || 0}`;
    if (/^(match|countdown|tie)$/.test(mn.phase)) return ((mn.matchup && mn.matchup.voted) || []).includes(p.name) ? "voted" : "voting";
    return p.away ? "away" : p.name;
  }
  const NOTE = {lobby: "Tap to join or follow along.", reveal: "The picks just flipped up on the TV.", match: "Votes come from the players’ phones.",
    countdown: "Votes are in.", tie: "A tie: the coin decides.", bracket: "The bracket is on the TV.", champion: "Tap to play it."};

  /* ======================= the card face ======================= */
  function render(card, b) {
    const c = card._config, j = card._jf();
    card._jfLive = [];
    jamState(card, j.off ? "offline" : j.active || j.mn ? "on" : "off");
    const root = ce("div", "cm cw jf" + (c.size === "kiosk" ? " jfkio" : "")); root.dataset.st = j.off ? "offline" : j.active ? "on" : "off";
    setColour(root, j);
    b.append(root);
    const st = status(card); if (st) root.append(st);
    if (j.active) cardPlaying(card, root, j);
    else if (j.mn) cardNight(card, root, j);
    else cardIdle(card, root, j);
    // a state update refills the pop-up, except Browse (the search field keeps its focus) unless the launch status changed
    if (card._cmPop && (card._jfTab !== "browse" || card._jfBusyShown !== card._jfBusy)) fillPop(card);
    return true;
  }
  function cardPlaying(card, root, j) {
    const hd = btn("jfhd", () => openPop(card, "now"), `${j.title || "Jamfin"}: open now playing`);
    hd.append(j.poster ? img(j.poster, "jfpo") : ce("span", "jfpo jfpo0"));
    const tx = span("jftx");
    tx.append(span("jfkk", `JAMFIN · ${j.playing ? "PLAYING" : "PAUSED"} · ${kindWord(j)}`), span("jfti", j.title || "Jamfin"));
    const cl = chapterLine(j); if (cl) tx.append(span("jfcl", cl));
    const ch = span("jfcv", "›"); ch.setAttribute("aria-hidden", "true");
    hd.append(tx, ch);
    root.append(hd);
    if (j.dur) {
      const pr = ce("div", "jfpr"), p0 = span("jfmo", jfFmt(j.pos)), bar = ce("div", "jfbar"), fill = ce("i"), d = span("jfmo jfdim", jfFmt(j.dur));
      bar.append(fill); bar.setAttribute("aria-hidden", "true");
      const paint = () => { const q = card._pos(); if (q.pos == null || !q.dur) return; p0.textContent = jfFmt(q.pos); fill.style.width = (100 * q.pos / q.dur).toFixed(2) + "%"; };
      paint(); pr.append(p0, bar, d); root.append(pr);
      if (j.playing) card._jfLive.push(paint);
    }
    const ks = ce("div", "jfks");
    ks.append(playKey(card, j));
    const sk = (k, t, v, run) => { const b = btn("jfsk", run, `${t}: ${v}`); b.dataset.key = "jf:" + k; b.append(span("jfsl", up(t)), span("jfsv", v)); return b; };
    if (j.audio) ks.append(sk("audio", "Audio", short(j.audio.cur), () => openPop(card, "now", "audio")));
    if (j.subs) ks.append(sk("subs", "Subs", short(j.subs.cur), () => openPop(card, "now", "subs")));
    if (j.chapters) ks.append(sk("chap", "Chapter", j.chapter && j.chapter.index != null ? `${j.chapter.index + 1} / ${j.chapter.count || j.chapters.options.length}` : short(j.chapters.cur), () => openPop(card, "now", "chap")));
    ks.style.setProperty("--n", String(ks.children.length - 1));
    root.append(ks);
  }
  function chips(mn, cls) {
    const row = span("jfpcs" + (cls ? " " + cls : ""));
    for (const p of players(mn)) { const c = span("jfpc"); c.append(initial(p), span("", pStatus(mn, p))); c.setAttribute("aria-label", `${p.name}: ${pStatus(mn, p)}`); row.append(c); }
    return row;
  }
  function cardNight(card, root, j) {
    const mn = j.mn, hd = btn("jfmn", () => openPop(card, "mn"), `Movie night, ${phaseWord(mn).toLowerCase()}: open`);
    const top = span("jfmnh"); const k = span("jfkk jfkm"); k.append(ce("i", "jfmk"), document.createTextNode(`MOVIE NIGHT · ${phaseWord(mn)}`));
    const ch = span("jfcv", "›"); ch.setAttribute("aria-hidden", "true"); top.append(k, ch);
    hd.append(ce("i", "jfgb"), top, span("jfti", headline(mn)));
    if (players(mn).length) hd.append(chips(mn));
    hd.append(span("jfcl", NOTE[mn.phase] || ""));
    root.append(hd);
  }
  function cardIdle(card, root, j) {
    const box = ce("div", "jfid");
    const hd = ce("div", "jfidh"); hd.append(span("jfkk", j.off ? `JAMFIN · ${up(OFFLINE)}` : `JAMFIN · ${j.tvOn ? "TV ON" : "TV OFF"}`), span("jfcl", "Nothing on"));
    const keys = ce("div", "jfik");
    const br = key("Browse", null, () => openPop(card, "browse"), {key: "jf:browse"}); br.prepend(gl("search"));
    keys.append(br, key("Movie night", null, () => openPop(card, "mn"), {cls: "jfgold", key: "jf:mnset"}));
    box.append(hd, keys);
    const cont = card.continueList();
    if (cont.length) {
      const row = ce("div", "jfcw");
      row.setAttribute("aria-label", "Continue watching");
      for (const it of cont) {
        const t = btn("jfct", () => { card._jfDet = {item: it, resume: true}; openPop(card, "browse"); }, `Resume ${it.title}`);
        t.append(it.thumbnail ? img(card._url(it.thumbnail), "jfctp") : ce("span", "jfctp jfpo0"));
        if (it.position != null && it.runtime > 0) { const bar = ce("i", "jfcpr"), f = ce("i"); f.style.width = Math.min(100, 100 * it.position / it.runtime).toFixed(1) + "%"; bar.append(f); bar.setAttribute("aria-hidden", "true"); t.append(bar); }
        t.append(span("jfctt", it.title));
        row.append(t);
      }
      box.append(lab("Continue watching"), row);
    }
    root.append(box);
  }

  /* ======================= the pop-up ======================= */
  function openPop(card, tab, picker) {
    card._jfTab = tab || "now"; card._jfPick = picker || null;
    if (tab !== "browse") card._jfDet = null;
    if (card._cmPop && card._cmPop.api.isOpen() && card._cmPop.jf) { fillPop(card); return; }
    const c = card._config;
    const api = popup(card, {kicker: card._kicker(), title: "Jamfin", cls: "jfp", fill: (body, a) => fillBody(card, body, a),
      onClose: () => { card._jfPopLive = null; card._jfPick = null; card._jfDet = null; card._jfPath = null; card._arm(); }});
    card._cmPop.jf = true;
    if (c.size === "kiosk") api.pop.classList.add("jfkp");
    return api;
  }
  function popTitle(card, j) {
    if (card._jfBusy) return "Starting…";
    if (card._jfTab === "mn") return "Movie night";
    if (card._jfTab === "browse") return card._jfDet ? card._jfDet.item.title || "Browse" : "Browse";
    if (!j.active) return "Nothing on";
    return j.kind === "trailer" ? "Trailer" : j.playing ? "Now playing" : "Paused";
  }
  function fillBody(card, body, api) {
    const j = card._jf();
    card._jfPopLive = [];
    const h2 = api.face && api.face.querySelector(".t h2"); if (h2) h2.textContent = popTitle(card, j);
    setColour(api.pop, j);
    card._jfBusyShown = card._jfBusy;
    const st = status(card); if (st) body.append(st);
    const tb = ce("div", "jftb"); tb.setAttribute("role", "group"); tb.setAttribute("aria-label", "Show");
    for (const [k, t] of [["now", "Now playing"], ["browse", "Browse"], ["mn", "Movie night"]]) {
      tb.append(key(t, null, () => { if (card._jfTab === k && !(k === "browse" && card._jfDet)) return; card._jfTab = k; card._jfPick = null; if (k === "browse") card._jfDet = null; fillPop(card); },
        {key: "jf:tab:" + k, pressed: card._jfTab === k}));
    }
    body.append(tb);
    if (card._jfTab === "browse") browseTab(card, body, j);
    else if (card._jfTab === "mn") nightTab(card, body, j);
    else if (card._jfPick && j.active) pickerView(card, body, j);
    else if (j.active) nowTab(card, body, j);
    else nothingTab(card, body, j);
    card._arm();
  }
  /* ---------- Now playing ---------- */
  function nowTab(card, body, j) {
    const pan = ce("div", "jfnp");
    const art = ce("div", "jfart");
    if (j.backdrop || j.poster) art.append(img(j.backdrop || j.poster, "jfbd"));
    const cap = ce("div", "jfcap");
    if (j.logo && j.kind !== "trailer") { const l = img(j.logo, "jflogo"); l.alt = j.title || ""; cap.append(l); } else cap.append(span("jfat", j.kind === "trailer" ? `${j.title} · trailer` : j.title || "Jamfin"));
    const meta = [kindWord(j), j.kind === "episode" && j.series ? j.series : "", j.dur ? jfFmt(j.dur) : ""].filter(Boolean).join(" · ");
    cap.append(span("jfmeta", meta));
    art.append(cap);
    if (j.kind === "trailer") art.append(span("jfpv", "PREVIEW · LIGHTS UNCHANGED"));
    pan.append(art, ce("i", "jfbn"));
    const inner = ce("div", "jfin2");
    if (j.dur) {
      const ro = ce("div", "jfro"), rd = span("jfrd" + (j.playing ? "" : " jfpa"), jfFmt(j.pos, true)), lf = span("jflf"), lv = span("jfmo jflv", jfFmt(j.dur - j.pos));
      lf.append(lab("Left"), lv); ro.append(rd, lf);
      const showAt = v => { rd.textContent = jfFmt(v, true); lv.textContent = jfFmt(j.dur - v); };
      const sc = fader({card, orient: "h", cls: "thin jfsc", key: "jf:seek", value: Math.round(j.pos || 0), min: 0, max: Math.round(j.dur), lit: true, alwaysLit: true,
        color: j.colour || "var(--cor)", label: "Position", step: 10, page: 60, thumb: 18, text: v => jfFmt(v), capText: () => "",
        onShow: (v, user) => { if (user) showAt(v); }, commit: v => card.seek(v, sc)});
      for (const s of j.chapterStarts) if (s > 0 && s < j.dur) { const t = ce("i", "jftk"); t.style.left = `calc(3px + (100% - 6px) * ${(s / j.dur).toFixed(4)})`; sc.insertBefore(t, sc.lastChild); }
      if (j.segment && j.segment.start != null && j.segment.end != null && j.segment.end > j.segment.start) {
        const sg = ce("i", "jfseg"); sg.style.left = `calc(3px + (100% - 6px) * ${(j.segment.start / j.dur).toFixed(4)})`;
        sg.style.width = `calc((100% - 6px) * ${((j.segment.end - j.segment.start) / j.dur).toFixed(4)})`; sc.insertBefore(sg, sc.lastChild);
      }
      inner.append(ro, sc);
      if (j.playing) card._jfPopLive.push(() => { if (sc.dataset.drag) return; const q = card._pos(); if (q.pos == null) return; showAt(q.pos);
        sc.style.setProperty("--vn", String(Math.min(1, q.pos / q.dur))); sc.setAttribute("aria-valuenow", String(Math.round(q.pos))); sc.setAttribute("aria-valuetext", jfFmt(q.pos)); });
    }
    const cl = ce("div", "jfchl");
    if (j.kind === "trailer") cl.append(lab("Preview"), span("", " Lights unchanged"));
    else if (j.chapter) cl.append(lab(`Ch ${j.chapter.index != null ? j.chapter.index + 1 : "?"}`), span("", " " + j.chapter.name));
    if (cl.childNodes.length) inner.append(cl);
    pan.append(inner);
    body.append(pan);
    if (j.segment) {
      const w = j.segment.kind ? j.segment.kind.charAt(0).toUpperCase() + j.segment.kind.slice(1) : "segment";
      const sk = btn("c-k c-or jfskip", b => card.skipSegment(b), `Skip ${w.toLowerCase()}`); sk.dataset.key = "jf:skip";
      sk.append(span("", `Skip ${w.toLowerCase()}`), gl("skip")); body.append(sk);
    }
    const tr = ce("div", "jftr");
    const k5 = (k, aria, run, child) => { const b = btn("c-k jftk5", run, aria); b.dataset.key = "jf:" + k; b.append(child); return b; };
    tr.append(k5("prev", "Previous chapter", b => card.prevChapter(b), gl("prev")),
      k5("b10", "Back 10 seconds", b => card.seek((card._pos().pos || 0) - 10, b), span("jfmo", "−10")),
      playKey(card, j, "jfpl5"),
      k5("f30", "Forward 30 seconds", b => card.seek(Math.min(j.dur || 1e9, (card._pos().pos || 0) + 30), b), span("jfmo", "+30")),
      k5("next", "Next chapter", b => card.nextChapter(b), gl("next")));
    body.append(tr);
    const pk = ce("div", "jfpk");
    const row = (k, t, v) => { const b = btn("jfsk jfsk2", () => { card._jfPick = k; fillPop(card); }, `${t}: ${v}`); b.dataset.key = "jf:pk:" + k; b.append(span("jfsl", up(t)), span("jfsv", v)); return b; };
    if (j.audio) pk.append(row("audio", "Audio", short(j.audio.cur)));
    if (j.subs) pk.append(row("subs", "Subtitles", short(j.subs.cur)));
    if (j.chapters) pk.append(row("chap", "Chapter", j.chapter && j.chapter.index != null ? `${j.chapter.index + 1} / ${j.chapter.count || j.chapters.options.length}` : short(j.chapters.cur)));
    if (pk.children.length) { pk.style.setProperty("--n", String(pk.children.length)); body.append(pk); }
    body.append(key("Stop and go to Jamfin home", null, b => card.stopHome(b.currentTarget || null), {cls: "wide jfstop", key: "jf:stop"}));
  }
  function pickerView(card, body, j) {
    const k = card._jfPick, s = k === "audio" ? j.audio : k === "subs" ? j.subs : j.chapters, title = {audio: "Audio", subs: "Subtitles", chap: "Chapter"}[k];
    const hd = ce("div", "jfph"); hd.append(span("jfpht", title), key("Done", null, () => { card._jfPick = null; fillPop(card); }, {key: "jf:done"}));
    body.append(hd);
    const list = ce("div", "jfpls"); list.dataset.scroll = "1";
    for (const o of (s && s.options) || []) {
      const on = o === s.cur, b = btn("jfopt", async b => { card._jfPick = null; fillPop(card); await card.pick(k === "chap" ? "chapter_select" : k === "subs" ? "subtitles" : "audio", o, b); }, null);
      b.setAttribute("aria-pressed", String(on)); b.append(ce("i", "jfrg"), span("jfon", o));
      const cl = k === "chap" && j.chapterList.length === s.options.length ? j.chapterList[s.options.indexOf(o)] : null;
      if (cl) b.append(span("jfmo jfdim", jfFmt(cl.start)));
      list.append(b);
    }
    body.append(list);
  }
  function nothingTab(card, body, j) {
    const p = ce("div", "jfnt");
    p.append(lab(j.off ? "Jamfin · " + OFFLINE : "Nothing on"), span("jfntt", "Nothing is playing. Movie night is the bracket game: everyone picks films on their phone, they face off, the winner plays."));
    const ks = ce("div", "jfik");
    const br = key("Browse", null, () => { card._jfTab = "browse"; fillPop(card); }, {key: "jf:nb"}); br.prepend(gl("search"));
    ks.append(br, key("Set up movie night", null, () => { card._jfTab = "mn"; fillPop(card); }, {cls: "jfgold", key: "jf:nm"}));
    p.append(ks); body.append(p);
  }
  /* ---------- Browse ---------- */
  function browseTab(card, body, j) {
    if (card._jfDet) return detail(card, body, card._jfDet);
    const can = j.features & JF_BROWSE, canQ = j.features & JF_SEARCH;
    if (!can && !canQ) {
      const n = ce("div", "jfnt"); n.append(lab("Browse"), span("jfntt", "Browse opens once Jamfin on the TV has said hello. Open Jamfin on the TV, then try again."),
        key("Open Jamfin on the TV", null, b => card.launch(b.currentTarget || null), {cls: "wide", key: "jf:launch"}));
      body.append(n); return;
    }
    const q = ce("label", "jfq"); q.append(gl("search"));
    const inp = ce("input", "jfqi"); inp.type = "search"; inp.placeholder = "Search your films"; inp.setAttribute("aria-label", "Search your films"); inp.value = card._jfQ || ""; inp.dataset.key = "jf:q";
    inp.autocomplete = "off"; inp.enterKeyHint = "search";
    if (!canQ) inp.disabled = true;
    q.append(inp);
    const hl = lab(""), grid = ce("div", "jfgr");
    body.append(q, hl, grid);
    const path = card._jfPath || (card._jfPath = []);
    const show = (items, head, back) => {
      grid.textContent = ""; hl.textContent = head;
      if (back) { const b = key("‹ Back", null, () => { path.pop(); load(); }, {key: "jf:back", cls: "jfbk"}); grid.append(b); }
      for (const it of items) {
        const t = btn("jftl", () => { if (it.can_expand && !it.can_play) { path.push({id: it.media_content_id, type: it.media_content_type, title: it.title}); load(); } else { card._jfDet = {item: it}; fillPop(card); } }, it.title);
        t.append(it.thumbnail ? img(card._url(it.thumbnail), "jftp") : (() => { const s = span("jftp jfpo0"); s.append(gl("folder")); return s; })(), span("jftt", it.title));
        grid.append(t);
      }
      if (!items.length) grid.append(span("jfntt", head === "0 RESULTS" ? `Nothing matches “${card._jfQ}”.` : "Nothing here."));
    };
    const fail = err => { grid.textContent = ""; hl.textContent = "Browse"; grid.append(span("jfntt", (shortError(err).short) || "Jamfin did not answer.")); };
    const load = () => {
      const qq = (card._jfQ || "").trim();
      if (qq && canQ) {
        hl.textContent = "Searching…";
        card.search(qq).then(r => { if (card._jfQ.trim() !== qq) return; const items = (r && (r.result || r.children)) || []; show(items, `${items.length} RESULT${items.length === 1 ? "" : "S"}`); }, fail);
        return;
      }
      const top = path[path.length - 1];
      hl.textContent = "Loading…";
      card.browse(top ? top.id : null, top ? top.type : null).then(r => {
        if ((card._jfQ || "").trim()) return;
        const items = ((r && r.children) || []).filter(Boolean);
        show(items, `${up(top ? top.title : (r && r.title) || "Jamfin")} · ${items.length}`, !!top);
      }, fail);
    };
    inp.addEventListener("input", () => { card._jfQ = inp.value; clearTimeout(card._jfQt); card._jfQt = setTimeout(load, 300); });
    inp.addEventListener("keydown", e => e.stopPropagation());
    load();
  }
  function detail(card, body, d) {
    const it = d.item, wrap = ce("div", "jfdt");
    wrap.append(key("‹ Browse", null, () => { card._jfDet = null; fillPop(card); }, {key: "jf:det:back", cls: "jfbk"}));
    const top = ce("div", "jfdth");
    top.append(it.thumbnail ? img(card._url(it.thumbnail), "jfdp") : span("jfdp jfpo0"));
    const tx = span("jfdtx");
    const kind = ({movie: "FILM", episode: "EPISODE", tv_show: "SERIES", season: "SEASON", video: "VIDEO", channel: "CHANNEL"})[it.media_class] || "";
    tx.append(span("jfdti", it.title || ""));
    if (kind) tx.append(span("jfkk", kind));
    if (d.resume) tx.append(span("jfcl", it.position != null && it.runtime > 0 ? `${Math.max(1, Math.round((it.runtime - it.position) / 60))} min left · from ${jfFmt(it.position)}` : "From Continue watching"));
    top.append(tx); wrap.append(top);
    if (d.resume) {
      wrap.append(key("Resume on TV", null, b => card.playItem(it, "resume", b.currentTarget || null), {cls: "or big wide", key: "jf:resume"}),
        key("Play from the start", null, b => card.playItem(it, "start", b.currentTarget || null), {cls: "big wide", key: "jf:start"}));
    } else wrap.append(key("Play on TV", null, b => card.playItem(it, null, b.currentTarget || null), {cls: "or big wide", key: "jf:playtv"}));
    wrap.append(span("jfnote", "If the TV is off, it turns on and Jamfin comes to the front first."));
    body.append(wrap);
  }
  /* ---------- Movie night ---------- */
  function nightTab(card, body, j) {
    const mn = j.mn;
    if (!mn) return setup(card, body);
    const box = ce("div", "jfmnb");
    const hostKeys = list => { const g = ce("div", "jfhk"); g.style.setProperty("--n", String(list.length));
      for (const [k, t, cls] of list) g.append(key(t, null, b => card.night(k, b.currentTarget || null), {key: "jf:mn:" + k, cls}));
      return g; };
    const countdown = (fmt) => { const s = secsTo(mn.countdown_ends_at); if (s == null) return null; const n = ce("div", "jfbnr", fmt(s)); n.setAttribute("role", "timer");
      card._jfPopLive.push(() => { const v = secsTo(mn.countdown_ends_at); if (v != null) n.textContent = fmt(v); }); return n; };
    const ppl = (head, prog) => { const p = ce("div", "jfppl"); p.append(span("jfpplh", head));
      for (const pl of players(mn)) { const r = ce("div", "jfpr2"), nm = span("jfpn", pl.name); if (pl.host || pl.name === mn.host) nm.append(span("jfht", "HOST")); if (pl.away) nm.append(span("jfht", "AWAY"));
        r.append(initial(pl, "jfin30"), nm); if (prog) { const done = pl.of > 0 && pl.picked >= pl.of; const g = span("jfmo jfprog" + (done ? " jfdone" : ""), "✓".repeat(Math.min(pl.picked || 0, 9)) + "·".repeat(Math.max(0, Math.min(9, (pl.of || 0) - (pl.picked || 0)))));
          g.setAttribute("aria-label", `${pl.picked || 0} of ${pl.of || 0} picked`); r.append(g); } p.append(r); }
      return p; };
    const theme = mn.theme ? up(mn.theme) : "ANYTHING";
    if (mn.phase === "lobby") {
      const top = ce("div", "jfgp"); top.append(ce("i", "jfgb"));
      const k = span("jfkk jfkm"); k.append(ce("i", "jfmk"), document.createTextNode(`LOBBY · ${theme} · ${mn.picks_per_player || "?"} EACH`));
      top.append(k, span("jfgt", "Scan the code on the TV, or join from this phone. Picks stay secret until the reveal."));
      const url = String(mn.join_url || "");
      if (/^https?:\/\//i.test(url)) { const a = ce("a", "jfjoin", "Join on this phone"); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.dataset.key = "jf:join"; top.append(a); }
      box.append(top);
      const n = players(mn).length, done = pickedN(mn), all = allPicked(mn);
      box.append(ppl(all ? "PLAYERS · ALL PICKED" : `PLAYERS · ${done} OF ${n} PICKED`, true));
      const g = ce("div", "jfhk jfhk2");
      g.append(key("Reveal picks", null, b => card.night("reveal", b.currentTarget || null), {key: "jf:mn:reveal", cls: all ? "jfgold" : ""}),
        key("End night", null, b => card.night("end", b.currentTarget || null), {key: "jf:mn:end"}));
      box.append(g);
    } else if (mn.phase === "reveal") {
      box.append(span("jfh22", `All ${sumPicked(mn)} picks are in`), ppl(`PLAYERS · ${players(mn).length}`, true));
      const cd = countdown(s => `The bracket forms in ${s}`); if (cd) box.append(cd);
      box.append(hostKeys([["show_now", "Show now"], [mn.auto_advance === false ? "resume" : "pause", mn.auto_advance === false ? "Resume" : "Pause"], ["end", "End night"]]));
    } else if (/^(match|countdown|tie)$/.test(mn.phase)) {
      const m = mn.matchup || {}, voted = Array.isArray(m.voted) ? m.voted : [];
      const hd = ce("div", "jfmh"); hd.append(lab(`${mn.round_name ? up(mn.round_name) : "ROUND " + (mn.round || 1)} · ${matchWord(mn)}`), span("jfcl", `${voted.length} of ${players(mn).length} voted`));
      box.append(hd);
      const pair = ce("div", "jfpair");
      for (const side of ["a", "b"]) {
        const f = m[side] || {}, won = m.winner === side, lost = m.winner && !won, col = ce("div", "jfside");
        const tile = ce("div", "jffilm" + (won ? " jfwon" : lost ? " jflost" : "") + (f.poster ? " jfhp" : ""));
        const ft = span("jfftx"); ft.append(span("jfft", filmT(f) || "—"), span("jfmo jfdim", f.year ? String(f.year) : ""));
        // 0.4.0 poster: an HA URL with a per-run token, read from the state on every render (null: private profile -> the colour tile)
        if (f.poster) tile.append(img(card._url(f.poster), "jffp"));
        tile.append(ft);
        if (won) tile.append(span("jfwin", `WINNER · ${m.votes_a != null ? m.votes_a : "?"}–${m.votes_b != null ? m.votes_b : "?"}${m.coin_flip ? " · COIN" : ""}`));
        col.append(tile, key("Trailer", null, b => card.trailer(side, b.currentTarget || null), {key: "jf:tr:" + side, aria: `Trailer: ${filmT(f)}`}));
        pair.append(col);
      }
      box.append(pair);
      const vr = ce("div", "jfvr"); vr.append(lab("Voted"));
      for (const name of voted) { const p = players(mn).find(x => x.name === name) || {name}; const i = initial(p, "jfin26"); i.setAttribute("aria-hidden", "false"); i.setAttribute("aria-label", name); i.setAttribute("role", "img"); vr.append(i); }
      box.append(vr);
      const cd = mn.phase === "tie" ? countdown(s => `Tied! Coin flip in ${s}`) : countdown(s => (m.winner ? `Next matchup in ${s}` : `Results in ${s}`));
      if (cd) box.append(cd);
      else if (mn.phase === "tie") box.append(ce("div", "jfbnr", "Tied! The coin decides"));
      const keys = [["show_now", "Show now"], ["revote", "Revote"], [mn.auto_advance === false ? "resume" : "pause", mn.auto_advance === false ? "Resume" : "Pause"], ["end", "End"]];
      if (mn.phase === "tie") keys.splice(1, 0, ["flip_now", "Flip now"]);
      box.append(hostKeys(keys.slice(0, 4)));
    } else if (mn.phase === "bracket") {
      box.append(span("jfh22", mn.round_name ? `${mn.round_name} next` : `Round ${mn.round || 1} done`));
      const m = mn.matchup;
      if (m && m.a && m.b) {
        const h = ce("div", "jfhist"); h.append(lab(`LAST MATCH${m.coin_flip ? " · COIN FLIP" : ""}${m.votes_a != null ? ` · ${m.votes_a}–${m.votes_b}` : ""}`));
        const l = span("jfhl"); l.append(span(m.winner === "a" ? "jfw" : "jfdim", filmT(m.a)), span("jfdim", " vs "), span(m.winner === "b" ? "jfw" : "jfdim", filmT(m.b))); h.append(l); box.append(h);
      }
      box.append(ppl(`PLAYERS · ${players(mn).length}`, false));
      const cd = countdown(s => `Next matchup in ${s}`); if (cd) box.append(cd);
      box.append(hostKeys([["show_now", "Show now"], [mn.auto_advance === false ? "resume" : "pause", mn.auto_advance === false ? "Resume" : "Pause"], ["end", "End night"]]));
    } else if (mn.phase === "champion") {
      const ch = mn.champion || {}, m = mn.matchup || {};
      const p = ce("div", "jfgp jfchamp"); p.append(ce("i", "jfgb"));
      const k = span("jfkk jfkm"); k.append(ce("i", "jfmk"), document.createTextNode("TONIGHT’S CHAMPION"));
      const cr = ce("div", "jfchr" + (ch.poster ? " jfhp" : "")), ctx = span("jfftx");
      if (ch.poster) cr.append(img(card._url(ch.poster), "jfcp2"));
      ctx.append(span("jfct2", filmT(ch) || "The winner")); cr.append(ctx); p.append(k, cr);
      const line = [ch.year ? String(ch.year) : "", m.votes_a != null && m.votes_b != null ? `won the final ${Math.max(m.votes_a, m.votes_b)}–${Math.min(m.votes_a, m.votes_b)}${m.coin_flip ? " on a coin flip" : ""}` : ""].filter(Boolean).join(" · ");
      if (line) ctx.append(span("jfcl", line));
      box.append(p);
      if (ch.id) box.append(key("Play it on the TV", null, b => card.playId(ch.id, b.currentTarget || null), {cls: "jfgold big wide", key: "jf:mn:play"}));
      box.append(key("End without playing", null, b => card.night("end", b.currentTarget || null), {cls: "wide jfstop", key: "jf:mn:end"}));
    } else {
      box.append(span("jfh22", "Movie night"), hostKeys([["end", "End night"]]));
    }
    body.append(box);
  }
  function setup(card, body) {
    const c = card._config, f = card._jfForm || (card._jfForm = {theme: "Anything", picks: 2, rating: 0, length: 0, unwatched: false});
    const box = ce("div", "jfms");
    const themes = card._jf().themes;
    if (!themes.length) box.append(span("jfnote", "Everyone joins from their phone, secretly picks films, then they face off head to head. The last film standing plays."));
    const th = ce("div", "jfthb"), tl = ce("label", "jfthl"); tl.append(lab("Theme"));
    if (themes.length) { // 0.4.0: the integration's themes, grouped; "Anything" = no theme
      const row = ce("div", "jfths"), mark = () => { for (const b of row.querySelectorAll(".c-k")) b.setAttribute("aria-pressed", String((b.dataset.tid || "") === (f.themeId || ""))); };
      row.append(lab("Theme", "jfthg"));
      const any = key("Anything", null, () => { f.themeId = null; mark(); }, {key: "jf:th:", pressed: !f.themeId}); row.append(any);
      let g = null;
      for (const t of themes) {
        if (t.group && t.group !== g) { g = t.group; row.append(lab(t.group, "jfthg")); }
        const b = key(t.name, null, () => { f.themeId = t.id; mark(); }, {key: "jf:th:" + t.id, pressed: f.themeId === t.id}); b.dataset.tid = t.id; row.append(b);
      }
      th.append(row); box.append(th);
    } else {
    const inp = ce("input", "jfthi"); inp.type = "text"; inp.maxLength = 80; inp.value = f.theme; inp.setAttribute("aria-label", "Theme"); inp.dataset.key = "jf:theme"; inp.autocomplete = "off";
    inp.addEventListener("input", () => { f.theme = inp.value; for (const b of chipRow.children) b.setAttribute("aria-pressed", String(b.textContent === f.theme)); });
    inp.addEventListener("keydown", e => e.stopPropagation());
    tl.append(inp); th.append(tl);
    const chipRow = ce("div", "jfths");
    for (const t of (c.themes || JF_THEMES)) chipRow.append(key(t, null, () => { f.theme = t; inp.value = t; for (const b of chipRow.children) b.setAttribute("aria-pressed", String(b.textContent === t)); }, {key: "jf:th:" + t, pressed: f.theme === t}));
    th.append(chipRow); box.append(th);
    }
    const pr = ce("div", "jfrow"), pt = span("jfrt"); pt.append(span("jfrn", "Films per player"), span("jfrs", "Each player picks this many"));
    const stp = span("jfstp"), val = span("jfmo jfval", String(f.picks));
    const set = d => { f.picks = Math.max(1, Math.min(5, f.picks + d)); val.textContent = String(f.picks); less.disabled = f.picks <= 1; more.disabled = f.picks >= 5; };
    const less = key("−", null, () => set(-1), {aria: "Fewer films", key: "jf:less"}), more = key("+", null, () => set(1), {aria: "More films", key: "jf:more"});
    stp.append(less, val, more); pr.append(pt, stp); box.append(pr); set(0);
    const fl = ce("div", "jffl");
    const frow = (name, get, run, k) => { const b = btn("jffr", b => { run(); v.textContent = get(); b.setAttribute("aria-label", `${name}: ${get()}`); }, `${name}: ${get()}`); b.dataset.key = k;
      const v = span("jfmo jffv", get()); b.append(span("", name), v); return b; };
    fl.append(frow("Max age rating", () => (f.rating ? JF_RATINGS[f.rating] : "Any"), () => { f.rating = (f.rating + 1) % JF_RATINGS.length; }, "jf:rating"),
      frow("Max length", () => JF_LENGTHS[f.length][1], () => { f.length = (f.length + 1) % JF_LENGTHS.length; }, "jf:length"),
      frow("Unwatched only", () => (f.unwatched ? "On" : "Off"), () => { f.unwatched = !f.unwatched; }, "jf:unw"));
    box.append(fl);
    box.append(key("Open the lobby on the TV", null, b => card.startNight(f, b.currentTarget || null), {cls: "jfgold big wide", key: "jf:mn:start"}));
    body.append(box);
  }

  /* ======================= CSS ======================= */
  const css = `
.c-cm.jf{display:grid;gap:0;padding:0;--jfc:var(--cor);--jfi:#1a1206;--jfgold:${GOLD}}
.c-cm.jf.jfkio{max-width:440px;margin:0 auto}
.jf .jfg,.pop.jfp .jfg{width:20px;height:20px;display:block;flex:none}
.jfhd{appearance:none;display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:12px;padding:12px;background:none;border:0;text-align:left;width:100%;cursor:pointer;color:var(--cink);align-items:start}
.jfpo{width:56px;aspect-ratio:2/3;object-fit:cover;display:block;border-radius:6px;background:var(--ckey)}
.jfpo0{display:grid;place-items:center;background:var(--ckey);color:var(--cdim)}
.jftx{display:flex;flex-direction:column;gap:3px;min-width:0}
.jfkk{font:500 12px var(--cmono);letter-spacing:.14em;color:var(--cdim);text-transform:uppercase}
.jfkm{display:flex;align-items:center;gap:8px}
.jfmk{width:8px;height:8px;background:var(--jfgold);flex:none;border-radius:2px}
.jfti{font:500 19px/1.15 var(--body);overflow-wrap:anywhere}
.jfcl{font-size:14px;color:var(--cdim);line-height:1.3}
.jfcv{color:var(--cdim);font:400 20px/1 var(--body);align-self:center}
.jfpr{padding:0 12px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px}
.jfmo{font:500 13px var(--cmono);font-variant-numeric:tabular-nums}
.jfdim{color:var(--cdim)}
.jfbar{height:6px;border-radius:3px;background:var(--cgroove);position:relative;overflow:hidden}
.jfbar i{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--jfc)}
.jfks{padding:12px;display:grid;grid-template-columns:56px repeat(var(--n,3),minmax(0,1fr));gap:8px}
.jfpl{appearance:none;height:52px;border:0;border-radius:12px;background:var(--jfc);color:var(--jfi);display:grid;place-items:center;cursor:pointer;min-width:44px}
.jfpl .jfg{width:22px;height:22px}
.jfsk{appearance:none;height:52px;border:1px solid var(--cln);border-radius:12px;background:var(--ckey);color:var(--cink);display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:0 8px;text-align:left;min-width:0;cursor:pointer;gap:1px}
.jfsl{font:500 12px var(--cmono);letter-spacing:.1em;color:var(--cdim)}
.jfsv{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.jfmn{appearance:none;display:flex;flex-direction:column;gap:10px;padding:0 12px 12px;background:none;border:0;text-align:left;width:100%;cursor:pointer;color:var(--cink)}
.jfgb{display:block;height:6px;background:var(--jfgold);margin:0 -12px;border-radius:15px 15px 0 0}
.jfmnh{display:flex;justify-content:space-between;align-items:center;width:100%}
.jfpcs{display:flex;gap:6px;flex-wrap:wrap}
.jfpc{height:28px;padding:0 10px 0 4px;display:inline-flex;align-items:center;gap:6px;background:var(--ckey);border-radius:999px;font-size:13px}
.jfin{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:600 12px var(--body);font-style:normal;flex:none}
.jfid{padding:12px;display:grid;gap:10px}
.jfidh{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.jfik{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.jfik .c-k{min-height:52px;font-size:16px}
.c-k.jfgold{background:var(--jfgold);border-color:var(--jfgold);color:#1a1206}
.jfcw{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.jfct,.jftl{appearance:none;padding:0;background:none;border:0;display:flex;flex-direction:column;gap:5px;text-align:left;cursor:pointer;color:var(--cink);min-width:0}
.jfctp,.jftp{width:100%;aspect-ratio:2/3;object-fit:cover;display:grid;place-items:center;border-radius:8px;background:var(--ckey);color:var(--cdim)}
.jfctt,.jftt{font-size:13px;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.jfst{display:grid;gap:2px;padding:10px 12px;margin:12px 12px 0;background:var(--ckey);border-radius:12px;border-left:4px solid var(--cor)}
.pop.jfp .jfst{margin:0}
.jfstt{font-size:15px}
/* the pop-up: a taller phone sheet (as the remote's), the three tabs, the tabs' parts */
@media (max-width:600px){.pop.c-cmp.jfp:not(.c-kio) .sheet > .face{max-height:calc(100vh - 24px - env(safe-area-inset-top,0px));max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px));--p-b:14px}}
.pop.jfp{--jfc:var(--cor);--jfi:#1a1206;--jfgold:${GOLD}}
.pop.jfp .body{gap:10px}
.pop.jfp .sheet > .face{gap:12px}
.jftb{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.jftb .c-k{height:44px;min-height:44px;border-radius:0;padding:4px 6px;font-size:15px}
.jftb .c-k:first-child{border-radius:12px 0 0 12px}.jftb .c-k:last-child{border-radius:0 12px 12px 0}
.jftb .c-k + .c-k{margin-left:-1px}.jftb .c-k[aria-pressed=true]{z-index:1}
.jfnp{background:var(--cpl);border:1px solid var(--cln);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
.jfart{position:relative;height:118px;background:#06080c;overflow:hidden}
.jfbd{width:100%;height:100%;object-fit:cover;display:block;opacity:.8}
.jfcap{position:absolute;left:0;right:0;bottom:0;padding:8px 14px 8px;background:rgba(6,8,12,.72);display:flex;flex-direction:column;gap:4px;color:#ece5d3}
.jflogo{max-width:180px;max-height:44px;object-fit:contain;object-position:left bottom;display:block}
.jfat{font:600 22px/1.05 var(--body);color:#ece5d3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jfmeta{font:500 12px var(--cmono);letter-spacing:.12em;color:#ece5d3}
.jfpv{position:absolute;right:10px;top:10px;font:500 12px var(--cmono);letter-spacing:.12em;background:#ece5d3;color:#10141d;padding:3px 7px;border-radius:6px}
.jfbn{display:block;height:6px;background:var(--jfc)}
.jfin2{padding:10px 12px 10px;display:grid;gap:8px}
.jfro{display:flex;justify-content:space-between;align-items:center;gap:10px}
.jfrd{background:var(--cwin);border:1px solid var(--cwrim);border-radius:8px;padding:3px 10px;font:500 26px/1.1 var(--cmono);color:#ece5d3;font-variant-numeric:tabular-nums}
.jfrd.jfpa{color:#a29d8f}
.jflf{display:flex;flex-direction:column;align-items:flex-end}
.jflv{font-size:17px}
.c-hf.jfsc .c-cp{width:18px;left:calc((100% - 18px) * var(--vn))}
.c-hf.jfsc .c-fl{background:var(--jfc)}
.jfsc .jftk{position:absolute;top:3px;bottom:3px;width:2px;margin-left:-1px;background:var(--cgd);opacity:.85;pointer-events:none}
.jfsc .jfseg{position:absolute;bottom:3px;height:4px;background:var(--cink);opacity:.55;pointer-events:none;border-radius:2px}
.jfchl{font-size:15px;line-height:1.3}
.jfchl .c-lab{letter-spacing:.1em}
.c-k.jfskip{justify-content:space-between;min-height:48px;font-size:17px;width:100%;padding:0 16px}
.jftr{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.jftr .c-k,.jftr .jfpl{height:52px;min-height:52px;padding:0;min-width:0}
.jftr .jfmo{font-size:15px}
.jfpk{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:8px}
.jfpk .jfsk{height:52px}
.c-k.jfstop{background:transparent;color:var(--cdim);min-height:44px}
.jfph{display:flex;justify-content:space-between;align-items:center;gap:10px}
.jfpht{font:500 19px var(--body)}
.jfpls{display:flex;flex-direction:column}
.jfopt{appearance:none;min-height:50px;background:none;border:0;border-bottom:1px solid var(--cln);display:flex;align-items:center;gap:12px;text-align:left;font-size:16px;padding:0 2px;color:var(--cink);cursor:pointer;width:100%}
.jfrg{width:18px;height:18px;border-radius:50%;border:2px solid var(--cdim);flex:none}
.jfopt[aria-pressed=true] .jfrg{border-color:var(--cor);background:var(--cor);box-shadow:inset 0 0 0 3px var(--cgd)}
.jfnt{background:var(--cpl);border:1px solid var(--cln);border-radius:16px;padding:12px;display:grid;gap:10px}
.jfntt{font-size:15px;line-height:1.4}
.jfnote{font-size:13px;color:var(--cdim);line-height:1.35}
.jfq{display:flex;align-items:center;gap:10px;height:48px;padding:0 12px;background:var(--cwin);border:1px solid var(--cwrim);border-radius:12px;color:var(--cdim)}
.jfqi,.jfthi{flex:1;min-width:0;background:transparent;border:0;outline:none;font:400 16px var(--body);color:var(--cink);height:44px}
.jfqi::placeholder,.jfthi::placeholder{color:var(--cdim)}
.jfgr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.c-k.jfbk{justify-self:start;grid-column:1/-1}
.jfdt{display:grid;gap:10px}
.jfdth{display:flex;gap:12px}
.jfdp{width:110px;aspect-ratio:2/3;object-fit:cover;display:block;border-radius:8px;flex:none;background:var(--ckey)}
.jfdtx{display:flex;flex-direction:column;gap:6px;min-width:0}
.jfdti{font:500 22px/1.15 var(--body);overflow-wrap:anywhere}
.jfmnb,.jfms{display:grid;gap:10px}
.jfgp{background:var(--cpl);border:1px solid var(--cln);border-radius:16px;padding:0 12px 12px;display:grid;gap:8px;overflow:hidden}
.jfgp .jfgb{margin:0 -12px 2px}
.jfgt{font-size:15px;line-height:1.35}
.jfjoin{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:12px;background:var(--jfgold);color:#1a1206;font:500 17px var(--body);text-decoration:none}
.jfjoin:focus-visible{outline:2px solid var(--cink);outline-offset:2px}
.jfppl{background:var(--cpl);border:1px solid var(--cln);border-radius:16px;display:flex;flex-direction:column}
.jfpplh{padding:8px 12px;font:500 12px var(--cmono);letter-spacing:.14em;color:var(--cdim)}
.jfpr2{min-height:44px;border-top:1px solid var(--cln);display:flex;align-items:center;gap:10px;padding:0 12px}
.jfin30{width:28px;height:28px;font-size:14px}
.jfin26{width:26px;height:26px;font-size:13px}
.jfpn{flex:1;font-size:16px;min-width:0;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.jfht{font:500 12px var(--cmono);letter-spacing:.1em;color:var(--cdim)}
.jfprog{font-size:14px;letter-spacing:.1em;color:var(--cdim)}
.jfprog.jfdone{color:var(--cink)}
.jfhk{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:8px}
.jfhk .c-k{padding:6px 4px;min-width:0;font-size:15px;min-height:48px}
.jfhk2{grid-template-columns:2fr 1fr}
.jfh22{font:500 22px/1.2 var(--body)}
.jfmh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}
.jfpair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.jfside{display:grid;gap:6px;min-width:0}
.jffilm{min-height:112px;background:var(--ckey);border:3px solid transparent;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:4px;position:relative}
.jffilm.jfwon{border-color:var(--jfgold)}
.jffilm.jfhp{display:grid;grid-template-columns:48px minmax(0,1fr);column-gap:8px;align-content:start}
.jffilm.jfhp .jfwin{grid-column:1/-1;margin-top:8px}
.jffp{width:48px;aspect-ratio:2/3;object-fit:cover;display:block;border-radius:6px;background:var(--cgroove)}
.jffilm.jflost .jffp{opacity:.5}
.jfftx{display:flex;flex-direction:column;gap:4px;min-width:0}
.jfchr{display:flex;gap:12px;align-items:center}
.jfcp2{width:64px;aspect-ratio:2/3;object-fit:cover;display:block;border-radius:8px;flex:none;background:var(--cgroove)}
.jfcpr{display:block;height:4px;border-radius:2px;background:var(--cgroove);overflow:hidden;margin-top:-2px}
.jfcpr i{display:block;height:100%;background:var(--cink)}
.jfon{flex:1;min-width:0}
.jfths .jfthg{align-self:center;padding:0 2px 0 6px}
.jfths .jfthg:first-child{padding-left:0}
.jffilm.jflost .jfft{color:var(--cdim)}
.jfft{font:500 16px/1.2 var(--body);overflow-wrap:anywhere}
.jfwin{margin-top:auto;background:var(--jfgold);color:#1a1206;font:500 12px var(--cmono);letter-spacing:.1em;padding:4px 6px;border-radius:6px;text-align:center}
.jfvr{display:flex;gap:6px;align-items:center;min-height:28px;flex-wrap:wrap}
.jfvr .c-lab{margin-right:4px}
.jfbnr{background:var(--cwin);border:1px solid var(--cwrim);border-radius:10px;padding:8px 12px;font:500 16px var(--cmono);letter-spacing:.06em;color:#ece5d3}
.jfhist{background:var(--cpl);border:1px solid var(--cln);border-radius:12px;padding:8px 12px;display:grid;gap:4px}
.jfhl{font-size:15px}
.jfw{font-weight:600}
.jfchamp{border-color:var(--jfgold)}
.jfct2{font:500 24px/1.1 var(--body);overflow-wrap:anywhere}
.jfthb{display:grid;gap:8px}
.jfthl{display:flex;align-items:center;gap:10px;height:46px;padding:0 4px 0 12px;background:var(--cwin);border:1px solid var(--cwrim);border-radius:12px}
.jfthl .c-lab{flex:none}
.jfths{display:flex;flex-wrap:wrap;gap:6px}
.jfths .c-k{border-radius:999px;padding:6px 12px;font-size:14px;min-height:44px}
.jfrow{background:var(--cpl);border:1px solid var(--cln);border-radius:16px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 6px 6px 12px}
.jfrt{display:flex;flex-direction:column;min-width:0}
.jfrn{font-size:16px}.jfrs{font-size:13px;color:var(--cdim)}
.jfstp{display:flex;align-items:center;gap:4px;flex:none}
.jfstp .c-k{width:44px;height:44px;padding:0;font-size:20px}
.jfval{width:44px;height:44px;display:grid;place-items:center;background:var(--cwin);border:1px solid var(--cwrim);border-radius:10px;font-size:20px;color:#ece5d3}
.jffl{background:var(--cpl);border:1px solid var(--cln);border-radius:16px;display:flex;flex-direction:column}
.jffr{appearance:none;min-height:44px;background:none;border:0;border-top:1px solid var(--cln);display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:15px;color:var(--cink);text-align:left;cursor:pointer;width:100%}
.jffr:first-child{border-top:0}
.jffv{color:var(--cdim)}
/* over ".c-cm button, .pop .body button {color: inherit}" */
.c-cm .c-k.jfgold,.pop .body .c-k.jfgold{color:#1a1206}
.pop.jfp .body .c-k.c-or{color:#1a1206}
.c-cm button.jfpl.jfpl,.pop .body button.jfpl.jfpl{color:var(--jfi)}
.jf button:focus-visible,.pop.jfp button:focus-visible,.pop.jfp input:focus-visible{outline:2px solid var(--cink);outline-offset:2px}
`;
  return {render, css};
}
