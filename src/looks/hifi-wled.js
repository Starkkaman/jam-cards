/* ---------- WLED's built-in lists (read from WLED 16.1.0 /json/effects and /json/palx): an entry's position is WLED's id. ---------- */
const WLED_FX = ["Solid","Blink","Breathe","Wipe","Wipe Random","Random Colors","Sweep","Dynamic","Colorloop","Rainbow","Scan","Scan Dual","Fade","Theater","Theater Rainbow","Running","Saw","Twinkle","Dissolve","Dissolve Rnd","Sparkle","Sparkle Dark","Sparkle+","Strobe","Strobe Rainbow","Strobe Mega","Blink Rainbow","Android","Chase","Chase Random","Chase Rainbow","Chase Flash","Chase Flash Rnd","Rainbow Runner","Colorful","Traffic Light","Sweep Random","Chase 2","Aurora","Stream","Scanner","Lighthouse","Fireworks","Rain","Tetrix","Fire Flicker","Gradient","Loading","Rolling Balls","Fairy","Two Dots","Fairytwinkle","Running Dual","Image","Chase 3","Tri Wipe","Tri Fade","Lightning","ICU","Multi Comet","Scanner Dual","Stream 2","Oscillate","Pride 2015","Juggle","Palette","Fire 2012","Colorwaves","Bpm","Fill Noise","Noise 1","Noise 2","Noise 3","Noise 4","Colortwinkles","Lake","Meteor","Copy Segment","Railway","Ripple","Twinklefox","Twinklecat","Halloween Eyes","Solid Pattern","Solid Pattern Tri","Spots","Spots Fade","Glitter","Candle","Fireworks Starburst","Fireworks 1D","Bouncing Balls","Sinelon","Sinelon Dual","Sinelon Rainbow","Popcorn","Drip","Plasma","Percent","Ripple Rainbow","Heartbeat","Pacifica","Candle Multi","Solid Glitter","Sunrise","Phased","Twinkleup","Noise Pal","Sine","Phased Noise","Flow","Chunchun","Dancing Shadows","Washing Machine","Rotozoomer","Blends","TV Simulator","Dynamic Smooth","Spaceships","Crazy Bees","Ghost Rider","Blobs","Scrolling Text","Drift Rose","Distortion Waves","Soap","Octopus","Waving Cell","Pixels","Pixelwave","Juggles","Matripix","Gravimeter","Plasmoid","Puddles","Midnoise","Noisemeter","Freqwave","Freqmatrix","GEQ","Waterfall","Freqpixels","","Noisefire","Puddlepeak","Noisemove","Noise2D","Perlin Move","Ripple Peak","Firenoise","Squared Swirl","PacMan","DNA","Matrix","Metaballs","Freqmap","Gravcenter","Gravcentric","Gravfreq","DJ Light","Funky Plank","Shimmer","Pulser","Blurz","Drift","Waverly","Sun Radiation","Colored Bursts","Julia","","","","Game Of Life","Tartan","Polar Lights","Swirl","Lissajous","Frizzles","Plasma Ball","Flow Stripe","Hiphotic","Sindots","DNA Spiral","Black Hole","Wavesins","Rocktaves","Akemi","PS Volcano","PS Fire","PS Fireworks","PS Vortex","PS Fuzzy Noise","PS Ballpit","PS Box","PS Attractor","PS Impact","PS Waterfall","PS Spray","PS GEQ 2D","PS GEQ Nova","PS Ghost Rider","PS Blobs","PS DripDrop","PS Pinball","PS Dancing Shadows","PS Fireworks 1D","PS Sparkler","PS Hourglass","PS Spray 1D","PS 1D Balance","PS Chase","PS Starburst","PS GEQ 1D","PS Fire 1D","PS Sonic Stream","PS Sonic Boom","PS Springy","PS Galaxy","Color Clouds","Slow Transition","Analog Clock 2D","Morse Code","Xmas Twinkle"];
/* Palette names, and five colours along each ("" = it uses the strip's own three colours, or changes). */
const WLED_PALS = ["Default","* Random Cycle","* Color 1","* Colors 1&2","* Color Gradient","* Colors Only","Party","Cloud","Lava","Ocean","Forest","Rainbow","Rainbow Bands","Sunset","Rivendell","Breeze","Red & Blue","Yellowout","Analogous","Splash","Pastel","Sunset 2","Beach","Vintage","Departure","Landscape","Beech","Sherbet","Hult","Hult 64","Drywet","Jul","Grintage","Rewhi","Tertiary","Fire","Icefire","Cyane","Light Pink","Autumn","Magenta","Magred","Yelmag","Yelblu","Orange & Teal","Tiamat","April Night","Orangery","C9","Sakura","Aurora","Atlantica","C9 2","C9 New","Temperature","Aurora 2","Retro Clown","Candy","Toxy Reaf","Fairy Reaf","Semi Blue","Pink Candy","Red Reaf","Aqua Flash","Yelblu Hot","Lite Light","Red Flash","Blink Red","Red Shift","Red Tide","Candy2","Traffic Light","Fireworks"];
const WLED_PAL_HEX = ["9b00d5f45500d59b00c400b00032fc","","","","","","9b00d5f45500d59b00c400b00032fc","0000ff00008b0000ffadd8e687ceeb","0000008b00008b0000ffffff8b0000","19197000008b5f9ea07fffd487cefa","0064000080002e8b5790ee90228b22","ff0000d5d50000d59b9b00d5eb0072","ff0000d5d50000d59b9b00d5000000","b50000ee8a1dad0c9c5200ba0600cd","18452c375c3c6178519aa279c8cca6","10303318858c83cfe07ac7d80a959d","290e63e02233311e66af42645b316b","debf08c49c06a979048f5603773701","2600ff5700ff8c00fdc50073fa0009","ba3fffcf24a9e30d58df8fc7cd26b0","3d87b8aad9a1fbca82ffeb7dfffa72","af793e59563addda85536b8007207d","fffeec5af8ef02b6c01da6cb0284bf","29121879581e883627390917291218","352200966f34dcffdd00bd00008000","0000003b9724baea7793bcf82672e4","0c2d00c6c53d4b9064285b35082b0b","ff6629ff615aff9babafff9c98ff83","fbd8fcf99afa887fe424abc018b8ae","18b8ae08a397aeb6151b9978008075","776121c8db6b24ebe8113acc072d6e","e2060c5a433977b35c996235af0b0c","1d08035a1506b08f2cafa7367a842b","b1a0c7ca9e9bd8615ba5638387659d","0019ff278e7357fd00a88a13f82227","000000710000de5916ffb929ffffcc","0000000037800b75ff70d4fff3fcff","3d9b2c87be72f7fcc190d0ce59b8d6","4f206d7a5d9cc8bdebbc80c9c570b9","5a0e059b340fbbb2508e2d0d4a0502","0000000000bd7400ffff43fffff0ff","000000730077ff00fdff0073ff0009","000000bb0000ff0078ff43b7fff00e","0000ff0082ff02fffd73ff73f4ff09","00965c109156806f2ef14c05ff4800","01020e07413d7d9cd712e6cbeaedfe","01052d0a272aea8d08120b2a01052d","ff5f17d41107ff630cbf290dd82a05","b804009824023c4b02053c24070758","c4130afe442ce02e47fe5066e21318","01052d00c81700ff0000a41101112a","001c701789c407a04217af5d27ac51","067e02041e72ff0500895502895502","ff0500c43902067e02041e72041e72","145cab1db9d9c7e73cf5840c972623","11b10d79f20519ad79fa4d7fb163d6","f2a826e9773ddd4c5cbf419fa337dc","f3f217bf6f527d258b4e1696060278","02ef7e26bc954a89ac6e55c38e27d7","dc13bb8965c836b8d574eaddf8fdfb","000000321873264fd4421c5b07030a","ffffff6832ebf999e1800da8f3eaf7","2444726a92c4b38bb1f501016a0d08","0000007eebeeffffe37ae4e60a1212","2b1e394a0073690a41df841cf5ed1c","0000002e2b31320d3619071b020102","0000009c0805fcd6999808050c0100","04070435132dfd9ab98244e650215e","62165d861e43e6aa3be44228170506","fb2e00f5bc61dba043f0d1898f1304","6d6666c6ac2f323446d1bb2c1e1c17","00000000c00081ff00ffbd00ff0f00","ff2800ff83000078ffffffffffffba"];
/* What the pop-up shows until the card settings pick (wled_effects / wled_palettes). */
const WLED_FX_DEFAULT = ["Solid", "Breathe", "Aurora", "Pacifica", "Candle", "Chase", "Colorloop", "Twinkle"];
const WLED_PAL_DEFAULT = ["Sunset", "Party", "Ocean", "Forest", "Rainbow", "Lava", "Pastel", "Aurora"];
const WLED_WHITES = [{name: "Candle", kelvin: 2000}, {name: "Cozy", kelvin: 2700}, {name: "Clean", kelvin: 4000}, {name: "Daylight", kelvin: 6500}];
const WLED_BLENDS = [{id: 4, name: "Color Gradient"}, {id: 3, name: "Colors 1&2"}, {id: 5, name: "Colors Only"}, {id: 2, name: "Color 1"}];

/* The WLED light pop-up (1.11.0): pinned Strip brightness, live strip and the My looks | Colour | Animation switch; only the
   middle scrolls; Save this look / Stop pinned below. deps = the look's own parts (hifi.js). */
function hifiWled({ce, C, key, lab, fader, toneRow, fillPop, whiteOf, dead, lin}) {
  const LEDS = 44, HELD = 2500, PICK = 1500;
  const lc = v => String(v == null ? "" : v).toLowerCase();
  const still = n => ["", "solid", "palette"].includes(lc(n));
  const held = (h, k) => (h && Date.now() - h.t < HELD ? h[k] : undefined);
  const unlin = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
  const mixLin = (a, b, t) => a.map((v, i) => Math.round(Math.max(0, Math.min(255, unlin(lin(v) * (1 - t) + lin(b[i]) * t)))));
  const hexRgb = h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16));
  const palStops = id => { const h = WLED_PAL_HEX[id]; return h ? h.match(/.{6}/g).map(hexRgb) : null; };
  function rgbHsv([r, g, b]) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = !d ? 0 : mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    return [Math.round(h), mx ? Math.round(d / mx * 100) : 0, Math.round(mx / 255 * 100)];
  }
  const hsv = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return Math.round(v * 2.55 * (1 - s / 100 * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; };

  /* The 44 LED colours: a built-in palette with its own colours, else the three stops under a Blend. */
  function leds(col, pal) {
    const own = palStops(pal);
    return Array.from({length: LEDS}, (_, i) => {
      const x = i / (LEDS - 1);
      if (own) { const p = x * (own.length - 1), k = Math.min(own.length - 2, Math.floor(p)); return mixLin(own[k], own[k + 1], p - k); }
      return pal === 2 ? col[0] : pal === 5 ? col[Math.min(2, Math.floor(x * 3))]
        : pal === 3 ? mixLin(col[0], col[1], x) : x <= .5 ? mixLin(col[0], col[1], x * 2) : mixLin(col[1], col[2], x * 2 - 1);
    });
  }
  const paint = (strip, col, pal) => leds(col, pal).forEach((c, i) => strip.children[i].style.setProperty("--c", rgbCss(c)));
  /* The live strip (card._wlLive*): each dot shows the real LED nearest its centre; an LED that is off = the empty ring. */
  function livePaint(strip, hex) {
    const n = Math.floor(hex.length / 6), ds = strip.children;
    strip.classList.add(C("wlv")); strip.classList.remove(C("wmv"), C("woff"));
    for (let i = 0; i < ds.length; i++) {
      const k = Math.min(n - 1, Math.floor((i + .5) * n / ds.length)), x = hex.substr(k * 6, 6), off = x === "000000";
      ds[i].classList.toggle(C("wl0"), off);
      if (!off) ds[i].style.setProperty("--c", "#" + x);
    }
  }

  /* What the strip shows now: {pal (WLED id or null), run (the running animation's name or null), speed, intensity, custom
     (painted by another app), moving, list (effect_list)}. What was just sent wins until the segment sensor reports it. */
  function read(card, wl, s) {
    const h = card._hass, seg = card._wlSeg(), sent = card._wlHold();
    const ps = wl.palette && stateObj(h, wl.palette), a = (s && s.attributes) || {}, on = !!s && s.state === "on";
    const picked = held(card._wlPal, "id");
    let pal = picked ?? (sent && sent.pal != null ? sent.pal : seg ? seg.pal : null);
    if (pal == null && ps) { const i = WLED_PALS.indexOf(String(ps.state)); if (i >= 0) pal = i; }
    const custom = (!!(seg && seg.frz) && !sent && picked == null) || (pal != null && pal >= WLED_PALS.length);
    const fx = held(card._wlFx, "name") ?? (on ? String(a.effect || "") : "");
    let run = null;
    if (on) {
      const t = held(card._wlFx, "t");
      if (t != null && !(sent && sent.fx != null && sent.t >= t)) run = still(fx) ? null : fx;
      else if (sent && sent.fx != null) run = null;
      else if (seg) run = seg.frz || seg.fx === 0 || seg.fx === 65 ? null : WLED_FX[seg.fx] || fx || "Animation";
      else run = still(fx) ? null : fx;
    }
    const num = (id, hd, segv) => { const n = id && stateObj(h, id), v = held(hd, "v"); return v != null ? v : n && !dead(n) && isFinite(Number(n.state)) ? Math.round(Number(n.state)) : segv ?? null; };
    const nums = card._wlNums || {};
    return {pal, custom, run, moving: run != null, list: Array.isArray(a.effect_list) ? a.effect_list.map(String) : [],
      speed: num(wl.speed, nums.speed, seg && seg.sx), intensity: num(wl.intensity, nums.intensity, seg && seg.ix)};
  }
  const blendOf = pal => (WLED_BLENDS.some(b => b.id === pal) ? pal : 4);

  /* Pick a palette by WLED id (through the palette select when HA has no command for the strip). */
  function setPalette(card, wl, id, col) {
    card._wlPal = {id, t: Date.now()};
    if (wl.hasCmd) card._wlSend(col || card._wlStops(), id);
    else if (wl.palette) { jamCall(card, card._hass, "select", "select_option", {entity_id: wl.palette, option: WLED_PALS[id]}); card._wlUnfreeze(); }
    fillPop(card);
  }
  const swatches = (cls, cols) => { const sw = ce("span", cls); sw.setAttribute("aria-hidden", "true"); for (const c of cols) { const i = ce("i"); i.style.setProperty("--c", rgbCss(c)); sw.append(i); } return sw; };
  function tile(o) {
    const b = ce("button", "k wx-tile" + (o.cls ? " " + o.cls : "")); b.type = "button"; b.dataset.key = o.key;
    if (o.cols) b.append(swatches("wx-sws", o.cols));
    b.append(ce("span", "kl", o.name));
    if (o.sub) b.append(ce("small", "wx-sub", o.sub));
    if (o.pressed != null) b.setAttribute("aria-pressed", String(!!o.pressed));
    if (o.aria) b.setAttribute("aria-label", o.aria);
    let timer = null, holdAt = 0;
    if (o.hold) {
      const stop = () => { clearTimeout(timer); timer = null; };
      const go = () => { stop(); holdAt = Date.now(); o.hold(); };
      b.addEventListener("pointerdown", () => { stop(); timer = setTimeout(go, 550); });
      for (const ev of ["pointerup", "pointercancel", "pointerleave", "pointermove"]) b.addEventListener(ev, e => { if (ev !== "pointermove" || Math.abs(e.movementY) + Math.abs(e.movementX) > 4) stop(); });
      b.addEventListener("contextmenu", e => { e.preventDefault(); if (Date.now() - holdAt > 700) go(); });
    }
    b.addEventListener("click", e => { e.stopPropagation(); clearTimeout(timer); if (Date.now() - holdAt > 700) o.run(); });
    return b;
  }
  const note = t => ce("span", "note wx-note", t);
  const panel = (card, p) => { card._wlPanel = p; fillPop(card); };

  /* ---------- My looks ---------- */
  function looksTab(card, wl, now, autos) {
    const out = [], looks = card._wlLooks(), g = ce("div", "wx-grid"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "My looks");
    const edit = !!card._wlEdit && looks.length > 0;
    looks.forEach((l, i) => {
      const own = palStops(l.pal);
      g.append(tile({key: "wl:look" + i, name: l.name, sub: edit ? "Tap to rename or delete" : l.run || "Still", cols: own ? [own[0], own[2], own[4]] : l.col,
        run: () => (edit ? panel(card, {kind: "look", i, name: l.name}) : (card._wlApplyLook(l), fillPop(card)))}));
    });
    const ps = wl.preset && stateObj(card._hass, wl.preset), mine = new Set(looks.map(l => lc(l.pn || l.name)));
    if (!edit && ps && Array.isArray(ps.attributes.options)) for (const o of ps.attributes.options.map(String)) {
      if (mine.has(lc(o))) continue;
      g.append(tile({key: "wl:ps:" + o, name: o, sub: "WLED preset", pressed: lc(ps.state) === lc(o),
        run: () => { jamCall(card, card._hass, "select", "select_option", {entity_id: wl.preset, option: o}); card._wlUnfreeze(); }}));
    }
    if (g.childElementCount) out.push(g);
    if (!looks.length) out.push(note("Set the strip how you like it, then Save this look."));
    else out.push(key(edit ? "Done" : "Rename or delete looks", null, () => { card._wlEdit = !edit; fillPop(card); }, {key: "wl:edit", cls: "wx-quiet"}));
    if (autos) out.push(autos);
    return out;
  }

  /* ---------- Colour ---------- */
  /* The colour wheel: hue clockwise from the top, saturation from the centre; arrows: left / right hue, up / down saturation. */
  function wheel(card, i, at, onPick, send) {
    const w = ce("div", "wx-wheel"), k = ce("i", "wx-knob"); w.append(k);
    w.dataset.key = "wl:wheel"; w.tabIndex = 0; w.setAttribute("role", "slider"); w.setAttribute("aria-label", `Colour ${i + 1} hue and saturation`);
    w.setAttribute("aria-valuemin", "0"); w.setAttribute("aria-valuemax", "360");
    let h = at[0], s = at[1], timer = null, last = 0, sent = "";
    const show = () => {
      const a = h * Math.PI / 180, r = s / 2;
      k.style.left = (50 + r * Math.sin(a)) + "%"; k.style.top = (50 - r * Math.cos(a)) + "%";
      w.setAttribute("aria-valuenow", String(h)); w.setAttribute("aria-valuetext", `${h} degrees, ${s}% saturated`);
    };
    const move = e => {
      const r = w.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      h = Math.round((Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360); s = Math.min(100, Math.round(Math.hypot(dx, dy) / (r.width / 2) * 100));
      show(); onPick(h, s);
    };
    const flush = () => { clearTimeout(timer); timer = null; if (sent === h + "," + s) return; sent = h + "," + s; last = Date.now(); send(); }; // a tap sends once
    const throttle = () => { const wait = 300 - (Date.now() - last); if (wait <= 0) flush(); else if (!timer) timer = setTimeout(flush, wait); };
    const end = () => {
      if (!w.dataset.drag) return;
      delete w.dataset.drag; flush(); card._cmDrag = false;
      if (card._cmPending) { card._cmPending = false; Promise.resolve().then(() => fillPop(card)); }
    };
    w.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); e.stopPropagation(); try { w.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ } w.dataset.drag = "1"; card._cmDrag = true; move(e); throttle(); });
    w.addEventListener("pointermove", e => { if (w.dataset.drag) { move(e); throttle(); } });
    w.addEventListener("pointerup", e => { if (w.dataset.drag) move(e); end(); });
    w.addEventListener("pointercancel", end); w.addEventListener("lostpointercapture", end);
    w.addEventListener("keydown", e => {
      const d = {ArrowRight: [5, 0], ArrowLeft: [-5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5]}[e.key];
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      h = (h + d[0] + 360) % 360; s = Math.max(0, Math.min(100, s + d[1])); show(); onPick(h, s);
      clearTimeout(timer); timer = setTimeout(flush, 250);
    });
    show();
    return w;
  }
  function mineView(card, wl, now, strip) {
    if (!wl.hasCmd) return [note("Colours need the wled_json rest command in Home Assistant — see the WLED section of the Jam Cards README")];
    const col = card._wlStops(), work = col.map(x => x.slice()), i = Math.max(0, Math.min(2, card._wlStop || 0));
    // hue and saturation kept while the colour is the one we set (black or grey would lose them)
    const memo = card._wlHsv, at = memo && memo.i === i && memo.rgb === String(col[i]) ? memo.hsv.slice() : rgbHsv(col[i]);
    const stops = ce("div", "wx-stops"); stops.setAttribute("role", "group"); stops.setAttribute("aria-label", "Gradient colours");
    const sws = col.map((rgb, n) => {
      const b = ce("button", "k wx-stop"); b.type = "button"; b.dataset.key = "wl:stop" + n; b.setAttribute("aria-label", `Colour ${n + 1}`); b.setAttribute("aria-pressed", String(n === i));
      const sw = ce("i", "wx-sw"); sw.style.setProperty("--c", rgbCss(rgb)); b.append(sw, ce("span", "kl", `Colour ${n + 1}`));
      b.addEventListener("click", e => { e.stopPropagation(); card._wlStop = n; fillPop(card); });
      stops.append(b); return sw;
    });
    const blend = blendOf(now.pal), send = () => { card._wlPal = {id: blend, t: Date.now()}; card._wlSend(work.map(x => x.slice()), blend); };
    const set = () => {
      work[i] = hsv(at[0], at[1], at[2]); card._wlHsv = {i, rgb: String(work[i]), hsv: at.slice()};
      sws[i].style.setProperty("--c", rgbCss(work[i]));
      strip.classList.remove(C("wlv")); for (const d of strip.children) d.classList.remove(C("wl0")); paint(strip, work, blend);
    };
    const wh = wheel(card, i, at, (h, s) => { at[0] = h; at[1] = s; set(); }, send);
    let r = null;
    r = toneRow("Brightness of this colour", fader({card, orient: "h", cls: "thin", key: "wl:val", value: Math.max(1, at[2]), min: 1, max: 100, lit: true, alwaysLit: true,
      label: `Colour ${i + 1} brightness`, live: send, commit: send, onShow: (v, user) => { if (r) r.v.textContent = v + "%"; if (user) { at[2] = v; set(); } }}));
    r.v.textContent = Math.max(1, at[2]) + "%";
    const sel = ce("select", "wx-select"); sel.dataset.key = "wl:blend"; sel.setAttribute("aria-label", "Blend");
    for (const b of WLED_BLENDS) { const o = ce("option", null, b.name); o.value = String(b.id); sel.append(o); }
    sel.value = String(blend);
    sel.addEventListener("focus", () => { sel.dataset.drag = "1"; }); // an open list is never redrawn under the finger
    sel.addEventListener("blur", () => { delete sel.dataset.drag; });
    sel.addEventListener("change", () => { delete sel.dataset.drag; setPalette(card, wl, Number(sel.value), work); });
    const row = ce("div", "wx-row");
    row.append(sel, key("Save palette", null, () => panel(card, {kind: "newpal", name: ""}), {key: "wl:savepal"}));
    const side = ce("div", "wx-side"), tl = ce("div", "wx-val"); tl.append(r.t, r.f); side.append(tl, row);
    const two = ce("div", "wx-two"), left = ce("div", "wx-left"); left.append(stops, wh); two.append(left, side);
    return [two, now.custom ? note("Colours set by another app — pick one to take over.") : null].filter(Boolean);
  }
  function palView(card, wl, now) {
    const c = card._config, out = [], mine = card._wlPals();
    const grid = (label, tiles) => { const g = ce("div", "wx-grid wx-pals"); g.setAttribute("role", "group"); g.setAttribute("aria-label", label); g.append(...tiles); out.push(lab(label), g); };
    if (mine.length && wl.hasCmd) grid("Mine", mine.map((p, i) => tile({key: "wl:pal" + i, name: p.name, cols: p.col,
      run: () => { setPalette(card, wl, blendOf(now.pal), p.col.map(x => x.slice())); }, hold: () => panel(card, {kind: "pal", i, name: p.name})})));
    const names = Array.isArray(c.wled_palettes) && c.wled_palettes.length ? c.wled_palettes : WLED_PAL_DEFAULT;
    grid("WLED", names.map(n => WLED_PALS.indexOf(n)).filter(i => i >= 0).map(i => tile({key: "wl:p:" + WLED_PALS[i], name: WLED_PALS[i].replace(/^\*\s*/, ""),
      cols: palStops(i) || card._wlStops(), pressed: now.pal === i, run: () => setPalette(card, wl, i)})));
    out.push(note((mine.length ? "Hold one of yours to rename or delete it. " : "") + "Choose which WLED palettes show here in the card's settings."));
    return out;
  }
  function whiteView(card, wl, s) {
    const c = card._config, a = s.attributes, ct = (a.supported_color_modes || []).includes("color_temp");
    const lo = a.min_color_temp_kelvin || 2000, hi = a.max_color_temp_kelvin || 6500;
    const g = ce("div", "wx-grid"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Whites");
    for (const w of Array.isArray(c.whites) && c.whites.length ? c.whites : WLED_WHITES) {
      const k = Math.max(lo, Math.min(hi, Number(w.kelvin) || 2700)), rgb = whiteOf(k);
      g.append(tile({key: "wl:w" + k, name: w.name, sub: `${k} K`, cols: [rgb], aria: `${w.name} white, ${k} K`, run: () => {
        card._wlFx = {name: "Solid", t: Date.now()};
        if (ct || !wl.hasCmd) jamCall(card, card._hass, "light", "turn_on", {entity_id: c.entity, color_temp_kelvin: k, ...(a.effect ? {effect: "Solid"} : {})});
        else card._wlApplyLook({col: [rgb, rgb, rgb], pal: 0, fx: 0});
        fillPop(card);
      }}));
    }
    return [g];
  }
  function colourTab(card, wl, s, now, strip) {
    const mode = card._wlMode || "mine", seg = ce("div", "wx-seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Colour source");
    for (const [k, t] of [["mine", "My colours"], ["pal", "Palettes"], ["white", "Whites"]])
      seg.append(key(t, null, () => { card._wlMode = k; fillPop(card); }, {key: "wl:mode:" + k, pressed: mode === k}));
    return [seg, ...(mode === "pal" ? palView(card, wl, now) : mode === "white" ? whiteView(card, wl, s) : mineView(card, wl, now, strip))];
  }

  /* ---------- Animation ---------- */
  function animTab(card, wl, now) {
    const c = card._config, out = [], g = ce("div", "wx-grid wx-fx"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Animations");
    const names = Array.isArray(c.wled_effects) && c.wled_effects.length ? c.wled_effects : WLED_FX_DEFAULT, has = new Set(now.list);
    for (const n of names.filter(x => has.has(x))) g.append(tile({key: "wl:e:" + n, name: n, pressed: now.run ? lc(now.run) === lc(n) : false, run: () => {
      card._wlFx = {name: n, t: Date.now()}; jamCall(card, card._hass, "light", "turn_on", {entity_id: c.entity, effect: n}); card._wlUnfreeze(); fillPop(card);
    }}));
    if (now.run) out.push(note("Now running: " + now.run));
    out.push(g);
    for (const [k, id, name] of [["speed", wl.speed, "Speed"], ["intensity", wl.intensity, "Intensity"]]) {
      const v0 = now[k];
      if (!id || v0 == null) continue;
      const n = stateObj(card._hass, id), attr = (x, d) => (n && isFinite(Number(n.attributes[x])) ? Number(n.attributes[x]) : d);
      const send = v => { card._wlNums = Object.assign({}, card._wlNums, {[k]: {v, t: Date.now()}}); jamCall(card, card._hass, "number", "set_value", {entity_id: id, value: v}); };
      let r = null;
      r = toneRow(name, fader({card, orient: "h", cls: "thin", key: "wl:" + k, value: v0, min: attr("min", 0), max: attr("max", 255), lit: true, alwaysLit: true, step: 5, page: 25,
        label: name, text: v => String(v), capText: v => String(v), live: send, commit: send, onShow: v => { if (r) r.v.textContent = String(v); }}));
      r.v.textContent = String(v0);
      const one = ce("div", "wx-val"); one.append(r.t, r.f); out.push(one);
    }
    out.push(note("Choose which animations show here in the card's settings."));
    return out;
  }

  /* ---------- the name panel (save a look / palette, rename, delete): in place of the middle and the footer ---------- */
  function namePanel(card, p) {
    const box = ce("div", "wx-panel");
    const title = {newlook: "Save this look", look: "Rename this look", newpal: "Save this palette", pal: "Rename this palette"}[p.kind];
    const help = {newlook: "Keeps the colours, blend, animation, speed, intensity and brightness.", newpal: "Keeps the three colours. It shows under Palettes, in Mine."}[p.kind];
    const q = ce("input", "wx-input"); q.type = "text"; q.maxLength = 32; q.value = p.name; q.placeholder = "Name"; q.setAttribute("aria-label", "Name");
    q.dataset.key = "wl:name"; q.autocomplete = "off";
    const close = () => { delete q.dataset.drag; card._wlEdit = false; panel(card, null); };
    const save = () => {
      const name = q.value.trim();
      if (!name) { q.focus(); return; }
      if (p.kind === "newlook") card._wlSaveLook(name);
      else if (p.kind === "look") card._wlRenameLook(p.i, name);
      else if (p.kind === "newpal") card._wlSavePal(name);
      else card._wlRenamePal(p.i, name);
      close();
    };
    q.addEventListener("focus", () => { q.dataset.drag = "1"; }); // never redrawn while typing
    q.addEventListener("blur", () => { delete q.dataset.drag; });
    q.addEventListener("input", () => { p.name = q.value; });
    q.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") save(); });
    const keys = ce("div", "wx-row");
    keys.append(key("Cancel", null, close, {key: "wl:cancel"}), key("Save", null, save, {key: "wl:ok", cls: "or"}));
    box.append(lab(title), q, ...(help ? [note(help)] : []), keys);
    if (p.kind === "look" || p.kind === "pal") box.append(key("Delete", null, () => { if (p.kind === "look") card._wlDeleteLook(p.i); else card._wlDeletePal(p.i); close(); }, {key: "wl:del", cls: "red"}));
    return box;
  }

  /* parts = {bright (the Strip block or null), autos (the automations block or null)} */
  function body(card, root, s, wl, parts) {
    const now = read(card, wl, s), on = s.state === "on", tab = card._wlTab || "looks";
    const top = ce("div", "wx-top"), mid = ce("div", "wx-mid"), foot = ce("div", "wx-foot");
    mid.dataset.scroll = "mid:" + tab + ":" + (card._wlMode || "mine");
    const col = card._wlStops(), pal = now.pal == null ? 4 : now.pal, moving = now.moving && motionOn();
    const strip = ce("div", "wls" + (moving ? " wmv" : "") + (on ? "" : " woff"));
    strip.setAttribute("role", "img"); strip.setAttribute("aria-label", "Strip preview");
    for (let i = 0; i < LEDS; i++) { const d = ce("i"); d.style.setProperty("--i", String(i)); strip.append(d); }
    paint(strip, col, pal);
    // the live frame stands in for the still preview; not while a colour is dragged or just sent (frames lag the sends)
    card._wlLiveDraw = () => {
      const hex = card._wlLiveLeds(), hd = card._wlHeld;
      if (hex && !card._cmDrag && !(hd && Date.now() - hd.t < PICK)) livePaint(strip, hex);
      else if (strip.classList.contains(C("wlv"))) { strip.classList.remove(C("wlv")); for (const d of strip.children) d.classList.remove(C("wl0")); paint(strip, col, pal); }
    };
    card._wlLiveDraw();
    const tabs = ce("div", "wtabs"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Show");
    for (const [k, t] of [["looks", "My looks"], ["colour", "Colour"], ["anim", "Animation"]])
      tabs.append(key(t, null, () => { card._wlTab = k; card._wlPanel = null; card._wlEdit = false; fillPop(card); }, {key: "wl:tab:" + k, pressed: tab === k}));
    top.append(...[parts.bright, strip, tabs].filter(Boolean));
    if (card._wlPanel) mid.append(namePanel(card, card._wlPanel));
    else {
      mid.append(...(tab === "colour" ? colourTab(card, wl, s, now, strip) : tab === "anim" ? animTab(card, wl, now) : looksTab(card, wl, now, parts.autos)));
      if (wl.hasCmd) foot.append(key("Save this look", null, () => panel(card, {kind: "newlook", name: ""}), {key: "wl:save", cls: "or", disabled: !on}));
      if (now.run && wl.hasCmd) foot.append(key("Stop", null, () => { card._wlFx = null; card._wlSend(card._wlStops(), now.pal ?? 4, true); fillPop(card); }, {key: "wl:still", aria: "Stop the animation, show still colours"}));
    }
    root.append(top, mid, foot);
  }
  return {body, read};
}
