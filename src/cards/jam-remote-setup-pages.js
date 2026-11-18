/* ---------- jam-remote-setup, section pages: the remote's pages as columns of their sections ----------
   Each page a column (one on a phone, two from 640px, all pages + the add column from 1100px); each section a row: drag
   handle (pointer drag across pages; arrow keys: up / down in the page, left / right to the next page), what it is in
   short words (kind · when shown · buttons / items), its title and entity, remove ×. + Add section (an entity section:
   choice, light paddle, switch, slider, now playing) and + Add page (an empty page). Edits are a draft until Save pages. */
const RS_SECW = {now_playing: "Now playing", segmented: "Choice", tiles: "Tiles", keys: "Keys", slider: "Slider", rocker: "Light paddle", switch: "Switch"};
const RS_ADDK = [["segmented", "Choice", /^(input_)?select\./], ["rocker", "Light paddle", /^light\./], ["switch", "Switch", /^(switch|light|fan|input_boolean)\./],
  ["slider", "Slider", /^(input_)?number\./], ["now_playing", "Now playing", /^media_player\./]];
const RS_UID = new WeakMap();
let rsUidN = 0;
const rsUid = o => { if (!RS_UID.has(o)) RS_UID.set(o, ++rsUidN); return RS_UID.get(o); };

const RS_PAGES_CSS = `
.r-pgs{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;align-items:start}
@container (min-width:640px){.r-pgs{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container (min-width:1100px){.r-pgs{grid-template-columns:repeat(var(--pc,4),minmax(0,1fr))}}
.r-pc{display:grid;gap:8px;align-content:start}
.r-ph{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:4px;min-width:0}
.r-ph h3{margin:2px 0 0;font:400 22px/1.15 var(--body);overflow-wrap:anywhere}
.r-sec{position:relative;display:grid;grid-template-columns:32px minmax(0,1fr) 40px;align-items:center;gap:4px;padding:8px 6px 8px 2px;border-radius:12px;
  border:1px solid var(--rln);background:var(--rkey);min-width:0}
.r-sec > div{min-width:0;display:grid;gap:2px}
.r-st{font:400 15px/1.25 var(--body);overflow-wrap:anywhere}
.r-sec.r-drag{opacity:.5}
.r-before::before{content:"";position:absolute;left:4px;right:4px;top:-6px;height:3px;border-radius:2px;background:var(--rink)}
.r-hd{position:relative;width:32px;height:40px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--rdim);cursor:grab;touch-action:none;
  font:700 16px/1 var(--body);letter-spacing:-3px}
.r-hd:active{cursor:grabbing}
.r-add{position:relative;width:100%;min-height:44px;padding:8px 12px;border:1px dashed var(--rdim);border-radius:12px;background:transparent;cursor:pointer;
  font:500 15px/1.2 var(--body)}
.r-addp{min-height:120px;border-radius:16px}
.r-form{display:grid;gap:8px;padding:10px;border-radius:12px;border:1px solid var(--rink)}
.r-form .r-row{flex-wrap:wrap}
`;
function rsSecWords(s) {
  const w = [RS_SECW[s.type] || rsCap(String(s.type || "?").replace(/_/g, " "))], v = s.visible_if;
  if (v && Array.isArray(v.state_not)) w.push(v.state_not.some(x => x === "idle" || x === "off") ? "while playing" : "unless " + v.state_not.join(" / "));
  else if (v && Array.isArray(v.state_in)) w.push(v.state_in.some(x => x === "idle" || x === "off") ? "while idle" : "while " + v.state_in.join(" / "));
  if (Array.isArray(s.buttons)) w.push(s.buttons.length + (s.buttons.length === 1 ? " button" : " buttons"));
  if (Array.isArray(s.items)) w.push(s.items.length + (s.items.length === 1 ? " item" : " items"));
  return w.join(" · ");
}
function rsSlug(title, pages) {
  const b = String(title).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "page";
  let id = b, n = 2;
  while (pages.some(p => p.id === id)) id = b + "_" + n++;
  return id;
}

function rsPages(card, b) {
  const rs = card._rs, ok = card._canEdit(), hass = card._hass, saved = ok ? (rs.data.config.pages || []) : [];
  card._dirty = () => !!card._draft && !rsSame(card._draft, (card._canEdit() && card._rs.data.config.pages) || []);
  const pages = card._draft || saved, draft = () => card._draft || (card._draft = rsClone(saved));
  const wrap = el("div", "r-wrap"), ban = rsBanner(card);
  b.append(wrap);
  if (ban) wrap.append(ban);
  if (!ok) { if (rs && rs.st === "old") wrap.append(el("p", "r-note", "The remote's pages show here once the integration shares its setup.")); return; }
  const grid = el("div", "r-pgs");
  grid.style.setProperty("--pc", String(Math.min(pages.length + 1, 6)));
  wrap.append(grid);
  const redraw = f => { card._focusNext = f || null; card._redraw(); };
  const move = (pi, si, tp, ts) => {
    if (tp === pi && (ts === si || ts === si + 1)) return;
    const d = draft(), s = d[pi].sections.splice(si, 1)[0];
    if (tp === pi && ts > si) ts--;
    (d[tp].sections = d[tp].sections || []).splice(ts, 0, s);
    redraw("h-" + rsUid(s));
  };
  const dropAt = (x, y) => {
    const cols = [...grid.querySelectorAll(".r-pc[data-pi]")];
    let col = cols.find(c => { const r = c.getBoundingClientRect(); return x >= r.left && x <= r.right; });
    if (!col) col = cols.reduce((m, c) => { const r = c.getBoundingClientRect(), d = Math.min(Math.abs(x - r.left), Math.abs(x - r.right)); return !m || d < m.d ? {c, d} : m; }, null).c;
    if (cols.length && getComputedStyle(grid).gridTemplateColumns.split(" ").length === 1) // one column: the page under the pointer
      col = cols.find(c => { const r = c.getBoundingClientRect(); return y >= r.top && y <= r.bottom; }) || col;
    const rows = [...col.querySelectorAll(".r-sec")];
    let si = rows.findIndex(r => { const q = r.getBoundingClientRect(); return y < q.top + q.height / 2; });
    if (si < 0) si = rows.length;
    return {pi: Number(col.dataset.pi), si, mark: rows[si] || col.querySelector(".r-add")};
  };
  pages.forEach((p, pi) => {
    const col = el("div", "r-cw r-pc"), ph = el("div", "r-ph"), pt = el("div"), secs = p.sections || [];
    col.dataset.pi = String(pi);
    pt.append(el("h3", null, p.title || rsCap(p.id)), el("div", "r-mono", `${p.id} · ${secs.length} ${secs.length === 1 ? "section" : "sections"}`));
    ph.append(pt);
    if (!secs.length && pages.length > 1) {
      const x = el("button", "r-x", "×");
      x.setAttribute("aria-label", `Remove page ${p.title || p.id}`); x.dataset.f = "px-" + p.id;
      x.onclick = () => { draft().splice(pi, 1); redraw(); };
      ph.append(x);
    }
    col.append(ph);
    secs.forEach((s, si) => {
      const row = el("div", "r-sec"), hd = el("button", "r-hd", "⋮⋮"), tx = el("div"), x = el("button", "r-x", "×");
      const fn = s.entity ? friendly(hass, s.entity, null) : "", title = s.title || (fn && fn !== s.entity ? fn : s.entity ? rsTail(s.entity) : RS_SECW[s.type] || s.type || "Section");
      hd.dataset.f = "h-" + rsUid(s);
      hd.setAttribute("aria-label", `Move ${title} (arrow keys)`);
      hd.onkeydown = e => {
        const k = e.key;
        if (k === "ArrowUp" && si > 0) move(pi, si, pi, si - 1);
        else if (k === "ArrowDown" && si < secs.length - 1) move(pi, si, pi, si + 2);
        else if (k === "ArrowLeft" && pi > 0) move(pi, si, pi - 1, (pages[pi - 1].sections || []).length);
        else if (k === "ArrowRight" && pi < pages.length - 1) move(pi, si, pi + 1, (pages[pi + 1].sections || []).length);
        else return;
        e.preventDefault();
      };
      hd.onpointerdown = e => {
        if (e.button !== 0) return;
        e.preventDefault();
        try { hd.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
        let tgt = null, mk = null;
        row.classList.add("r-drag");
        const mark = n => { if (mk) mk.classList.remove("r-before"); mk = n; if (n) n.classList.add("r-before"); };
        hd.onpointermove = ev => { tgt = dropAt(ev.clientX, ev.clientY); mark(tgt.mark); };
        hd.onpointerup = hd.onpointercancel = ev => {
          hd.onpointermove = hd.onpointerup = hd.onpointercancel = null;
          row.classList.remove("r-drag"); mark(null);
          if (ev.type === "pointerup" && tgt) move(pi, si, tgt.pi, tgt.si);
        };
      };
      tx.append(el("span", "r-lab", rsSecWords(s)), el("span", "r-st", title));
      if (s.entity && title !== rsTail(s.entity)) tx.append(el("span", "r-mono", s.entity));
      x.setAttribute("aria-label", `Remove ${title}`); x.dataset.f = "sx-" + rsUid(s);
      x.onclick = () => { draft()[pi].sections.splice(si, 1); redraw("as-" + pi); };
      row.append(hd, tx, x);
      col.append(row);
    });
    if (card._add && card._add.pi === pi) col.append(rsAddForm(card, p, pi, draft, redraw));
    else {
      const add = el("button", "r-add", "+ Add section");
      add.dataset.f = "as-" + pi;
      add.onclick = () => { card._add = {pi, kind: "segmented", entity: "", title: ""}; redraw("af-kind"); };
      col.append(add);
    }
    grid.append(col);
  });
  if (card._add && card._add.pi === "page") {
    const f = el("div", "r-cw r-pc"), form = el("div", "r-form"), ti = el("input", "r-fld"), lab = el("label", "r-f"), row = el("div", "r-row");
    ti.type = "text"; ti.value = card._add.title || ""; ti.placeholder = "Lights"; ti.dataset.f = "ap-title";
    ti.oninput = () => { card._add.title = ti.value; };
    lab.append(el("span", "r-lab", "New page title"), ti);
    const go = el("button", "r-k r-pri", "Add page"), no = el("button", "r-k", "Cancel");
    go.dataset.f = "ap-go";
    go.onclick = () => {
      const t = String(card._add.title || "").trim();
      if (!t) { ti.focus(); return; }
      const d = draft();
      d.push({id: rsSlug(t, d), title: t, sections: []});
      card._add = null; redraw("as-" + (d.length - 1));
    };
    no.onclick = () => { card._add = null; redraw("ap"); };
    ti.onkeydown = e => { if (e.key === "Enter") go.click(); else if (e.key === "Escape") no.click(); };
    row.append(go, no); form.append(lab, row); f.append(form); grid.append(f);
  } else {
    const ap = el("button", "r-add r-addp", "+ Add page");
    ap.dataset.f = "ap";
    ap.onclick = () => { card._add = {pi: "page", title: ""}; redraw("ap-title"); };
    grid.append(ap);
  }
  rsSaveBar(card, wrap, "pages", () => { const c = rsClone(card._rs.data.config); c.pages = card._draft; return c; });
}
/* + Add section, inline in its page column. */
function rsAddForm(card, p, pi, draft, redraw) {
  const a = card._add, hass = card._hass, form = el("div", "r-form"), states = Object.keys((hass && hass.states) || {}).sort();
  const kind = el("select", "r-fld"), kl = el("label", "r-f");
  kind.dataset.f = "af-kind";
  for (const [k, w] of RS_ADDK) kind.append(new Option(w, k));
  kind.value = a.kind;
  kind.onchange = () => { a.kind = kind.value; redraw("af-kind"); };
  kl.append(el("span", "r-lab", "Kind"), kind);
  const re = (RS_ADDK.find(([k]) => k === a.kind) || RS_ADDK[0])[2], dl = el("datalist"), en = el("input", "r-fld"), noteE = el("p", "r-note");
  dl.id = "r-dl-add";
  for (const e of states.filter(e => re.test(e)).slice(0, 300)) { const o = el("option"); o.value = e; dl.append(o); }
  en.type = "text"; en.value = a.entity; en.placeholder = "Entity id"; en.dataset.f = "af-entity"; en.setAttribute("list", "r-dl-add"); en.autocomplete = "off"; en.spellcheck = false;
  en.oninput = () => { a.entity = en.value.trim(); };
  const el2 = el("label", "r-f"); el2.append(el("span", "r-lab", "Entity"), en, noteE);
  const ti = el("input", "r-fld"), tl = el("label", "r-f");
  ti.type = "text"; ti.value = a.title; ti.placeholder = "Its name (optional)"; ti.dataset.f = "af-title";
  ti.oninput = () => { a.title = ti.value; };
  tl.append(el("span", "r-lab", "Title"), ti);
  const row = el("div", "r-row"), go = el("button", "r-k r-pri", "Add"), no = el("button", "r-k", "Cancel");
  go.dataset.f = "af-go";
  go.onclick = () => {
    if (!re.test(a.entity || "")) { noteE.className = "r-note r-bad"; noteE.textContent = "Pick an entity this kind of section can show."; en.focus(); return; }
    const s = {type: a.kind, entity: a.entity};
    if (String(a.title || "").trim()) s.title = String(a.title).trim();
    if (a.kind === "slider") s.action = {action: a.entity.split(".")[0] + ".set_value", target: {entity_id: [a.entity]}, type: "ha"};
    const d = draft();
    (d[pi].sections = d[pi].sections || []).push(s);
    card._add = null; redraw("as-" + pi);
  };
  no.onclick = () => { card._add = null; redraw("as-" + pi); };
  form.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); no.click(); } });
  row.append(go, no);
  form.append(kl, el2, tl, row, dl);
  return form;
}
/* The draft's bar: Unsaved changes · Discard · Save, and the last save's messages. build() = the config to save. */
function rsSaveBar(card, wrap, what, build) {
  const bar = el("div", "r-cw"), row = el("div", "r-bar"), lab = el("span", "r-lab"), dis = el("button", "r-k", "Discard"), sv = el("button", "r-k r-pri", card._busy ? "Saving…" : "Save " + what);
  row.style.cssText = "margin:0;padding:0;border:0";
  dis.dataset.f = "bar-discard"; sv.dataset.f = "bar-save";
  dis.onclick = () => { card._draft = null; card._add = null; card._msgs = null; card._focusNext = null; card._redraw(); };
  sv.onclick = async () => {
    if (card._busy || !card._dirty()) return;
    card._busy = true; sv.textContent = "Saving…"; sv.disabled = dis.disabled = true;
    const r = await rsSaveFrom(card, build());
    card._busy = false;
    if (r.ok) { card._draft = null; card._add = null; }
    card._msgs = r.msgs; card._focusNext = r.ok ? null : "bar-save"; card._redraw();
  };
  row.append(lab, dis, sv);
  bar.append(row);
  const m = rsMsgList(card._msgs);
  if (m) bar.append(m);
  const sync = () => {
    const d = card._dirty();
    lab.textContent = d ? "Unsaved changes" : "Saved";
    row.hidden = !d && !card._busy;
    bar.hidden = row.hidden && !m;
  };
  sync();
  wrap.append(bar);
  return sync;
}
