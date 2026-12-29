// 1.9.1 audit fixes (the v1.9.0 recent-additions audit): each block failed on 1.9.0.
//   - wled drag: while a stop's hue is dragged and ~1.5 s after the last send, no live frame paints the strip preview (it
//     shows the colour being picked); after that the live frame comes back; with the frames gone the still preview is the
//     picked colours (the picker's work), not the stops of the last refill.
//   - wled stops: what was sent stays the stops until the segment sensor reports it (1.9.2: no timer at all; 1.9.1 let go
//     at 6 s, see 99-wled-revert.js).
//   - jamfin seek: after a seek the scrubber holds the sent position (no snap back to the old one on the next tick);
//     the arrow keys step from the position shown (the tick moves the slider's own value).
//   - contrast: the orange / red keys inside a pop-up body (the TV pop-up's Pause key) read >= 4.5:1, Night and Day.
//   - focus: Tab / Shift+Tab stay inside an open pop-up; Esc closes it; focus goes back to the key that opened it.
//   - copy: the jam-light fallback says "lights"; the Jamfin chapter value carries its full text as a title.
// Contract: module.exports = async (page, check) => {}.
module.exports = async (page, check) => {
  const browser = page.context().browser(), j = x => JSON.stringify(x), errs = [];
  const newPage = async (w, h, q = {}, opts = {}) => {
    const p = await browser.newPage({viewport: {width: w, height: h}, ...opts});
    p.on("pageerror", e => errs.push(e.message));
    const u = new URL(page.url()); for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v);
    await p.goto(u.href); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
    return p;
  };
  const mountLight = (p, entity) => p.evaluate(async entity => {
    const e = document.createElement("jam-light"); e.setConfig({type: "custom:jam-light", entity}); e.hass = window.__hass;
    e.style.cssText = "position:absolute;left:0;top:0;width:300px;z-index:60"; document.body.append(e); window.__c = e;
    await new Promise(r => setTimeout(r, 300));
    const b = [...e.shadowRoot.querySelectorAll("button")].find(x => /open light controls/.test(x.getAttribute("aria-label") || ""));
    window.__opener = b; return !!b;
  }, entity);
  const openLight = p => p.evaluate(async () => {
    window.__opener.click(); await new Promise(r => setTimeout(r, 600));
    const hs = [...document.querySelectorAll(".jam-sheet-host")]; window.__sr = hs.length ? hs[hs.length - 1].shadowRoot : null; return !!window.__sr;
  });
  const openTv = (p, variant = "playing") => p.evaluate(async variant => {
    const h = window.__jamfin.apply(window.__hass, variant), cfg = [...document.querySelectorAll("#view jam-tv")][0]._config;
    const e = document.createElement("jam-tv"); e.setConfig(cfg); e.hass = h; e.style.cssText = "position:absolute;left:0;top:0;width:300px;z-index:60;display:block";
    document.body.append(e); window.__c = e;
    await new Promise(r => setTimeout(r, 400));
    const b = e.shadowRoot.querySelector('[data-key="jf:what"], .c-jfw, button.c-pn'); if (!b) return false;
    b.click(); await new Promise(r => setTimeout(r, 800));
    const hs = [...document.querySelectorAll(".jam-sheet-host")]; window.__sr = hs.length ? hs[hs.length - 1].shadowRoot : null; window.__calls.length = 0;
    return !!window.__sr;
  }, variant);

  // ---------- wled drag: the live mirror stays off the preview while picking ----------
  {
    const p = await newPage(390, 844);
    await p.evaluate(() => {
      const h = window.__hass, prev = h.callWS;
      h.callWS = function (msg) {
        if (!msg || msg.type !== "supervisor/api") return prev.call(this, msg);
        if (msg.endpoint === "/addons") return Promise.resolve({addons: [{slug: "a1b2c3d4_huey", name: "Huey", state: "started"}]});
        if (msg.endpoint === "/addons/a1b2c3d4_huey/info") return Promise.resolve({slug: "a1b2c3d4_huey", state: "started", ingress_url: "/api/hassio_ingress/TOKEN123/"});
        if (msg.endpoint === "/ingress/session") return Promise.resolve({session: "abc123session"});
        return Promise.resolve(null);
      };
      const socks = window.__socks = [];
      class FakeWS {
        constructor(url) { this.url = url; this.readyState = 0; socks.push(this); setTimeout(() => { if (this.readyState === 0) { this.readyState = 1; if (this.onopen) this.onopen({}); } }, 20); }
        send() {}
        close() { if (this.readyState === 3) return; this.readyState = 3; setTimeout(() => { if (this.onclose) this.onclose({code: 1000}); }, 0); }
      }
      FakeWS.CONNECTING = 0; FakeWS.OPEN = 1; FakeWS.CLOSING = 2; FakeWS.CLOSED = 3;
      window.WebSocket = FakeWS;
      window.__emit = m => { const s = socks[socks.length - 1]; if (s && s.readyState === 1 && s.onmessage) s.onmessage({data: JSON.stringify(m)}); };
    });
    const FRAME = "rgb(16, 32, 48)";
    let ok = await mountLight(p, "light.wl_strip") && await openLight(p);
    check(ok, "1.9.1 wled drag: the WLED pop-up opens");
    await p.waitForTimeout(300);
    await p.evaluate(() => { window.__emit({t: "hello", entity_id: "light.wl_strip", n: 44}); window.__fr = setInterval(() => window.__emit({t: "frame", leds: "102030".repeat(44)}), 100); });
    await p.waitForTimeout(400);
    const sample = () => p.evaluate(() => { const st = window.__sr.querySelector(".c-wls"); return {live: st.classList.contains("c-wlv"), dots: [...st.children].map(d => getComputedStyle(d).backgroundColor)}; });
    let s = await sample();
    check(s.live && s.dots.every(x => x === FRAME), `1.9.1 wled drag: before a pick the live frame paints the strip (${j({live: s.live, d: s.dots[0]})})`);
    await p.evaluate(async () => { for (const k of ["wl:tab:colour", "wl:stop1"]) { window.__sr.querySelector(`[data-key="${k}"]`).click(); await new Promise(r => setTimeout(r, 300)); } });
    const r = await p.evaluate(() => { const b = window.__sr.querySelector('[data-key="wl:wheel"]').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
    const y = r[1] + r[3] / 2, during = [];
    await p.mouse.move(r[0] + 20, y); await p.mouse.down();
    for (let i = 1; i <= 12; i++) { await p.mouse.move(r[0] + 20 + i * (r[2] - 40) / 20, y); await p.waitForTimeout(60); during.push(await sample()); }
    await p.mouse.up();
    const after = [];
    for (let i = 0; i < 4; i++) { await p.waitForTimeout(250); after.push(await sample()); }
    const clean = x => !x.live && !x.dots.includes(FRAME);
    check(during.every(clean), `1.9.1 wled drag: no live frame paints the strip while the hue is dragged (${j(during.map(x => [x.live, x.dots[22]]))})`);
    check(after.every(clean), `1.9.1 wled drag: the strip shows the picked colours for ~1 s after the release (${j(after.map(x => [x.live, x.dots[22]]))})`);
    await p.waitForTimeout(1500);
    s = await sample();
    check(s.live && s.dots.every(x => x === FRAME), `1.9.1 wled drag: the live frame comes back ~1.5 s after the last send (${j({live: s.live, d: s.dots[22]})})`);
    // a white picked, the live frame back, then the frames stop: the still preview = the picked colours (the picker's work)
    await p.evaluate(async () => { window.__sr.querySelector('[data-key="wl:wheel"]').focus(); window.__sr.querySelector('[data-key="wl:wheel"]').dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowLeft", bubbles: true})); await new Promise(r => setTimeout(r, 500)); });
    const picked = await sample();
    await p.waitForTimeout(1900);
    await p.evaluate(() => { clearInterval(window.__fr); window.__emit({t: "off"}); });
    await p.waitForTimeout(150);
    s = await sample();
    check(clean(picked) && !s.live && j(s.dots) === j(picked.dots), `1.9.1 wled drag: with the frames gone the preview is the picked colours, not the last refill's stops (${j({p: picked.dots[22], s: s.dots[22], live: s.live})})`);
    // ---------- wled stops: held until the readback (1.9.2: no timer) ----------
    const st = await p.evaluate(async () => {
      const e = window.__c, sent = [[0, 0, 255], [0, 255, 0], [255, 0, 0]], seg = () => (e._wlSeg() || {}).col;
      const was = JSON.stringify(seg());
      e._wlSend(sent.map(x => x.slice()), 2);
      await new Promise(r => setTimeout(r, 3200));
      const at3 = JSON.stringify(e._wlStops());
      await new Promise(r => setTimeout(r, 3100));
      return {was, at3, at6: JSON.stringify(e._wlStops()), sent: JSON.stringify(sent)};
    });
    check(st.at3 === st.sent && st.at6 === st.sent && st.was !== st.sent, `1.9.2 wled stops: the sent stops hold at 3 s and past 6 s while the sensor still reports the old ones (${j(st)})`);
    await p.close();
  }

  // ---------- jamfin seek: hold, and the keys step from the shown position ----------
  {
    const p = await newPage(390, 844);
    check(await openTv(p), "1.9.1 jamfin: the TV pop-up opens on Jamfin playing");
    const now = () => p.evaluate(() => Number(window.__sr.querySelector('[data-key="jf:seek"]').getAttribute("aria-valuenow")));
    const sent = () => p.evaluate(() => window.__calls.filter(c => c.service === "seek" || c.service === "media_seek").map(c => c.data.position ?? c.data.seek_position));
    await p.waitForTimeout(3200);
    const shown = await now();
    await p.evaluate(() => window.__sr.querySelector('[data-key="jf:seek"]').focus());
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(400);
    let s = await sent();
    check(s.length === 1 && Math.abs(s[0] - (shown + 10)) <= 1, `1.9.1 jamfin keys: ArrowRight seeks to the shown position + 10 s (${j({shown, sent: s})})`);
    await p.keyboard.press("PageUp"); await p.waitForTimeout(400);
    s = await sent();
    const target = s[s.length - 1];
    await p.waitForTimeout(1400);
    const held = await now(), line = await p.evaluate(() => (window.__sr.querySelector("[class*=jfrt]") || {}).textContent || "");
    check(s.length === 2 && held >= target && held <= target + 4, `1.9.1 jamfin seek: the scrubber holds the sent position after the next ticks (${j({target, held, line})})`);
    // the chapter value: its full text as a title (cut off on a phone)
    const chap = await p.evaluate(() => { const v = window.__sr.querySelector('[data-key="jf:pk:chap"] [class*=jfrv]'); return v ? [v.textContent, v.title] : null; });
    check(!!chap && chap[0] && chap[1] === chap[0], `1.9.1 jamfin: the chapter value has its full text as a title (${j(chap)})`);
    await p.close();
  }

  // ---------- contrast: orange / red keys inside a pop-up body ----------
  for (const mode of ["dark", "light"]) {
    const p = await newPage(390, 844, mode === "light" ? {mode: "light"} : {});
    await openTv(p);
    const keys = await p.evaluate(() => {
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => v / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
      return [...window.__sr.querySelectorAll(".body .c-k.c-or, .body .c-k.c-red")].filter(k => k.getClientRects().length && !k.disabled).map(k => {
        const cs = getComputedStyle(k), a = lum(cs.color), b = lum(cs.backgroundColor);
        return [k.getAttribute("aria-label") || k.textContent.trim(), Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 100) / 100];
      });
    });
    check(keys.length >= 1 && keys.every(x => x[1] >= 4.5), `1.9.1 contrast ${mode}: orange / red keys in the TV pop-up >= 4.5:1 (${j(keys)})`);
    await p.close();
  }

  // ---------- focus: trapped in the pop-up, Esc closes, back to the opener ----------
  {
    const p = await newPage(390, 844, {}, {reducedMotion: "reduce"});
    await mountLight(p, "light.gs_lamp");
    await p.evaluate(() => window.__opener.focus());
    await p.keyboard.press("Enter"); await p.waitForTimeout(600);
    const inside = () => p.evaluate(() => { const a = document.activeElement; return !!a && a.classList.contains("jam-sheet-host") && !!document.querySelector(".jam-sheet-host"); });
    const open = await p.evaluate(() => document.querySelectorAll(".jam-sheet-host").length);
    let out = [];
    for (let i = 0; i < 40; i++) { await p.keyboard.press("Tab"); if (!(await inside())) out.push("tab" + i); }
    for (let i = 0; i < 6; i++) { await p.keyboard.press("Shift+Tab"); if (!(await inside())) out.push("shift" + i); }
    check(open === 1 && !out.length, `1.9.1 focus: Tab / Shift+Tab stay inside the open pop-up (${j({open, out: out.slice(0, 6)})})`);
    await p.keyboard.press("Escape"); await p.waitForTimeout(400);
    const back = await p.evaluate(() => {
      let a = document.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
      const o = window.__opener;
      return {closed: !document.querySelector(".jam-sheet-host"), same: a === o || (!!a && !!o && a.getAttribute("aria-label") === o.getAttribute("aria-label") && a.getRootNode() === window.__c.shadowRoot), a: a ? a.getAttribute("aria-label") || a.tagName : null};
    });
    check(back.closed && back.same, `1.9.1 focus: Esc closes the pop-up and focus goes back to its opener (${j(back)})`);
    // the jam-light fallback sub line says lights
    const sub = await p.evaluate(() => { const e = document.createElement("jam-light"); e.setConfig({type: "custom:jam-light", entity: "light.gs_sconces"}); e.hass = window.__hass; return e._sub(window.__hass.states["light.gs_sconces"], false); });
    check(/^Group · \d+ lights?$/.test(sub), `1.9.1 copy: the group sub line says lights (${sub})`);
    await p.close();
  }
  check(!errs.length, "1.9.1 audit checks: no page errors" + (errs.length ? " — " + errs.slice(0, 4).join("; ") : ""));
};
