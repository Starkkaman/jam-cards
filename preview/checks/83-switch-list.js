// jam-switch-list (fixture preview/fixtures/83-switch-list.js): rows of name + kicker (state · kind) with core's small switch
// tinted by kind, taps (switch = homeassistant.toggle / automation.toggle, name = more-info), offline = the dashed switch +
// Offline, only_on (only rows that are on; the empty text when none is). Shots: preview/shots/switch-list/.
// Contract: module.exports = async (page, check, helpers) => {}; runs on the dark/1280 preview page, files in name order.
const path = require("path"), fs = require("fs");
module.exports = async (page, check) => {
  const r = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("#view jam-switch-list")];
    return cards.map(c => ({title: (c.shadowRoot.querySelector(".ttl") || {}).textContent || "", empty: (c.shadowRoot.querySelector(".e") || {}).textContent || "",
      rows: [...c.shadowRoot.querySelectorAll(".r")].map(x => {
        const sw = x.querySelector(".jsw"), w = x.querySelector(".w");
        return {id: x.dataset.entity, st: x.dataset.st, name: x.querySelector(".n").firstChild.textContent, word: w.textContent, al: w.classList.contains("al"),
          kind: sw.dataset.kind, checked: sw.getAttribute("aria-checked"), un: !!sw.dataset.un, dis: sw.disabled, role: sw.getAttribute("role"), label: sw.getAttribute("aria-label"),
          h: Math.round(x.getBoundingClientRect().height)};
      })}));
  });
  check(r.length === 4, `switch-list: four cards on the preview (${r.length})`);
  const [a, b, c, d] = r, words = x => x.rows.map(y => y.word).join(" | ");
  check(words(a) === "On · plug | On · climate | On · plug | On · kiosk | Offline", `switch-list: kickers state · kind (${words(a)})`);
  check(a.rows.map(y => y.kind).join(",") === "plug,climate,plug,set,plug" && b.rows.every(y => y.kind === "auto"),
    `switch-list: switch tint by kind, kiosk = setting, automations violet (${a.rows.map(y => y.kind)} / ${b.rows.map(y => y.kind)})`);
  check(a.rows[4].un && a.rows[4].dis && a.rows[4].al && a.rows.slice(0, 4).every(y => y.checked === "true" && !y.un && y.role === "switch" && /power$/.test(y.label)),
    "switch-list: on rows checked, offline row = dashed disabled switch + alert word");
  check(b.title === "Automations" && words(b) === "On · automation | Off · automation | On · automation | Off · automation" && b.rows[0].name === "Time For Bed!",
    `switch-list: automations list, friendly names (${words(b)})`);
  check(!c.rows.length && c.empty === "No plugs or appliances on" && d.rows.length === 1 && d.rows[0].id === "switch.dehumidifier",
    `switch-list: only_on shows only rows that are on, else the empty text (${c.empty} / ${d.rows.map(y => y.id)})`);
  check(a.rows.every(y => y.h >= 64), `switch-list: rows >= 64px (the approved round 6 rows) (${a.rows.map(y => y.h)})`);

  const tap = await page.evaluate(async () => {
    const [a, b] = document.querySelectorAll("#view jam-switch-list"), n0 = window.__calls.length;
    let more = null;
    const onMore = e => { more = e.detail.entityId; };
    a.addEventListener("hass-more-info", onMore);
    const tv = a.shadowRoot.querySelectorAll(".r")[2], au = b.shadowRoot.querySelectorAll(".r")[1];
    tv.querySelector(".jsw").click(); au.querySelector(".jsw").click(); a.shadowRoot.querySelectorAll(".r")[4].querySelector(".jsw").click();
    const flipped = tv.querySelector(".jsw").getAttribute("aria-checked");
    a.shadowRoot.querySelectorAll(".r")[0].querySelector(".n").click();
    a.removeEventListener("hass-more-info", onMore);
    await new Promise(r => setTimeout(r, 30));
    const calls = window.__calls.slice(n0);
    for (const e of [a, b]) { e._sig = null; e.hass = window.__hass; } // back to the real states
    return {calls, more, flipped};
  });
  const cs = JSON.stringify(tap.calls);
  check(tap.calls.length === 2 && tap.calls[0].domain === "homeassistant" && tap.calls[0].service === "toggle" && tap.calls[0].data.entity_id === "switch.sl_hisense_tv_power" &&
    tap.calls[1].domain === "automation" && tap.calls[1].service === "toggle" && tap.calls[1].data.entity_id === "automation.sl_nightly_light_reset" && tap.flipped === "false",
    `switch-list: switch tap toggles (homeassistant / automation), flips at once, offline switch sends nothing (${cs})`);
  check(tap.more === "switch.mood_lighting", `switch-list: name tap = more-info (${tap.more})`);

  const dir = path.join(__dirname, "..", "shots", "switch-list");
  fs.mkdirSync(dir, {recursive: true});
  const cfgs = await page.evaluate(() => [...document.querySelectorAll("#view jam-switch-list")].map(e => e._config));
  const base = page.url().replace(/\?.*$/, "");
  for (const [mode, w] of [["dark", 1280], ["light", 1280], ["light", 412], ["dark", 412]]) {
    const p = await page.context().browser().newPage({viewport: {width: w, height: 900}});
    await p.goto(base + `?mode=${mode}&view=none`);
    await p.waitForFunction(() => window.__ready);
    await p.evaluate(cfgs => {
      const v = document.getElementById("view");
      for (const c of cfgs) { const e = document.createElement(c.type.slice(7)); e.setConfig(c); e.hass = window.__hass; v.append(e); }
    }, cfgs);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({path: path.join(dir, `switch-list-${mode}-${w}.png`), fullPage: true});
    await p.close();
  }
};
