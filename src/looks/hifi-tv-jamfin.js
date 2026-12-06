/* ---------- Hi-Fi drawing of Jamfin inside jam-tv (1.9.0; until 1.8.0 the jam-jamfin card's drawing) ----------
   hifiTvJamfin(P) is called once by src/looks/hifi.js with the pack's parts (P: ce, key, lab, fader, clock) and returns the
   parts R["jam-tv"], tvPop and tvKioskBody use while the card's _jfNow() (src/cards/jam-tv-jamfin.js) says Jamfin plays
   or pauses on the TV, plus the jf-prefixed CSS the pack adds:
   - word(j): the name row's state word, "Playing · Jamfin" / "Paused · Jamfin";
   - what(card, j, open): the face's now playing (the button that opens the pop-up): the poster (image poster, else the player's picture), the chapter name as the
     kicker, the title, "42:21 / 1:56:00 · ends 9:42" and the progress line (both move each second while playing);
   - transport(card, j): previous chapter / play-pause (media_player.media_play_pause on Jamfin's player; the orange key
     while playing) / next chapter; skip(card, j): "Skip intro" / "Skip credits" while the segment sensor has an action;
   - what's playing is a button while Jamfin is active (the face's artwork + kicker / title / time, the kiosk block's head):
     "Arrival: open now playing" opens the TV pop-up (open(); 44px at least, a focus ring);
   - block(card, j, {kio, open, now}): the pop-up's / kiosk sheet's first block: poster, word, title (series line), the time
     and end line, the scrubber (release = jamfin.seek; a tick per chapter, the skippable segment marked), then Chapter /
     Audio / Subtitles with their current values (rows in the pop-up, three keys on a kiosk) that open(k) a picker;
   - picker(card, j, done, kio): the picker list in place (radio rows; chapters with their start times; a choice =
     select.select_option on the sibling, then done()). The pop-up's picker replaces its body; the kiosk's takes the right
     column (two columns of options when there are more than six).
   "Opening Jamfin on the TV…" (status(card)) shows while the card opens Jamfin to retry an action. */
function hifiTvJamfin(P) {
  const {ce, key, lab, fader, clock} = P;
  const span = (cls, t) => ce("span", cls, t);
  const short = o => String(o || "").split(" · ")[0];
  const word = j => `${j.playing ? "Playing" : "Paused"} · Jamfin`;
  const endsAt = (card, j) => (j.dur && j.pos != null ? "ends " + clock(new Date(Date.now() + (j.dur - j.pos) * 1000), card._hass).replace(/ (am|pm)$/, "") : "");
  const timeLine = (card, j) => [j.dur && j.pos != null ? `${jfFmt(j.pos)} / ${jfFmt(j.dur)}` : "", endsAt(card, j)].filter(Boolean).join(" · ");
  const chapterNo = j => (j.chapter && j.chapter.index != null ? `Ch ${j.chapter.index + 1}` : "Chapter");
  const epLine = j => (j.series ? [j.series, j.season != null && j.episode != null ? `S${j.season} E${j.episode}` : ""].filter(Boolean).join(" · ") : "");
  const art = (j, cls) => {
    if (!j.poster) { const s = span("jfart jfart0 " + (cls || "")); s.setAttribute("aria-hidden", "true"); return s; }
    const i = ce("img", "jfart " + (cls || "")); i.alt = ""; i.decoding = "async"; i.src = j.poster;
    i.onerror = () => { i.replaceWith(span("jfart jfart0 " + (cls || ""))); };
    return i;
  };
  function status(card) {
    if (!card._jfBusy) return null;
    const s = ce("div", "jfst"); s.setAttribute("role", "status");
    s.append(lab("Jamfin"), span("jfstt", card._jfBusy));
    return s;
  }
  /* The face's now playing (title, poster, chapter, time line, progress); its time and progress move each second. */
  /* What's playing as a button that opens the TV pop-up (open), or a plain block without one. */
  const nowBtn = (cls, j, open) => {
    if (!open) return ce("div", cls);
    const b = ce("button", cls + " jfnow"); b.type = "button"; b.dataset.key = "jf:open";
    b.setAttribute("aria-label", `${j.title || "Jamfin"}: open now playing`);
    b.addEventListener("click", e => { e.stopPropagation(); open(); });
    return b;
  };
  function what(card, j, open) {
    const box = nowBtn("jfwh", j, open), tx = span("jftx");
    const kick = j.chapter ? j.chapter.name : epLine(j);
    if (kick) tx.append(lab(kick, "jfkk"));
    tx.append(span("mtitle", j.title || "Jamfin"));
    const sub = span("msub num", timeLine(card, j));
    if (sub.textContent) tx.append(sub);
    box.append(art(j), tx);
    const out = [box];
    if (j.dur) {
      const p = ce("div", "prog"), i = ce("i"); p.append(i); p.setAttribute("aria-hidden", "true"); out.push(p);
      const paint = () => { const q = card._jfNow(); if (!q || q.pos == null || !q.dur) return; i.style.width = (100 * q.pos / q.dur).toFixed(2) + "%"; sub.textContent = timeLine(card, q); };
      i.style.width = (100 * (j.pos || 0) / j.dur).toFixed(2) + "%";
      if (j.playing) (card._jfLive || (card._jfLive = [])).push(paint);
    }
    const st = status(card); if (st) out.unshift(st);
    return out;
  }
  /* Previous chapter / play-pause / next chapter. */
  function transport(card, j) {
    const k3 = ce("div", "k3");
    k3.append(key("", "prev", e => card.jfPrevChapter(e.currentTarget), {aria: "Previous chapter", key: "jf:prev"}),
      key(j.playing ? "Pause" : "Play", j.playing ? "pause" : "play", e => card.jfPlayPause(e.currentTarget), {cls: j.playing ? "or" : "", key: "jf:play"}),
      key("", "next", e => card.jfNextChapter(e.currentTarget), {aria: "Next chapter", key: "jf:next"}));
    return k3;
  }
  function skip(card, j) {
    if (!j.segment) return null;
    const w = j.segment.kind && j.segment.kind !== "unknown" ? j.segment.kind.toLowerCase() : "segment";
    return key(`Skip ${w}`, "skip", e => card.jfSkip(e.currentTarget), {cls: "wide jfskip", key: "jf:skip"});
  }
  /* The pop-up / kiosk block (see the header). */
  function block(card, j, o) {
    const kio = !!(o && o.kio), box = ce("div", "cw mc sum jfnp" + (kio ? " jfkb" : ""));
    const st = status(card); if (st) box.append(st);
    const top = nowBtn("jfhd", j, o && o.now), tx = span("jftx");
    tx.append(lab(word(j)), span("mtitle" + (kio ? " xl" : ""), j.title || "Jamfin"));
    const ep = epLine(j);
    if (ep) tx.append(span("msub", ep));
    // the time line: "42:21 / 1:56:00 · ends 9:42" (while the scrubber is dragged: the position under the finger)
    const rt = span("msub num jfrt", timeLine(card, j));
    if (rt.textContent) tx.append(rt);
    top.append(art(j, kio ? "jfartk" : "jfartp"), tx);
    box.append(top);
    if (j.dur) {
      const showAt = v => { rt.textContent = timeLine(card, {dur: j.dur, pos: v}); };
      const sc = fader({card, orient: "h", cls: "thin jfsc", key: "jf:seek", value: Math.round(j.pos || 0), min: 0, max: Math.round(j.dur), lit: true, alwaysLit: true,
        label: "Position", step: 10, page: 60, thumb: 18, text: v => jfFmt(v), capText: () => "",
        onShow: (v, user) => { if (user) showAt(v); }, commit: v => card.jfSeek(v, sc)});
      for (const s of j.chapterStarts) if (s > 0 && s < j.dur) { const t = ce("i", "jftk"); t.style.left = `calc(3px + (100% - 6px) * ${(s / j.dur).toFixed(4)})`; sc.insertBefore(t, sc.lastChild); }
      if (j.segment && j.segment.start != null && j.segment.end != null && j.segment.end > j.segment.start) {
        const sg = ce("i", "jfseg"); sg.style.left = `calc(3px + (100% - 6px) * ${(j.segment.start / j.dur).toFixed(4)})`;
        sg.style.width = `calc((100% - 6px) * ${((Math.min(j.dur, j.segment.end) - j.segment.start) / j.dur).toFixed(4)})`; sc.insertBefore(sg, sc.lastChild);
      }
      box.append(sc);
      if (j.playing) (card._jfPopLive || (card._jfPopLive = [])).push(() => {
        if (sc.dataset.drag || !sc.isConnected) return;
        const q = card._jfNow(); if (!q || q.pos == null || !q.dur) return;
        showAt(q.pos); sc.style.setProperty("--vn", String(Math.min(1, q.pos / q.dur)));
        sc.setAttribute("aria-valuenow", String(Math.round(q.pos))); sc.setAttribute("aria-valuetext", jfFmt(q.pos));
      });
    }
    const rows = ce("div", kio ? "jfp3" : "jfrows");
    const row = (k, t, v) => {
      const b = ce("button", kio ? "jfp3k" : "jfrow"); b.type = "button"; b.dataset.key = "jf:pk:" + k; b.setAttribute("aria-label", `${t}: ${v}`); b.setAttribute("aria-haspopup", "listbox");
      b.append(lab(t), span("jfrv", v));
      if (!kio) { const ch = span("chev", "›"); ch.setAttribute("aria-hidden", "true"); b.append(ch); }
      b.addEventListener("click", e => { e.stopPropagation(); o.open(k); });
      rows.append(b);
    };
    if (j.chapters) row("chap", "Chapter", j.chapter && j.chapter.index != null && !kio ? `${j.chapter.index + 1} / ${j.chapter.count || j.chapters.options.length} · ${j.chapter.name}` : j.chapter ? j.chapter.name : short(j.chapters.cur));
    if (j.audio) row("audio", "Audio", short(j.audio.cur));
    if (j.subs) row("subs", "Subtitles", short(j.subs.cur));
    if (rows.children.length) { rows.style.setProperty("--n", String(rows.children.length)); box.append(rows); }
    return box;
  }
  /* The picker in place (see the header); null when its select went away. */
  function picker(card, j, done, kio) {
    const k = card._jfPick, s = k === "audio" ? j.audio : k === "subs" ? j.subs : k === "chap" ? j.chapters : null;
    if (!s) { card._jfPick = null; return null; }
    const title = {audio: "Audio", subs: "Subtitles", chap: "Chapter"}[k], sib = {audio: "audio", subs: "subtitles", chap: "chapter_select"}[k];
    const box = ce("div", "jfpick" + (kio ? " jfpickk" : ""));
    const hd = ce("div", "jfph"); hd.append(span("jfpht", title), key("Done", null, () => { card._jfPick = null; done(); }, {key: "jf:done"}));
    const list = ce("div", "jfpls" + (kio && s.options.length > 6 ? " jfpls2" : "")); list.setAttribute("role", "listbox"); list.setAttribute("aria-label", title);
    for (const opt of s.options) {
      const on = opt === s.cur, b = ce("button", "jfopt"); b.type = "button"; b.dataset.key = "jf:opt:" + opt;
      b.setAttribute("role", "option"); b.setAttribute("aria-selected", String(on)); b.setAttribute("aria-pressed", String(on));
      const rg = ce("i", "jfrg"); rg.setAttribute("aria-hidden", "true");
      b.append(rg, span("jfon", opt));
      const cl = k === "chap" && j.chapterList.length === s.options.length ? j.chapterList[s.options.indexOf(opt)] : null;
      if (cl) b.append(span("jfmo", jfFmt(cl.start)));
      b.addEventListener("click", e => {
        e.stopPropagation(); card._jfPick = null; done();
        const pop = !kio && card._cmPop && card._cmPop.api.isOpen() ? card._cmPop.api.body : null; // a failure shows where the list was
        card.jfPick(sib, opt, (pop && pop.firstElementChild) || card);
      });
      list.append(b);
    }
    box.append(hd, list);
    return box;
  }

  const css = `
/* Jamfin inside jam-tv (1.9.0) */
.jfwh{display:grid;grid-template-columns:56px minmax(0,1fr);gap:12px;align-items:center}
.jfart{display:block;width:56px;aspect-ratio:2/3;object-fit:cover;border-radius:10px;border:1px solid var(--cln);background:var(--ckey);box-sizing:border-box}
.jfart.jfartp{width:52px}
.jfart.jfartk{width:72px}
.jfnow{appearance:none;cursor:pointer;background:none;border:0;padding:0;margin:0;width:100%;min-height:44px;text-align:left;color:inherit;font:inherit;border-radius:12px}
.jfnow:focus-visible{outline:2px solid var(--cink);outline-offset:3px}
.jftx{display:flex;flex-direction:column;gap:3px;min-width:0}
.jftx > .c-lab{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jftx > .c-msub{margin-top:0}
.jfwh .c-mtitle{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.c-k.jfskip{justify-content:space-between;padding:8px 16px}
.jfst{display:grid;gap:2px;padding:10px 12px;background:var(--ckey);border-radius:12px;border:1px solid var(--cln)}
.jfstt{font-size:15px}
.jfhd{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center}
.jfhd .c-mtitle{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.jftx > .jfrt{font-variant-numeric:tabular-nums}
.c-hf.jfsc .c-cp{width:18px;left:calc((100% - 18px) * var(--vn))}
.c-hf.c-thin.jfsc{height:44px}
.jfsc .jftk{position:absolute;top:3px;bottom:3px;width:2px;margin-left:-1px;background:var(--cgd);opacity:.85;pointer-events:none}
.jfsc .jfseg{position:absolute;bottom:3px;height:5px;background:var(--cink);opacity:.55;pointer-events:none;border-radius:2px}
.jfrows{display:grid;border:1px solid var(--cln);border-radius:12px;overflow:hidden}
.jfrow{appearance:none;cursor:pointer;display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:10px;align-items:center;min-height:44px;padding:0 12px;
  background:var(--ckey);border:0;text-align:left;color:var(--cink);width:100%;font:500 15px/1.2 var(--body)}
.jfrow + .jfrow{border-top:1px solid var(--cln)}
.jfrv{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.jfrow .c-chev{font:400 20px/1 var(--body);color:var(--cdim)}
.jfp3{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:8px}
.jfp3k{appearance:none;cursor:pointer;min-height:52px;border:1px solid var(--cln);border-radius:12px;background:var(--ckey);color:var(--cink);display:flex;flex-direction:column;
  align-items:flex-start;justify-content:center;gap:2px;padding:6px 10px;text-align:left;min-width:0;font:500 15px/1.2 var(--body)}
.jfp3k .jfrv{max-width:100%}
.jfpick{display:grid;gap:8px;min-height:0}
.jfph{display:flex;justify-content:space-between;align-items:center;gap:10px}
.jfpht{font:500 19px var(--body)}
.jfpls{display:flex;flex-direction:column}
.jfopt{appearance:none;min-height:48px;background:none;border:0;border-bottom:1px solid var(--cln);display:flex;align-items:center;gap:12px;text-align:left;font:400 16px/1.2 var(--body);
  padding:0 2px;color:var(--cink);cursor:pointer;width:100%;min-width:0}
.jfrg{width:18px;height:18px;border-radius:50%;border:2px solid var(--cdim);flex:none;box-sizing:border-box}
.jfopt[aria-pressed=true] .jfrg{border-color:var(--cink);background:var(--cink);box-shadow:inset 0 0 0 3px var(--cpl)}
.jfon{flex:1;min-width:0;overflow-wrap:anywhere}
.jfmo{font:500 13px var(--cmono);font-variant-numeric:tabular-nums;color:var(--cdim)}
/* kiosk (size: kiosk): nothing under 15px; the picker takes the right column (two columns past six options) */
.c-kio .jfst .jfstt,.c-kio .jfrow{font-size:17px}
.c-kio .jfp3k{font-size:17px;min-height:60px}
.c-kio .jfmo{font-size:15px}
.c-kio .jfpht{font-size:22px}
.c-kio .jfopt{font-size:18px;min-height:52px}
.c-kio .jfwh{grid-template-columns:72px minmax(0,1fr)}.c-kio .jfwh .jfart{width:72px}
.jfpls.jfpls2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:18px}
.jfpickk{align-content:start;overflow:auto}
/* the phone pop-up while Jamfin plays may use the screen's height (Jamfin's block, keys, volume, Remote / power above the fold) */
@media (max-width:600px){.pop.c-cmp.jfpop:not(.c-kio) .sheet > .face{max-height:calc(100vh - 24px - env(safe-area-inset-top,0px));max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px))}}
.pop.jfpop .jfnp{gap:10px}
@media (max-height:640px){.c-kio .jfart.jfartk{width:56px}.c-kio .jfnp .c-mtitle.c-xl{font-size:24px;-webkit-line-clamp:1}.c-kio .jfopt{min-height:46px}.c-kio .jfnp{gap:10px}}
`;
  return {word, what, transport, skip, block, picker, status, css};
}
