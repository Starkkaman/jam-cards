/* ---------- jam-choice: select / input_select as option chips ----------
   {type: custom:jam-choice, entity, name?, options?: [subset/order], columns?, accent? (selected option fill; DESIGN "Colour system")}
   Options are chips (bottom-right 6px cut): slab2 off, accent fill + ink text when selected.
   columns (2026-11-17) is the most per row: a narrow card (a phone) drops to as many 92px chips as fit, never wider than its
   slot. A state that is unknown or not one of the options lights no option and keeps a quiet edge (the options stay
   usable); only an unavailable or missing entity is red (and its options disabled). */
class JamChoice extends JamBase {
  validate(c) {
    if (!c.entity || !/^(input_)?select\./.test(c.entity)) throw new Error("jam-choice: entity must be a select or input_select");
  }
  watched() { return [this._config.entity]; }
  css() { return `
    .wrap{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-content:start;min-width:0;max-width:100%}
    .wrap > .label{min-width:0;overflow-wrap:anywhere}
    .opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(var(--min,92px),100%),1fr));gap:8px;min-width:0}
    .opts.cols{grid-template-columns:repeat(auto-fill,minmax(min(100%,max(var(--min,92px),(100% - (var(--cols) - 1) * 8px) / var(--cols) - .5px)),1fr))}
    .opt{text-align:left}
    .opt > .face{--p-t:12px;--p-b:12px;--p-l:10px;--p-r:10px;min-height:46px;display:flex;align-items:center;
      font-size:.76rem;letter-spacing:calc(.08em * var(--key-track));overflow-wrap:break-word;min-width:0}
    .opt.busy > .face{border-color:var(--acc)}`; }
  render(b) {
    const c = this._config, h = this._hass, s = stateObj(h, c.entity);
    const off = !s || s.state === "unavailable", all = (s && s.attributes.options) || [];
    const list = c.options ? c.options.filter(o => all.includes(o)) : all;
    const known = !!s && list.includes(s.state); // unknown / not an option: nothing lit, a quiet edge
    const {root, face: wrap} = this.paper(c.entity, {face: `wrap stripe${off ? " s-alert" : known ? " s-on" : ""}`});
    wrap.append(el("div", "label", c.name || friendly(h, c.entity)));
    const box = el("div", "opts");
    const cols = Math.round(Number(c.columns));
    if (cols >= 1) { box.classList.add("cols"); box.style.setProperty("--cols", String(cols)); }
    const dom = c.entity.split(".")[0];
    for (const o of list) {
      const on = !!s && s.state === o;
      const btn = cutKey(o, `jam-choice|${c.entity}|${o}`, "opt" + (on ? " on" : ""), "chip");
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.disabled = off;
      btn.onclick = () => { btn.classList.add("busy"); jamCall(btn, h, dom, "select_option", {entity_id: c.entity, option: o}, "choose").then(ok => { if (!ok) btn.classList.remove("busy"); }); };
      box.append(btn);
    }
    if (!list.length) box.append(el("div", "c-dim", s ? "No options" : "Entity not found"));
    wrap.append(box);
    b.append(root);
  }
  getCardSize() { return 3; }
}
register("jam-choice", JamChoice, "Jam Choice", "Select / input_select options as chunky chips.");
