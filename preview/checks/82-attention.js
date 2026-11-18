// jam-attention (fixture preview/fixtures/82-attention.js): tones (0 = calm "All clear", attention = the ochre left edge, alert
// = red, offline = dashed + Offline, unknown = dim, under the threshold = plain), the age tile ("10 h ago" + the size from
// another entity), taps (navigation_path, default more-info, none = no control), seven tiles in one row at 1600px and three
// per row on a phone, never wider than the slot. Shots: preview/shots/attention/.
// Contract: module.exports = async (page, check, helpers) => {}; runs on the dark/1280 preview page, files in name order.
const path = require("path"), fs = require("fs");
module.exports = async (page, check) => {
  const r = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("#view jam-attention")];
    const rd = c => [...c.shadowRoot.querySelectorAll(".t")].map(t => ({tone: t.dataset.tone, tag: t.localName, v: t.querySelector(".v").textContent,
      s: (t.querySelector(".s") || {}).textContent || "", go: !!t.querySelector(".go"), label: t.getAttribute("aria-label"),
      edge: getComputedStyle(t, "::before").backgroundColor, border: getComputedStyle(t).borderLeftStyle}));
    const probe = (c, v) => { const p = document.createElement("i"); p.style.color = v; c.shadowRoot.append(p); const x = getComputedStyle(p).color; p.remove(); return x; };
    return {n: cards.length, a: rd(cards[0]), b: rd(cards[1]), ochre: probe(cards[0], "var(--ochre)"), red: probe(cards[0], "var(--red)")};
  });
  check(r.n === 2, `attention: two cards on the preview (${r.n})`);
  const tones = x => x.map(t => t.tone).join(",");
  check(tones(r.a) === "calm,attention,attention,attention,calm,attention,ok", `attention: tones of the House C row (${tones(r.a)})`);
  check(tones(r.b) === "alert,alert,offline,unknown,ok,calm", `attention: alert / age alert / offline / unknown / under threshold / zero with a fixed tone (${tones(r.b)})`);
  check(r.a[0].v === "All clear" && r.a[4].v === "All clear" && r.b[5].v === "Nothing to fix" && r.b[3].v === "—", `attention: zero reads All clear (zero_text, calm alias), unknown "—" (${r.a[0].v} / ${r.b[5].v} / ${r.b[3].v})`);
  check(r.a[2].v === "195dead entities" && /To clean up: 195 dead entities/.test(r.a[2].label), `attention: count + small unit, labelled (${r.a[2].label})`);
  check(r.a[6].v === "10 h ago" && r.a[6].s === "2.4 GB", `attention: age tile "10 h ago" with the size from sub_entity (${r.a[6].v} / ${r.a[6].s})`);
  const T = "rgba(0, 0, 0, 0)";
  check(r.a[1].edge === r.ochre && r.b[0].edge === r.red && r.b[1].edge === r.red && r.a[0].edge === T && r.b[4].edge === T,
    `attention: ochre edge on attention, red on alert, none on calm / plain (${r.a[1].edge} / ${r.b[0].edge} / ${r.a[0].edge})`);
  check(r.b[2].v === "Offline" && r.b[2].border === "dashed", `attention: offline tile dashed, word Offline (${r.b[2].border})`);
  check(r.a.every(t => t.tag === "button" && t.go) && r.b[4].tag === "div" && !r.b[4].go, "attention: tiles are buttons with ›; tap_action none = a plain tile");

  // taps: navigation_path (history + location-changed; the page URL is put back), default more-info
  const tap = await page.evaluate(async () => {
    const [a, b] = document.querySelectorAll("#view jam-attention"), href = location.href;
    let nav = null, more = null;
    const onNav = () => { nav = location.pathname + location.hash; };
    window.addEventListener("location-changed", onNav);
    const onMore = e => { more = e.detail.entityId; };
    b.addEventListener("hass-more-info", onMore);
    a.shadowRoot.querySelectorAll(".t")[3].click();
    b.shadowRoot.querySelectorAll(".t")[0].click();
    window.removeEventListener("location-changed", onNav); b.removeEventListener("hass-more-info", onMore);
    history.replaceState(null, "", href);
    return {nav, more, back: location.href === href};
  });
  check(tap.nav === "/jam-control-v2/health#updates" && tap.more === "sensor.jam_health_failed_jobs" && tap.back,
    `attention: tap navigates (${tap.nav}), default tap = more-info (${tap.more})`);

  // layout: 1600px = one row of seven, a phone = three per row, inside the slot
  const lay = await page.evaluate(async () => {
    const src = document.querySelector("#view jam-attention"), out = {};
    for (const w of [1600, 1280, 380]) {
      const wrap = document.createElement("div"); wrap.style.cssText = `width:${w}px;position:absolute;left:0;top:0`;
      const e = document.createElement("jam-attention"); e.setConfig(src._config); e.hass = window.__hass;
      wrap.append(e); document.body.append(wrap);
      await new Promise(r => setTimeout(r, 120));
      const ts = [...e.shadowRoot.querySelectorAll(".t")].map(t => t.getBoundingClientRect()), L = wrap.getBoundingClientRect();
      out[w] = {rows: new Set(ts.map(t => Math.round(t.top))).size, perRow: ts.filter(t => Math.round(t.top) === Math.round(ts[0].top)).length,
        right: Math.round(Math.max(...ts.map(t => t.right)) - L.left), over: [...e.shadowRoot.querySelectorAll(".t")].filter(t => t.scrollWidth > t.clientWidth + 1).length};
      wrap.remove();
    }
    return out;
  });
  check(lay[1600].rows === 1 && lay[1600].perRow === 7 && lay[1280].rows === 1, `attention: seven tiles in one row at 1600 and 1280 (${JSON.stringify(lay[1600])})`);
  check(lay[380].perRow === 3 && lay[380].rows === 3 && lay[380].right <= 380 && !lay[380].over && !lay[1600].over, `attention: three per row on a phone, inside its slot (${JSON.stringify(lay[380])})`);

  // shots: day + night at 1600, phone
  const dir = path.join(__dirname, "..", "shots", "attention");
  fs.mkdirSync(dir, {recursive: true});
  const base = page.url().replace(/\?.*$/, "");
  for (const [mode, w] of [["dark", 1600], ["light", 1600], ["light", 412], ["dark", 412]]) {
    const p = await page.context().browser().newPage({viewport: {width: w, height: 900}});
    await p.goto(base + `?mode=${mode}&view=none`);
    await p.waitForFunction(() => window.__ready);
    await p.evaluate(cfgs => {
      const v = document.getElementById("view"); v.style.cssText = "max-width:none;display:block;padding:16px";
      for (const c of cfgs) { const e = document.createElement(c.type.slice(7)); e.setConfig(c); e.hass = window.__hass; e.style.marginBottom = "16px"; v.append(e); }
    }, await page.evaluate(() => [...document.querySelectorAll("#view jam-attention")].map(e => e._config)));
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({path: path.join(dir, `attention-${mode}-${w}.png`), fullPage: true});
    await p.close();
  }
};
