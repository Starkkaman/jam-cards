/* ---------- jam-jamfin: retired (Jam Cards 1.9.0) ----------
   1.8.0's Jamfin card (now playing, browse, movie night). Since 1.9.0 Jamfin's now playing and its keys live in jam-tv (its
   `jamfin_entity`, found by itself: src/cards/jam-tv-jamfin.js), and browse / movie night live in the Jamfin add-on. The tag
   stays defined so a dashboard that still holds `type: custom:jam-jamfin` shows one quiet line instead of Home Assistant's
   red "Custom element doesn't exist" card; it is not offered in the card picker (no customCards entry) and accepts any old
   config (entity, tv_entity, launch_select, themes, ...). */
class JamJamfin extends JamBase {
  css() {
    return `.jl{display:flex;gap:10px;align-items:baseline;padding:12px 14px;border:1px dashed var(--line);border-radius:12px;color:var(--dim);
  font:400 15px/1.35 var(--body)}
.jl b{font:500 12px/1.2 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;flex:none}`;
  }
  render(b) {
    const box = el("div", "jl");
    box.append(el("b", "", "Jamfin"), el("span", "", "Jamfin now lives in the TV card. Remove this card."));
    b.append(box);
  }
  getCardSize() { return 1; }
  getGridOptions() { return {columns: 12, rows: "auto", min_columns: 3}; }
}
if (!customElements.get("jam-jamfin")) customElements.define("jam-jamfin", JamJamfin);
