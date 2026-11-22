// jam-kiosk full-bleed (1.3.1; Isaac 2026-11-22, the living-room iPad at 08:37: HA's light view ground showed around the
// dark kiosk, 32px at the sides and top, 24px below). Fresh pages of preview/index.html?view=none&kiosk with an HA
// 2026.10-like page around a sections view (the shadow DOM and CSS read from the live frontend 2026-11-22): home-assistant >
// home-assistant-main > ha-drawer > partial-panel-resolver > ha-panel-lovelace > hui-root (.header + hui-view-container:
// hui-view-background + hui-view > hui-sections-view (.wrapper padding 0 32px, .container padding 24px 0, max_columns 2) >
// hui-section > hui-grid-section (row gap 8px) > hui-card > jam-screensaver, hui-card > jam-kiosk), <html> on
// var(--primary-background-color, #fafafa) as HA's index.html. Grounds: Hi-Fi Day and Hi-Fi Night (single-mode, inline on
// <html>) and HA's default light theme (no Hi-Fi theme: the card draws its built-in Night palette, the iPad's case).
// Viewports 1024x768 (iPad) and 961x601 (Echo Show 8). Per case:
//   - the card's rect is the viewport (0,0 to innerWidth,innerHeight within 1px), no page scroll;
//   - every edge pixel of the shot (corners, side middles, under the dock) is the card's ground, and so is <html>'s;
//   - the content keeps the mockup's insets from the screen edge (44 / 40px, Echo 34 / 28-30px) with env(safe-area-inset-*)
//     in them, and fits (no overflow of the kiosk face); HA's header and sidebar are hidden.
// Then on a 1024 Day page: a fixed containing block ancestor (WebKit <= 18 makes query containers one) is undone; edit mode
// (card.preview) puts the card back in the grid and <html> back, and leaving it bleeds again; the 2 s corner escape ends it;
// a disconnect restores every inline style. Without ?kiosk (desktop / phone dashboards) the card stays in the view's grid and
// touches nothing; kiosk: true / false override the URL.
// Shots (owned): preview/shots/kiosk-bleed-{day,night,ha}-{1024,961}.png (fixed clock).
// Contract: module.exports = async (page, check) => {}.
const path = require("path");

/* In-page: HA's page around a sections view; returns the jam-kiosk element (also window.__bk). */
function buildHa([cfg, opts]) {
  const css = document.createElement("style");
  // HA's index.html + default theme ground; the preview page's own view, body ground and lovelace layer are dropped.
  css.textContent = "html{--primary-background-color:#fafafa;background-color:var(--primary-background-color,#fafafa);height:100vh;" +
    "--safe-area-inset-top:env(safe-area-inset-top,0px);--safe-area-inset-right:env(safe-area-inset-right,0px);" +
    "--safe-area-inset-bottom:env(safe-area-inset-bottom,0px);--safe-area-inset-left:env(safe-area-inset-left,0px)}" +
    "body{background:none;position:static;z-index:auto;min-height:0;height:100%;margin:0}body::before{content:none}#view{display:none}";
  document.head.append(css);
  const shadow = (tag, style, html) => { const e = document.createElement(tag), sr = e.attachShadow({mode: "open"}); sr.innerHTML = `<style>${style}</style>${html || ""}`; return e; };
  const ha = shadow("home-assistant", ":host{display:block}");
  const main = shadow("home-assistant-main", ":host{display:block;--ha-sidebar-width:256px;--ha-top-app-bar-width:calc(100% - var(--ha-sidebar-width))}ha-sidebar{display:block;width:var(--ha-sidebar-width)}");
  const drawer = shadow("ha-drawer", ".sidebar-shell{width:var(--ha-sidebar-width);position:fixed;top:0;left:0;height:100%;background:#03a9f4}" +
    ".app-content{min-width:0;box-sizing:border-box;width:100%;height:100%;padding-inline-start:var(--ha-sidebar-width)}",
    '<div class="sidebar-shell"><slot></slot></div><div class="app-content"><slot name="appContent"></slot></div>');
  const sidebar = document.createElement("ha-sidebar"), ppr = document.createElement("partial-panel-resolver");
  ppr.slot = "appContent";
  const panel = shadow("ha-panel-lovelace", ":host{display:block}");
  const root = shadow("hui-root", ":host{display:block;--header-height:56px}" +
    ".header{position:fixed;top:0;height:var(--header-height);width:var(--ha-top-app-bar-width,100%);z-index:4;background:#03a9f4}" +
    "hui-view-container{box-sizing:border-box;--view-container-inset-left:0px;--view-container-inset-right:var(--safe-area-inset-right);" +
    "--view-container-inset-bottom:var(--safe-area-inset-bottom);min-height:100vh;padding-top:calc(var(--header-height) + var(--safe-area-inset-top) + var(--view-container-padding-top,0px));" +
    "padding-right:var(--view-container-inset-right);padding-bottom:calc(var(--view-container-inset-bottom) + var(--view-container-padding-bottom,0px));display:flex;position:relative}" +
    "hui-view-container>*{flex-direction:column;flex:100%;max-width:100%;display:flex}",
    '<div><div class="header"><div class="toolbar">Header</div></div><hui-view-container id="view"></hui-view-container></div>');
  const bg = shadow("hui-view-background", ":host([fixed-background]){z-index:-1;display:block;position:fixed}:host(:not([fixed-background])){z-index:-1;position:absolute}" +
    ":host{background:var(--view-background,var(--lovelace-background,var(--ha-panel-background,var(--primary-background-color))));width:100%;height:100%;inset:0}");
  const view = document.createElement("hui-view");
  // HA's column count: as many 320px columns (+ gap) as fit, max_columns 2 (the kiosk view; a phone gets one).
  const gap = innerWidth <= 600 ? 8 : 32, cols = Math.max(1, Math.min(2, Math.floor((innerWidth - 2 * gap + gap) / (320 + gap))));
  const sv = shadow("hui-sections-view", ":host{--row-height:var(--ha-view-sections-row-height,56px);--row-gap:var(--ha-view-sections-row-gap,24px);" +
    "--column-gap:var(--ha-view-sections-column-gap,32px);--column-max-width:var(--ha-view-sections-column-max-width,500px);--column-min-width:var(--ha-view-sections-column-min-width,320px);" +
    "--narrow-column-gap:var(--ha-view-sections-narrow-column-gap,8px);flex:1;display:block}@media (width<=600px){:host{--column-gap:var(--narrow-column-gap)}}" +
    ".wrapper{min-height:100%;padding:0 var(--column-gap);box-sizing:content-box;max-width:calc(var(--column-count) * var(--column-max-width) + (var(--column-count) - 1) * var(--column-gap));flex-direction:column;margin:0 auto;display:flex}" +
    ".section{grid-column:span var(--column-span);grid-row:span var(--row-span)}" +
    ".container{grid-template-columns:[content-start] repeat(var(--content-column-count), 1fr);gap:var(--row-gap) var(--column-gap);padding:var(--row-gap) 0;flex:1 0 auto;align-items:flex-start;display:grid}" +
    ".content{grid-column:1/-1;grid-template-columns:repeat(var(--content-column-count), 1fr);justify-content:center;align-items:start;gap:var(--row-gap) var(--column-gap);grid-auto-flow:row;display:grid}",
    `<div class="wrapper" style="--column-count:${cols};--content-column-count:${cols}"><div class="container"><div class="content"><div class="section" style="--column-span:${cols};--row-span:1"></div></div></div></div>`);
  const section = document.createElement("hui-section");
  const grid = shadow("hui-grid-section", ":host{--base-column-count:12;--row-gap:var(--ha-section-grid-row-gap,8px);--column-gap:var(--ha-section-grid-column-gap,8px);gap:var(--row-gap);flex-direction:column;display:flex}" +
    ".container{--grid-column-count:calc(var(--base-column-count) * var(--column-span,1));grid-template-columns:repeat(var(--grid-column-count), minmax(0, 1fr));row-gap:var(--row-gap);column-gap:var(--column-gap);grid-auto-rows:auto;margin:0 auto;padding:0;display:grid}" +
    ".card{grid-row:span var(--row-size,1);grid-column:span min(var(--column-size,1), var(--grid-column-count));position:relative}.card.full-width{grid-column:1/-1}.card:has(>*){display:block}",
    '<div class="container"></div>');
  const cell = (el) => { const d = document.createElement("div"), hc = document.createElement("hui-card"); d.className = "card full-width"; hc.append(el); d.append(hc); grid.shadowRoot.querySelector(".container").append(d); return d; };
  Object.assign(window.__hass, {locale: {language: "en", time_format: "12"}, language: "en"});
  if (opts.screensaver !== false) {
    const ss = document.createElement("jam-screensaver"); ss.setConfig({type: "custom:jam-screensaver", idle_seconds: 999}); ss.hass = window.__hass; cell(ss);
  }
  const k = document.createElement("jam-kiosk"); k.setConfig({...cfg, ...(opts.kiosk !== undefined ? {kiosk: opts.kiosk} : {})}); k.hass = window.__hass;
  window.__bkCell = cell(k);
  section.append(grid);
  sv.shadowRoot.querySelector(".section").append(section);
  view.append(sv);
  const vc = root.shadowRoot.getElementById("view");
  vc.append(bg, view);
  drawer.append(sidebar, ppr); ppr.append(panel); panel.shadowRoot.append(root); main.shadowRoot.append(drawer); ha.shadowRoot.append(main);
  document.body.append(ha);
  window.__bk = k; window.__bkRoot = root; window.__bkSidebar = sidebar; window.__bkView = sv;
  return true;
}

/* In-page: the kiosk's state after layout settles. */
function state() {
  const k = window.__bk, r = k.getBoundingClientRect(), se = document.scrollingElement, sr = k.shadowRoot;
  const face = sr.querySelector(".c-khome"), kh = sr.querySelector(".c-kh"), hex = c => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ""); return m ? "#" + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, "0")).join("") : c; };
  const cs = kh ? getComputedStyle(kh) : null, top = sr.querySelector(".c-ktop"), dock = sr.querySelector(".c-dock");
  const own = ["position", "left", "top", "width", "height", "max-width", "margin", "box-sizing", "z-index", "background-color"].filter(p => k.style.getPropertyValue(p));
  const de = document.documentElement;
  return {
    bleed: k.hasAttribute("data-jam-bleed"), rect: [r.left, r.top, r.right, r.bottom].map(v => Math.round(v * 10) / 10), W: innerWidth, H: innerHeight,
    scroll: [se.scrollWidth, se.scrollHeight], ground: face ? hex(getComputedStyle(face).backgroundColor) : "", html: hex(getComputedStyle(de).backgroundColor),
    htmlInline: [de.style.getPropertyValue("background-color"), de.style.getPropertyValue("overscroll-behavior")], own,
    pad: cs ? [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(parseFloat) : [],
    vars: face ? ["--kpt", "--kpr", "--kpb", "--kpl"].map(v => face.style.getPropertyValue(v)) : [],
    topLeft: top ? Math.round(top.getBoundingClientRect().left) : null, topTop: top ? Math.round(top.getBoundingClientRect().top) : null,
    dockBottom: dock ? Math.round(dock.getBoundingClientRect().bottom) : null, dockRight: dock ? Math.round(dock.getBoundingClientRect().right) : null,
    fits: kh ? kh.scrollHeight <= kh.clientHeight + 1 && kh.scrollWidth <= kh.clientWidth + 1 : false,
    header: getComputedStyle(window.__bkRoot.shadowRoot.querySelector(".header")).display, sidebar: getComputedStyle(window.__bkSidebar).display,
    builtin: k.hasAttribute("data-jam-builtin"), mode: getComputedStyle(k).getPropertyValue("--jam-mode").trim(),
    // inside the sections view's content box (HA's grid-section shrink-wraps its grid: margin 0 auto in a flex column)
    inView: (() => { const c = window.__bkView.shadowRoot.querySelector(".content").getBoundingClientRect(); return r.left >= c.left - .5 && r.right <= c.right + .5 && r.top >= c.top - .5; })(),
    viewLeft: Math.round(window.__bkView.shadowRoot.querySelector(".content").getBoundingClientRect().left),
  };
}

module.exports = async (page, check) => {
  const base = page.url().replace(/\?.*$/, ""), browser = page.context().browser();
  const cfg = await page.evaluate(() => { const e = document.querySelector("#view jam-kiosk"); return e && JSON.parse(JSON.stringify(e._config)); });
  check(!!cfg, "kiosk full-bleed: the jam-kiosk fixture config (85-kiosk-home)");
  if (!cfg) return;
  const open = async (query, viewport) => {
    const ctx = await browser.newContext({viewport, timezoneId: "America/Los_Angeles"});
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", e => errs.push(e.message));
    await p.clock.setFixedTime(new Date("2026-10-28T14:41:00-07:00"));
    await p.goto(`${base}?view=none${query}`);
    await p.waitForFunction(() => window.__ready);
    return {ctx, p, errs};
  };
  const mount = async (p, opts = {}) => {
    await p.evaluate(buildHa, [cfg, opts]);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    return p.evaluate(state);
  };
  const pixels = async (p, file, pts) => {
    const png = await p.screenshot(file ? {path: file} : {});
    return p.evaluate(async ([src, pts]) => {
      const img = new Image(); img.src = "data:image/png;base64," + src; await img.decode();
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      const x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(img, 0, 0);
      return pts.map(([a, b]) => { const d = x.getImageData(a, b, 1, 1).data; return "#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join(""); });
    }, [png.toString("base64"), pts]);
  };
  const covers = s => Math.abs(s.rect[0]) < 1 && Math.abs(s.rect[1]) < 1 && Math.abs(s.rect[2] - s.W) < 1 && Math.abs(s.rect[3] - s.H) < 1;
  const noScroll = s => s.scroll[0] <= s.W + 1 && s.scroll[1] <= s.H + 1;
  const GROUNDS = [["day", "&theme=Hi-Fi%20Day&dark=0", "#efebe2", "day"], ["night", "&theme=Hi-Fi%20Night&dark=1", "#10141d", "night"], ["ha", "&theme=none&mode=light", "#10141d", "night"]];

  // ---- the screen, three grounds x two kiosks ----
  for (const [w, h] of [[1024, 768], [961, 601]]) for (const [name, q, want, mode] of GROUNDS) {
    const {ctx, p, errs} = await open(q + "&kiosk", {width: w, height: h});
    try {
      const s = await mount(p);
      const echo = h < 680, side = echo ? 34 : 44, tb = echo ? 28 : 40, bt = echo ? 30 : 40;
      const pts = [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2], [1, h >> 1], [w - 2, h >> 1], [w >> 1, h - 2], [20, 20], [w - 20, h - 12]];
      const px = await pixels(p, path.join(__dirname, "..", "shots", `kiosk-bleed-${name}-${w}.png`), pts);
      const tag = `${name} ${w}x${h}`;
      check(s.bleed && covers(s) && noScroll(s), `kiosk full-bleed ${tag}: the card is the screen (${s.rect.join(",")} in ${s.W}x${s.H}), no page scroll (${s.scroll.join("x")})`);
      check(s.ground === want && s.mode === mode && (name !== "ha" || s.builtin), `kiosk full-bleed ${tag}: the card's ground ${s.ground} (${s.mode}${s.builtin ? ", built-in palette" : ""}; want ${want})`);
      check(px.every(c => c === s.ground) && s.html === s.ground, `kiosk full-bleed ${tag}: every edge pixel and <html> are the card's ground, no other ground shows (${[...new Set(px)].join(" ")}; html ${s.html})`);
      check(s.pad.join() === [tb, side, bt, side].join() && s.vars.every(v => /safe-area-inset/.test(v)) && s.topLeft >= side - 1 && s.topTop >= tb - 1 &&
        s.dockBottom <= h - bt + 1 && s.dockRight <= w - side + 1 && s.fits,
        `kiosk full-bleed ${tag}: content keeps the mockup's insets from the screen edge + safe areas, and fits (padding ${s.pad.join("/")}, ${s.vars[3]}; top-left ${s.topLeft},${s.topTop}, dock to ${s.dockRight},${s.dockBottom})`);
      check(s.header === "none" && s.sidebar === "none", `kiosk full-bleed ${tag}: HA's header and sidebar hidden (${s.header}, ${s.sidebar})`);
      check(!errs.length, `kiosk full-bleed ${tag}: no page errors (${errs.join(" | ")})`);
    } finally { await ctx.close(); }
  }

  // ---- behaviour on a 1024 Day kiosk page ----
  {
    const {ctx, p, errs} = await open("&theme=Hi-Fi%20Day&dark=0&kiosk", {width: 1024, height: 768});
    try {
      const s0 = await mount(p, {screensaver: false});
      check(s0.bleed && covers(s0) && s0.header === "none" && s0.sidebar === "none",
        `kiosk full-bleed: jam-kiosk alone (no screensaver on the view) hides HA's chrome and is the screen (${s0.rect.join(",")}, header ${s0.header})`);
      // A fixed containing block between the card and the viewport (WebKit <= 18: a query container): measured and undone.
      const cb = await p.evaluate(async () => {
        const settle = () => new Promise(r => setTimeout(r, 60)), out = {};
        window.__bkCell.style.contain = "layout";
        window.dispatchEvent(new Event("resize")); await settle();
        out.on = window.__bk.getBoundingClientRect().toJSON();
        window.__bkCell.style.contain = "";
        window.dispatchEvent(new Event("resize")); await settle();
        out.off = window.__bk.getBoundingClientRect().toJSON();
        return out;
      });
      const at0 = r => Math.abs(r.left) < 1 && Math.abs(r.top) < 1 && Math.abs(r.width - 1024) < 1 && Math.abs(r.height - 768) < 1;
      check(at0(cb.on) && at0(cb.off), `kiosk full-bleed: a containing-block ancestor is undone, and again when it goes (${[cb.on.left, cb.on.top, cb.off.left, cb.off.top].join(",")})`);
      // Edit mode: HA sets card.preview = true (and false when done).
      await p.evaluate(() => { window.__bk.preview = true; });
      await p.waitForTimeout(150);
      const ed = await p.evaluate(state);
      await p.evaluate(() => { window.__bk.preview = false; });
      await p.waitForTimeout(150);
      const back = await p.evaluate(state);
      check(!ed.bleed && !ed.own.length && ed.htmlInline.join() === "," && ed.inView && ed.viewLeft === 32 && ed.pad[3] === 12,
        `kiosk full-bleed: edit mode (preview) puts the card back in the section, every inline style and <html> back (${ed.rect.join(",")}, own ${ed.own.join(" ")}, padding-left ${ed.pad[3]})`);
      check(back.bleed && covers(back) && back.html === back.ground, `kiosk full-bleed: leaving edit mode makes it the screen again (${back.rect.join(",")})`);
      // Disconnect: nothing left behind; reconnect: the screen again.
      const dc = await p.evaluate(async () => {
        const k = window.__bk, cell = k.parentNode; k.remove(); await new Promise(r => setTimeout(r, 30));
        const de = document.documentElement, gone = {own: k.getAttribute("style") || "", attr: k.hasAttribute("data-jam-bleed"), html: [de.style.getPropertyValue("background-color"), de.style.getPropertyValue("overscroll-behavior")].join()};
        cell.append(k); await new Promise(r => setTimeout(r, 120));
        return {gone, again: k.hasAttribute("data-jam-bleed")};
      });
      check(!/position|left|top|width|height|background/.test(dc.gone.own) && !dc.gone.attr && dc.gone.html === "," && dc.again,
        `kiosk full-bleed: a disconnect restores the host's and <html>'s inline styles, a reconnect bleeds again (${JSON.stringify(dc)})`);
      // The 2 s corner escape (jam-screensaver's way out) ends kiosk mode: chrome back, the card back in the view.
      await p.mouse.move(10, 10); await p.mouse.down(); await p.waitForTimeout(2200); await p.mouse.up();
      await p.waitForTimeout(100);
      const esc = await p.evaluate(state);
      check(!esc.bleed && esc.header !== "none" && esc.htmlInline.join() === "," && esc.inView && esc.rect[1] >= 56,
        `kiosk full-bleed: the 2 s corner escape brings HA's chrome back and the card into the view (${esc.rect.join(",")}, header ${esc.header})`);
      check(!errs.length, `kiosk full-bleed behaviour: no page errors (${errs.join(" | ")})`);
    } finally { await ctx.close(); }
  }

  // ---- no ?kiosk (desktop / phone dashboards): nothing changes; kiosk: true / false override the URL ----
  for (const [w, h] of [[1280, 900], [390, 844]]) {
    const {ctx, p, errs} = await open("&theme=Hi-Fi%20Day&dark=0", {width: w, height: h});
    try {
      const s = await mount(p);
      check(!s.bleed && !s.own.length && s.htmlInline.join() === "," && s.header === "block" && s.inView && s.rect[1] >= 56,
        `kiosk full-bleed ${w}x${h} without ?kiosk: the card stays in the view's grid, nothing touched (${s.rect.join(",")}, header ${s.header})`);
      if (w === 1280) {
        const forced = await p.evaluate(async cfg => {
          const k = window.__bk, settle = () => new Promise(r => setTimeout(r, 150));
          k.setConfig({...cfg, kiosk: true}); await settle();
          const r1 = k.getBoundingClientRect(), on = k.hasAttribute("data-jam-bleed") && Math.abs(r1.left) < 1 && Math.abs(r1.top) < 1 && Math.abs(r1.width - innerWidth) < 1;
          k.setConfig({...cfg, kiosk: false}); await settle();
          return {on, off: !k.hasAttribute("data-jam-bleed") && !k.style.getPropertyValue("position")};
        }, cfg);
        check(forced.on && forced.off, `kiosk full-bleed: kiosk: true bleeds without ?kiosk, kiosk: false does not (${JSON.stringify(forced)})`);
      }
      check(!errs.length, `kiosk full-bleed ${w}x${h} without ?kiosk: no page errors (${errs.join(" | ")})`);
    } finally { await ctx.close(); }
  }
  {
    const {ctx, p} = await open("&theme=Hi-Fi%20Night&dark=1&kiosk", {width: 1024, height: 768});
    try {
      const s = await mount(p, {kiosk: false});
      check(!s.bleed && !s.own.length && s.inView && s.viewLeft === 32, `kiosk full-bleed: kiosk: false with ?kiosk stays in the view (${s.rect.join(",")})`);
    } finally { await ctx.close(); }
  }
};
