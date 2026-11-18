// jam-playing (fixture 64-playing): "2 playing", one card per player that plays / is on (the TV with its app kicker, title,
// Stop and POWER switch; the living room speakers with title · artist and Stop), the idle kitchen speakers dimmed with
// Resume, the off and unavailable players left out; Stop = media_player.media_stop, Resume = media_play, the power switch
// = switch.turn_off; a TV with only its power switch on shows "On" + the app; nothing to show = "Nothing playing"; nothing
// past the card at 300px. Shots: preview/shots/playing-{night,day,phone}.png.
const path = require("path");
module.exports = async (page, check) => {
  const SHOTS = path.join(__dirname, "..", "shots");
  const m = await page.evaluate(async () => {
    const e = document.querySelector("#view jam-playing"), r = e && e.shadowRoot;
    if (!r) return {missing: true};
    const cards = [...r.querySelectorAll(".pc")].map(c => ({id: c.dataset.entity, idle: c.classList.contains("idle"), name: c.querySelector(".nm").textContent,
      kick: c.querySelector(".tp .label").textContent, what: c.querySelector(".w") ? c.querySelector(".w").textContent : "",
      keys: [...c.querySelectorAll(".sb")].map(b => b.textContent), sw: !!c.querySelector(".jsw"), nmColor: getComputedStyle(c.querySelector(".nm")).color}));
    const calls = [];
    for (const sel of ['.pc[data-entity="media_player.pl_tv"] .sb', '.pc[data-entity="media_player.pl_kitchen_speakers"] .sb', '.pc[data-entity="media_player.pl_tv"] .jsw']) {
      const n0 = window.__calls.length; r.querySelector(sel).click(); await new Promise(res => setTimeout(res, 20));
      const c = window.__calls.slice(n0)[0]; calls.push(c ? `${c.domain}.${c.service} ${c.data.entity_id}` : "none");
    }
    return {head: r.querySelector(".sum") && r.querySelector(".sum").textContent, cards, calls, dim: getComputedStyle(e).getPropertyValue("--jam-dim").trim()};
  });
  if (m.missing) { check(false, "playing: the fixture card is on the page"); return; }
  check(m.head === "2playing", `playing: header "2 playing" (${m.head})`);
  const ids = m.cards.map(c => c.id);
  check(ids.join() === "media_player.pl_tv,media_player.pl_living_speakers,media_player.pl_kitchen_speakers", `playing: TV, living, kitchen shown; off + unavailable left out (${ids.join(", ")})`);
  const [tv, lv, kt] = m.cards;
  check(tv && tv.kick === "Playing · Jamfin" && tv.what === "Kubo and the Two Strings" && tv.keys.join() === "Stop" && tv.sw, `playing: TV = "${tv && tv.kick}", "${tv && tv.what}", Stop + power switch`);
  check(lv && lv.kick === "Playing" && lv.what === "Stealth · Beowülf" && lv.keys.join() === "Stop" && !lv.sw, `playing: speakers = "${lv && lv.kick}", "${lv && lv.what}", Stop`);
  check(kt && kt.idle && kt.kick === "Idle" && kt.what === "Skates · SwuM" && kt.keys.join() === "Resume" && kt.nmColor !== tv.nmColor, `playing: idle speakers dimmed with Resume ("${kt && kt.what}")`);
  check(m.calls.join("|") === "media_player.media_stop media_player.pl_tv|media_player.media_play media_player.pl_kitchen_speakers|switch.turn_off switch.pl_tv_power",
    `playing: Stop / Resume / power call HA (${m.calls.join(" | ")})`);

  // only the TV's power on (player off) -> "On" + the app; nothing at all -> "Nothing playing"; 300px fit
  const x = await page.evaluate(async () => {
    const H = window.__hass, S = H.states, mk = (cfg, w) => { const box = document.createElement("div"); box.style.cssText = `width:${w}px;position:absolute;left:0;top:0`;
      const e = document.createElement("jam-playing"); e.setConfig(cfg); e.hass = H; box.append(e); document.body.append(box); return [box, e]; };
    const cfg = document.querySelector("#view jam-playing")._config;
    const keep = {...S};
    S["media_player.pl_tv"] = {...S["media_player.pl_tv"], state: "off", attributes: {friendly_name: "Jamfin", device_class: "tv"}};
    const [b1, e1] = mk(cfg, 300); await new Promise(r => setTimeout(r, 40));
    const tv = e1.shadowRoot.querySelector('.pc[data-entity="media_player.pl_tv"]');
    const card = e1.getBoundingClientRect();
    const over = [...e1.shadowRoot.querySelectorAll(".jp *")].filter(n => n.getClientRects().length).filter(n => n.getBoundingClientRect().right > card.right + .5).map(n => n.className || n.localName);
    const onCard = tv && {kick: tv.querySelector(".tp .label").textContent, what: tv.querySelector(".w") && tv.querySelector(".w").textContent, stop: !!tv.querySelector(".sb"), sw: !!tv.querySelector(".jsw")};
    b1.remove();
    for (const id of ["media_player.pl_tv", "media_player.pl_living_speakers", "media_player.pl_kitchen_speakers"]) S[id] = {...S[id], state: "off", attributes: {friendly_name: id}};
    S["switch.pl_tv_power"] = {...S["switch.pl_tv_power"], state: "off"};
    const [b2, e2] = mk(cfg, 300); await new Promise(r => setTimeout(r, 40));
    const empty = e2.shadowRoot.querySelector(".jp").textContent;
    b2.remove();
    Object.assign(S, keep);
    return {onCard, empty, over};
  });
  check(!!x.onCard && x.onCard.kick === "On" && x.onCard.what === "Jamfin" && !x.onCard.stop && x.onCard.sw, `playing: TV with only its power on = "On", the app, the switch (${JSON.stringify(x.onCard)})`);
  check(x.empty === "Nothing playing", `playing: nothing to show = "Nothing playing" (${x.empty})`);
  check(x.over.length === 0, `playing 300px: nothing past the card (${x.over.join(", ") || "ok"})`);

  const url = page.url().replace(/\?.*$/, ""), browser = page.context().browser();
  for (const [tag, q, vp] of [["night", "?mode=dark", {width: 1280, height: 900}], ["day", "?mode=light", {width: 1280, height: 900}], ["phone", "?mode=light", {width: 390, height: 844}]]) {
    const p = await browser.newPage({viewport: vp});
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(url + q); await p.waitForFunction(() => window.__ready);
    const card = p.locator("#view jam-playing");
    await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    await card.screenshot({path: path.join(SHOTS, `playing-${tag}.png`)});
    check(errs.length === 0, `playing ${tag}: no page errors (${errs.slice(0, 2).join(" | ")})`);
    await p.close();
  }
};
