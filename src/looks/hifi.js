/* Look pack: Calm ("Jam Calm", 2026-11-06). The calm-instrument look of Jam Design pass 6 + 7 (jam-design
   mockups/pass7/home-assistant.html on top of mockups/pass6/home-assistant.html; HANDOFF.md, Isaac: "This design looks much
   better!" and "Try to replicate their cards as faithfully as you can"). Callsheet paper and navy, Jost words + IBM Plex
   Mono labels and numbers, flat panels with hairline edges and soft corners, no shadows or glow, one orange per screen (the
   thing to do now: Pause where something plays, Lock by day), red = alert, state = colour + shape + word.
   Unlike the other packs (a skin over the cards' DOM), Calm draws the cards it knows in the mockup's own layouts through the
   whole-card look hook `render` (core): jam-light (name row + rocker or small switch + vertical fader), jam-tile /
   jam-button on switches (name row + POWER + small switch), jam-fan (the purifier: grille, seven-segment readout, small
   switch, speed keys), jam-scenes (pills), jam-house (the house strip), jam-heading (room head), jam-tv (TV card + TV /
   Source pop-up + the round 5 remote pop-up), jam-speaker (grille face + fader + speaker pop-up with group or split),
   jam-media compact (the PC row) and jam-kiosk (clock, door, three keys; full-screen sheets that never scroll). Any other
   card renders as usual under the pack CSS. Every other look renders exactly as before (Poster's render hook is false).
   Tokens: tokens/looks/calm.mjs (theme "Jam Calm"). Fonts: Jost (bundled, plus a URL face for weight 300: the kiosk clock
   and big temperatures) and IBM Plex Mono 400 / 500 / 600 (IBM's own Latin1 woff2 files, unmodified, SIL OFL 1.1 with the
   Reserved Font Name "Plex": dist/fonts/OFL-IBMPlexMono.txt).
   Faders (Isaac: "the faders ... have been needing serious work"): a flat groove with a hairline, the fill in the lamp's
   own colour (cream for volume), a flat cap with a 1.5px ink rim; the number shows on the cap while dragging (always on
   kiosks). Drag anywhere on the track (the cap jumps to the finger), arrow keys / Page keys / Home / End; the value shows at
   once, the entity follows at most every 300 ms while dragging and once more on release (no flood of calls); a card does
   not redraw under a drag (its state update waits for the release). */
(() => {
  const MONO = '"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace';
  /* Calm's own class names carry a "c-" prefix in the DOM and the CSS (the cards' own sheets stay adopted next to the pack,
     and their .k / .dock / .lc / .src ... must never reach a Calm node). C("a b") -> "c-a c-b"; ce = el with C. */
  const CM_NAMES = new Set("msl mch msel mpk mdt moff mdead mnm chp prs prow hsr thin lpop wtabs wgc wsw tvc mhint nosel cont hum hband hflt htc htv hv hgr hgf hrow acc tank kart kroom krt krk kmus kmus2 kmid kmrow klib kmsub kall kml kmroot kmtabs kmtab kmmain kbon kmgrid kmbar kmq kmfield kmph kmcaret kmkb kmkr kmkey kmwide kmspace kmgo kmt kmtp kmtx kmmore kmhit kmmenu kmmbox kmmh kmmsg kmtoast kmcount kmpg kmhome kmon kmont kmonk kmtop kmside kmp3 kmp kmpidle kmpcov kmpa kmpi kmpt kmpk kmpv kmpn kmpb kmsk kmz kmzs kmzs1 kmzh kmzn kmzw kmzt kmzm kmzx kmzk kmzv kmzl kmzr xs swp half lt rds rd rv rs word spkl spn rms nohum rm rmc rmv rmn gph clim wxp wxn wxt wxw wxb wxc wxs wxd wxi wxf fd today fdn fbar fnow flo fhi fds attr fb fsep hfe pale tone tones tl tv tchip afc akeys al alert an aname appl asub away bh big blk cc cg chev chips3 clk clt cm cmb cmp conf cp cw d dash dis dock dpad dr dw dz echo engr f fl gh gr grille hf hs hue ic ind inp irlens k k2 k3 kalloff kcol kdoor kdt kh khome kio klock kmed kp2 kplace kspk kt ktop ktv l lab lc led lg lit lr lst mc mem mini msub mtitle nm note np o ofl ofx og okk on open or pb pcrow pd-off pd-on pn ppl prog pt ptag pwg pwr quiet r rc red nro rcmp rem remote rg rh rk rk3 rk4 rkey ro rock-off rock-on round rt s sc scn seam seg7 sg sm solo sq src srt static sum sumh swin swrow tab tg tp tx u vf vrow vsteps w warn wd wh wide xl yc wlg wls wmv woff wst wsk wsc wpk wsws wbl wbh wmore wpl wan wq wfv wfx wsp wsl wone wdis wnote wkp wled wpr wgh wrun wcus wlive wlh wlv wl0 wlon".split(" "));
  const C = s => String(s).split(/\s+/).filter(Boolean).map(n => (CM_NAMES.has(n) ? "c-" + n : n)).join(" ");
  const ce = (tag, cls, text) => el(tag, cls ? C(cls) : cls, text);
  const cmark = m => String(m).replace(/class="([^"]+)"/g, (x, k) => `class="${C(k)}"`);
  /* ---------- glyphs (the mockup's own drawings; static markup only, never entity data) ---------- */
  const IC = {pwr: '<path d="M8 2v6M4.5 4.5a5 5 0 1 0 7 0"/>',
    prev: '<path class="f" d="M3 2h2v12H3zM14 2v12L6 8z"/>', play: '<path class="f" d="M4 2l10 6-10 6z"/>', pause: '<path class="f" d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/>',
    next: '<path class="f" d="M11 2h2v12h-2zM2 2v12l8-6z"/>', rew: '<path class="f" d="M8 3v10L1 8zM15 3v10L8 8z"/>', ff: '<path class="f" d="M8 3v10l7-5zM1 3v10l7-5z"/>',
    home: '<path d="M2 8l6-5 6 5M4 7v6h8V7"/>', spk: '<rect x="3" y="1.5" width="10" height="13" rx="2"/><circle cx="8" cy="9.5" r="2.5"/><path d="M8 4.5h.01"/>',
    remote: '<rect x="5" y="1.5" width="6" height="13" rx="2"/><path d="M8 4.5h.01M8 8h.01"/>',
    grid: '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>',
    minus: '<path d="M3 8h10"/>', plus: '<path d="M3 8h10M8 3v10"/>', mute: '<path d="M2 6h3l4-3v10l-4-3H2zM11 6l4 4M15 6l-4 4"/>',
    back: '<path d="M6 4L2 8l4 4M2 8h9a3 3 0 0 1 0 6"/>', menu: '<path d="M3 4h10M3 8h10M3 12h10"/>',
    set: '<circle cx="8" cy="8" r="2.5"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>',
    moon: '<path d="M13 10.5A6 6 0 0 1 5.5 3a6 6 0 1 0 7.5 7.5z"/>', lock: '<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/>',
    kb: '<rect x="1.5" y="4" width="13" height="8" rx="1.5"/><path d="M4 7h.01M6.5 7h.01M9 7h.01M11.5 7h.01M5 9.5h6"/>',
    up: '<path class="f" d="M8 3l6 8H2z"/>', down: '<path class="f" d="M8 13L2 5h12z"/>', left: '<path class="f" d="M3 8l8-6v12z"/>', right: '<path class="f" d="M13 8L5 2v12z"/>',
    lib: '<path d="M2.5 2.5v11M5.5 2.5v11M8.5 3l3.5 10.5"/>',
    spks: '<rect x="6" y="2" width="8.5" height="12.5" rx="1.5"/><circle cx="10.25" cy="10" r="2"/><path d="M10.25 5h.01M3.5 12.5V4A1.5 1.5 0 0 1 5 2.5"/>', // mdi:speaker-multiple, in line
    more: '<circle class="f" cx="3" cy="8" r="1.7"/><circle class="f" cx="8" cy="8" r="1.7"/><circle class="f" cx="13" cy="8" r="1.7"/>',
    shuffle: '<path d="M1.5 4.5h3l6 7h4M1.5 11.5h3l6-7h4M12.5 2.5l2 2-2 2M12.5 9.5l2 2-2 2"/>',
    heart: '<path d="M8 13.5S2 10 2 6.2A3 3 0 0 1 8 5a3 3 0 0 1 6 1.2C14 10 8 13.5 8 13.5z"/>',
    heartOn: '<path class="f" d="M8 13.5S2 10 2 6.2A3 3 0 0 1 8 5a3 3 0 0 1 6 1.2C14 10 8 13.5 8 13.5z"/>',
    skip: '<path class="f" d="M3 3l7 5-7 5z"/><path d="M12.5 3v10"/>'};
  const OG = {tree: '<path d="M15 4l7 9h-4l5 7H7l5-7H8z"/><path d="M15 20v6"/>',
    fan: '<circle cx="15" cy="13" r="2"/><path d="M15 11c0-4 1.5-6.5 4-6.5s2.5 4-4 6.5zM17 13c4 0 6.5 1.5 6.5 4s-4 2.5-6.5-4zM15 15c0 4-1.5 6.5-4 6.5s-2.5-4 4-6.5zM13 13c-4 0-6.5-1.5-6.5-4s4-2.5 6.5 4z"/><path d="M15 21v5M11 26h19"/>',
    tv: '<rect x="3" y="6" width="24" height="15" rx="2"/><path d="M11 25h8M15 21v4"/>', spk: '<rect x="8" y="3" width="14" height="24" rx="3"/><circle cx="15" cy="17" r="4.5"/><path d="M15 8h.01"/>',
    pc: '<rect x="4" y="5" width="22" height="14" rx="2"/><path d="M10 25h10M15 19v6"/>', air: '<rect x="7" y="3" width="16" height="24" rx="3"/><path d="M11 8h8M11 11h8M11 14h8"/><circle cx="15" cy="21" r="2.5"/>',
    off: '<path d="M15 4v9"/><path d="M9.3 8.2a9 9 0 1 0 11.4 0"/>', plug: '<path d="M11 4v6M19 4v6M8 10h14v5a7 7 0 0 1-14 0zM15 22v5"/>',
    drop: '<path d="M15 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z"/>', auto: '<circle cx="15" cy="15" r="10"/><path d="M15 9v6l4 3"/>'};
  OG.fan = OG.fan.replace("M11 26h19", "M11 26h8");
  const LGL = {floor: '<path class="s" d="M10 4h10l3 9H7z"/><path class="o" d="M15 13v13M10 26h10"/>',
    table: '<path class="s" d="M9 6h12l3 9H6z"/><path class="o" d="M13 15h4v7h-4zM9 25h12"/>',
    strip: '<rect class="s" x="3" y="12" width="24" height="7" rx="3.5"/><path class="o" d="M7 22v3M23 22v3"/>',
    pendant: '<path class="o" d="M15 2v8"/><path class="s" d="M6 20a9 9 0 0 1 18 0z"/><path class="o" d="M12 23h6"/>',
    bulb: '<path class="s" d="M15 4a7 7 0 0 1 4 12.7V19h-8v-2.3A7 7 0 0 1 15 4z"/><path class="o" d="M11.5 22h7M12.5 25h5"/>',
    string: '<path class="o" d="M2 8c6 6 20 6 26 0"/><circle class="s" cx="7" cy="14" r="3"/><circle class="s" cx="15" cy="16" r="3"/><circle class="s" cx="23" cy="14" r="3"/>',
    lantern: '<path class="o" d="M4 6h6v18H4zM10 10h3"/><rect class="s" x="13" y="7" width="11" height="15" rx="2"/><path class="o" d="M18.5 4v3"/>'};
  const svg = (inner, cls, vb) => { const s = ce("span");
    s.innerHTML = `<svg class="${C("cg" + (cls ? " " + cls : ""))}" viewBox="0 0 ${vb || 16} ${vb || 16}" aria-hidden="true" focusable="false">${cmark(inner)}</svg>`; return s.firstChild; }; // static markup
  const ic = (name, cls) => svg(IC[name] || "", "ic" + (cls ? " " + cls : ""), 16);
  const og = (name, cls) => svg(OG[name] || OG.plug, "og" + (cls ? " " + cls : ""), 30);
  const lamp = (kind, on, color) => { const g = svg(LGL[kind] || LGL.table, "lg" + (on ? " on" : ""), 30); if (color) g.style.setProperty("--lc", color); return g; };

  /* ---------- colour helpers ---------- */
  const hex = c => "#" + c.slice(0, 3).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  function oklab(c) {
    const [r, g, b] = c.map(lin);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b),
      s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  }
  const okd = (x, y) => { const A = oklab(x), B = oklab(y); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
  const ORANGES = [[236, 124, 34], [240, 138, 44]], CREAM = [243, 230, 200];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  /* A lamp colour as drawn (mockup "guard"): pulled towards cream until it stands >= .15 (OKLab) from the control orange,
     so a lamp never reads as "the one thing to do". Whites (colour temperature) use the mockup's white swatches. */
  const WHITES = [[2200, [244, 202, 138]], [2700, [244, 216, 164]], [3500, [242, 228, 198]], [4000, [239, 235, 225]], [5000, [219, 230, 249]]];
  function whiteOf(k) {
    k = Number(k) || 2700;
    if (k <= WHITES[0][0]) return WHITES[0][1];
    for (let i = 1; i < WHITES.length; i++) if (k <= WHITES[i][0]) { const [k0, a] = WHITES[i - 1], [k1, b] = WHITES[i]; return mix(a, b, (k - k0) / (k1 - k0)); }
    return WHITES[WHITES.length - 1][1];
  }
  function guard(c) {
    let x = c;
    for (let t = 0; t <= 1.0001; t += .05) { x = mix(c, CREAM, t); if (Math.min(...ORANGES.map(o => okd(x, o))) >= .15) break; }
    return x;
  }
  /* The lamp's drawn colour [r,g,b] for a light state (null = cream: on without a colour). */
  function lampRgb(s) {
    const a = (s && s.attributes) || {};
    if (a.color_mode === "color_temp" && a.color_temp_kelvin) return whiteOf(a.color_temp_kelvin);
    const f = fullRgb(lightRgb(s));
    if (!f) return a.color_temp_kelvin ? whiteOf(a.color_temp_kelvin) : null;
    return guard(f);
  }
  /* Night palette at node: the theme's --jam-mode token (1.0.1; never HA's dark-mode flag), else (a theme from before 1.0.1)
     from the card face: the dark palette is a dark panel. */
  function isNight(node) {
    const m = jamMode(node);
    if (m) return m === "night";
    try { const c = parseRgb(getComputedStyle(node).getPropertyValue("--jam-slab").trim()); return !!c && luminance(c) < .3; } catch (e) { return false; }
  }
  const cssRgb = c => (c ? rgbCss(c) : "var(--ccream)");

  /* ---------- words ---------- */
  const lc = s => String(s || "").toLowerCase();
  function clock(d, h) {
    const f = typeof jamWxTime === "function" ? jamWxTime(h) : {h12: true};
    const hh = d.getHours(), mm = String(d.getMinutes()).padStart(2, "0");
    return f.h12 ? `${hh % 12 || 12}:${mm} ${hh < 12 ? "am" : "pm"}` : `${String(hh).padStart(2, "0")}:${mm}`;
  }
  /* "since 9:12 am" / "since yesterday" / "since Monday" for an entity's last change. */
  function since(s, h) {
    const t = s && Date.parse(s.last_changed || "");
    if (!t) return "";
    const d = new Date(t), now = new Date(), day = 864e5, d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (t >= d0) return clock(d, h);
    if (t >= d0 - day) return "yesterday";
    if (t >= d0 - 6 * day) { try { return d.toLocaleDateString((h && h.language) || undefined, {weekday: "long"}); } catch (e) { return d.toDateString(); } }
    try { return d.toLocaleDateString((h && h.language) || undefined, {month: "short", day: "numeric"}); } catch (e) { return d.toDateString(); }
  }
  const dead = s => !s || UNAVAILABLE.has(s.state);
  /* A media player's phase (kiosk-music, live on Music Assistant 2.10, 2026-11-18): "playing" (playing / buffering),
     "paused" (paused, or idle with a title: MA reports a paused player as idle and keeps its track, position and cover;
     media_play resumes it) or "off" (unavailable / off / standby / idle with nothing loaded, e.g. after media_stop). */
  function mediaPhase(s) {
    if (dead(s)) return "off";
    if (s.state === "playing" || s.state === "buffering") return "playing";
    const t = (s.attributes || {}).media_title;
    return s.state === "paused" || (s.state === "idle" && t != null && String(t).trim() !== "") ? "paused" : "off";
  }
  /* Night for the door rule (round 5, conflict 12): sun.sun below the horizon, else 19:00-07:00. */
  function dark(h) {
    const sun = stateObj(h, "sun.sun");
    if (sun && !dead(sun)) return sun.state === "below_horizon";
    const hr = new Date().getHours(); return hr >= 19 || hr < 7;
  }
  function area(h, id) {
    const e = h && h.entities && h.entities[id];
    let a = e && e.area_id;
    if (!a && e && e.device_id && h.devices && h.devices[e.device_id]) a = h.devices[e.device_id].area_id;
    return a && h.areas && h.areas[a] ? h.areas[a].name : "";
  }

  /* ---------- parts ---------- */
  /* Flat key (.k): label + optional glyph (left); cls: "or" (the one action), "red" (alert), "wide", "big", "ic" (glyph only). */
  function key(label, glyph, run, o = {}) {
    const b = ce("button", "k" + (o.cls ? " " + o.cls : ""));
    b.type = "button";
    if (glyph) b.append(ic(glyph));
    if (label) b.append(ce("span", "kl", label));
    if (o.aria || !label) b.setAttribute("aria-label", o.aria || label || glyph);
    if (o.pressed != null) b.setAttribute("aria-pressed", String(!!o.pressed));
    if (o.key) b.dataset.key = o.key;
    if (o.disabled) b.disabled = true;
    if (run) b.addEventListener("click", e => { e.stopPropagation(); run(e); });
    return b;
  }
  /* The name row of every card: symbol, name, state word, › (a button when it opens something). */
  function nameRow({glyph, name, word, wordCls, open, label}) {
    const r = ce(open ? "button" : "div", "pn" + (open ? "" : " static"));
    if (open) { r.type = "button"; r.setAttribute("aria-label", label || name); r.addEventListener("click", e => { e.stopPropagation(); open(); }); }
    const t = ce("span", "pt");
    t.append(ce("span", "nm", name));
    if (word) t.append(ce("span", "wd" + (wordCls ? " " + wordCls : ""), word));
    r.append(glyph || ce("span"), t);
    const ch = ce("span", "chev", open ? "›" : ""); ch.setAttribute("aria-hidden", "true"); r.append(ch);
    return r;
  }
  const lab = (t, cls) => ce("span", "lab" + (cls ? " " + cls : ""), t);
  function blk(label, ...kids) { const b = ce("div", "blk"); if (label) b.append(typeof label === "string" ? lab(label) : label); b.append(...kids.filter(Boolean)); return b; }
  function ind(shape, on, color) { const i = ce("i", "ind " + shape + (on ? " on" : "")); i.setAttribute("aria-hidden", "true"); if (color) i.style.setProperty("--c", color); return i; }

  /* Seven-segment readout (the purifier and dehumidifier only), the mockup's own drawing. */
  const SEGS = {0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", "-": "g", " ": ""};
  function seg7(str, label) {
    const dw = 12, dh = 22, g = 4, t = 2.8, q = .7;
    const hs = (x, y, L) => `${x},${y} ${x + t / 2},${y - t / 2} ${x + L - t / 2},${y - t / 2} ${x + L},${y} ${x + L - t / 2},${y + t / 2} ${x + t / 2},${y + t / 2}`;
    const vs = (x, y, L) => `${x},${y} ${x + t / 2},${y + t / 2} ${x + t / 2},${y + L - t / 2} ${x},${y + L} ${x - t / 2},${y + L - t / 2} ${x - t / 2},${y + t / 2}`;
    let x = 2, out = "";
    for (const ch of String(str)) {
      const on = SEGS[ch] || "", P = {a: hs(x + q, 2 + t / 2, dw - 2 * q), g: hs(x + q, 2 + dh / 2, dw - 2 * q), d: hs(x + q, 2 + dh - t / 2, dw - 2 * q),
        f: vs(x + t / 2, 2 + q, dh / 2 - 2 * q), b: vs(x + dw - t / 2, 2 + q, dh / 2 - 2 * q), e: vs(x + t / 2, 2 + dh / 2 + q, dh / 2 - 2 * q), c: vs(x + dw - t / 2, 2 + dh / 2 + q, dh / 2 - 2 * q)};
      for (const k in P) out += `<polygon class="sg${on.includes(k) ? " on" : ""}" points="${P[k]}"/>`;
      x += dw + g;
    }
    const s = ce("span", "seg7"); s.setAttribute("role", "img"); s.setAttribute("aria-label", label || String(str).trim() || "blank");
    s.innerHTML = `<svg viewBox="0 0 ${x} 26" aria-hidden="true"><g transform="skewX(-6)">${cmark(out)}</g></svg>`; // digits / dashes only
    return s;
  }
  function grille(on) { const g = ce("span", "gr"); g.setAttribute("aria-hidden", "true"); for (let i = 0; i < 16; i++) g.append(ce("i", on && i === 5 ? "on" : "")); return g; }
  /* Lit power symbol (status: green-ink while on, dim while off). */
  function pwrGlyph(on, size) { const g = ic("pwr", "pwg" + (on ? " on" : "")); if (size) g.style.width = g.style.height = size + "px"; return g; }

  /* ---------- the fader (vertical: a light's brightness; horizontal: volume, pop-up brightness, the colour sliders) ----------
     o: {card, orient "v" | "h", value, min (0), max (100), lit (fill shown), color (fill css), cls ("big" | "sm" | "quiet" |
         "tone"), label, key (data-key: focus survives a pop-up refill), step (arrow keys, 5), page (Page keys, 10), thumb (px:
         the cap's width, so the cap's centre follows the finger; 0 = the track's edge), live(v) (called at most every 300 ms
         while dragging), commit(v) (on release / keys), text(v) (aria-valuetext), capText(v), onShow(v, user), disabled}.
         The card's _cmDrag flag holds its redraws while the pointer is down. */
  function fader(o) {
    const lo = Number(o.min) || 0, hi = o.max != null ? Number(o.max) : 100, span = hi - lo || 1;
    const clamp = v => Math.max(lo, Math.min(hi, Math.round(v)));
    const v0 = clamp(Number(o.value) || 0);
    const f = ce("div", (o.orient === "v" ? "vf" : "hf") + (o.cls ? " " + o.cls : "") + (o.lit ? " lit" : "") + (o.pale ? " pale" : ""));
    const fl = ce("i", "fl"), cp = ce("i", "cp"), b = ce("b", "num");
    cp.append(b); f.append(fl, cp);
    if (o.color) f.style.setProperty("--lc", o.color);
    if (o.key) f.dataset.key = o.key;
    if (o.disabled) { f.classList.add(C("dis")); f.setAttribute("aria-disabled", "true"); f.setAttribute("role", "slider"); f.setAttribute("aria-label", o.label || "Level"); return f; }
    f.tabIndex = 0; f.setAttribute("role", "slider"); f.setAttribute("aria-label", o.label || "Level");
    f.setAttribute("aria-valuemin", String(lo)); f.setAttribute("aria-valuemax", String(hi));
    if (o.orient === "v") f.setAttribute("aria-orientation", "vertical");
    let cur = v0, sent = v0, timer = null, last = 0;
    const show = (v, user) => {
      cur = clamp(v);
      f.style.setProperty("--vn", String((cur - lo) / span));
      f.setAttribute("aria-valuenow", String(cur)); f.setAttribute("aria-valuetext", o.text ? o.text(cur) : cur + "%");
      b.textContent = o.capText ? o.capText(cur) : cur ? String(cur) : "Off";
      f.classList.toggle(C("lit"), !!o.alwaysLit || cur > 0);
      if (o.onShow) o.onShow(cur, !!user);
    };
    show(v0);
    const at = e => {
      const r = f.getBoundingClientRect(), t = Number(o.thumb) || 0;
      const q = o.orient === "v" ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left - t / 2) / Math.max(1, r.width - t);
      return lo + Math.max(0, Math.min(1, q)) * span;
    };
    const flush = () => { clearTimeout(timer); timer = null; if (cur !== sent) { sent = cur; last = Date.now(); if (o.live) o.live(cur); } };
    const throttle = () => {
      if (!o.live) return;
      const wait = 300 - (Date.now() - last);
      if (wait <= 0) flush(); else if (!timer) timer = setTimeout(flush, wait);
    };
    const end = () => {
      if (!f.dataset.drag) return;
      delete f.dataset.drag; clearTimeout(timer); timer = null;
      if (cur !== sent || !o.live) { sent = cur; if (o.commit) o.commit(cur); }
      if (o.card) { o.card._cmDrag = false; if (o.card._cmPending) { o.card._cmPending = false; Promise.resolve().then(() => cmRedraw(o.card)); } }
    };
    f.addEventListener("pointerdown", e => {
      if (e.button) return;
      e.stopPropagation(); e.preventDefault();
      try { f.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
      f.dataset.drag = "1"; if (o.card) o.card._cmDrag = true;
      show(at(e), true); throttle();
    });
    f.addEventListener("pointermove", e => { if (!f.dataset.drag) return; show(at(e), true); throttle(); });
    f.addEventListener("pointerup", e => { if (f.dataset.drag) show(at(e), true); end(); });
    f.addEventListener("pointercancel", end);
    f.addEventListener("lostpointercapture", end);
    f.addEventListener("click", e => e.stopPropagation());
    let kt = null;
    f.addEventListener("keydown", e => {
      const st = o.step || 5, pg = o.page || 10, d = {ArrowUp: st, ArrowRight: st, ArrowDown: -st, ArrowLeft: -st, PageUp: pg, PageDown: -pg}[e.key];
      let v = null;
      if (d) v = cur + d; else if (e.key === "Home") v = lo; else if (e.key === "End") v = hi;
      if (v === null) return;
      e.preventDefault(); e.stopPropagation();
      show(v, true);
      // keys: the value shows at once; the call goes 250 ms after the last press (one call per burst)
      clearTimeout(kt); kt = setTimeout(() => { kt = null; if (cur !== sent) { sent = cur; (o.commit || o.live)(cur); } }, 250);
    });
    // 1.9.1: a live value from outside (the Jamfin tick): shown and taken as the value, so the keys step from it; never
    // under a drag or a pending key burst
    f.jamSet = v => { if (f.dataset.drag || kt) return; show(v); sent = cur; };
    return f;
  }
  /* A card's state update while its fader is held waits for the release (cmRedraw then draws the latest state). */
  function cmRedraw(card) { if (!card || !card.isConnected || !card._config || !card._hass) return; card._sig = null; card._render(false); }

  /* The rocker (branch paddle-off, Isaac: "I prefer the binary on off symbols to the words", "It should just look like it's
     rocking between on and off"): one object, ON = the I half pressed in, OFF = the O half pressed in; the lamp's colour as
     a thin band on the pressed I half. Tones (1.1.0, Isaac: "when I toggle in either direction it makes it darker I prefer the
     lighter shade"): CSS only, one source of truth (.c-rk in CALM_CSS): raised = the card panel, pressed = the pressed-paper
     tone by day (slab3, the light warm beige) and the key tone by night (slab2; never near-black), the halves split by a hairline
     and a 3px shading edge on the raised half's pivot side. Until 1.0.1 a card drawn in the page (a toggle redraws it)
     worked out a much darker pressed tone (3.2:1) from --slab / --fg, one drawn before attach kept these. data-pd = day /
     night from the theme's --jam-mode (the night tone keys on it). */
  function rocker(card, host, {name, on, offline, color, onToggle}) {
    const md = jamMode(host) || jamMode(card);
    let day = md ? md === "day" : null;
    if (day === null) { try { const c = parseRgb(getComputedStyle(host).getPropertyValue("--slab").trim()); day = !!c && luminance(c) > .35; } catch (e) { day = false; } }
    const r = ce("button", "rk"); r.type = "button"; r.dataset.key = "power"; r.dataset.pd = day ? "day" : "night";
    if (color) r.style.setProperty("--lc", color);
    const NS = "http://www.w3.org/2000/svg", sym = (tag, at) => { const s = document.createElementNS(NS, "svg"), e = document.createElementNS(NS, tag);
      s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "24"); s.setAttribute("height", "24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); // the CSS size wins; the attributes are its fallback
      for (const k in at) e.setAttribute(k, at[k]); s.append(e); return s; };
    const a = ce("i", "pd-on"), b = ce("i", "pd-off");
    a.append(sym("line", {x1: 12, y1: 2, x2: 12, y2: 22})); b.append(sym("circle", {cx: 12, cy: 12, r: 9}));
    r.append(a, b);
    if (offline) { r.disabled = true; r.setAttribute("aria-label", `${name} power, Offline`); r.title = "Offline"; }
    else { r.setAttribute("aria-pressed", String(!!on)); r.setAttribute("aria-label", `${name} power, ${on ? "On" : "Off"}`); r.title = on ? "On" : "Off"; }
    r.addEventListener("pointerdown", e => e.stopPropagation());
    r.addEventListener("click", e => {
      e.stopPropagation(); if (r.disabled) return;
      const next = r.getAttribute("aria-pressed") !== "true";
      r.setAttribute("aria-pressed", String(next)); r.title = next ? "On" : "Off";
      if (motionOn()) oneShot(r, C(next ? "rock-on" : "rock-off"));
      onToggle(next);
    });
    return r;
  }

  /* ---------- pop-ups (openSheet with the Calm head: eyebrow, title, header keys, Close ×) ---------- */
  /* opts: {card, kicker, title, keys: [nodes], kiosk (centred two-column pop-up), wide (the kiosk remote), fill(body, api)}.
     The card keeps {api, fill} on _cmPop and refills it on each render while it is open. */
  function popup(card, o) {
    if (card._cmPop && card._cmPop.api.isOpen()) card._cmPop.api.close({silent: true});
    const api = openSheet({from: card, title: o.title, kicker: o.kicker, rule: false, flash: false, cls: C("cmp" + (o.kiosk ? " kio" : "") + (o.cls ? " " + o.cls : "")),
      headerActions: o.keys || [], onClose: () => { if (card._cmPop && card._cmPop.api === api) card._cmPop = null; if (o.onClose) o.onClose(); }});
    api.pop.toggleAttribute("data-n", isNight(api.root));
    const pop = {api, fill: o.fill, keys: o.keys, refresh: o.refresh, live: !!o.live}; // live: the card refills it on each render
    card._cmPop = pop;
    lookHold(card, () => { if (api.isOpen()) api.close({silent: true}); }); // the card leaves the page: its pop-up goes too
    fillPop(card);
    return api;
  }
  function fillPop(card) {
    const p = card._cmPop;
    if (!p || !p.api.isOpen()) return;
    const body = p.api.body, scroll = body.scrollTop, act = deepActive(), k = act && act.dataset ? act.dataset.key : null;
    if (body.querySelector("[data-drag]")) return; // never under a finger
    body.textContent = "";
    if (p.refresh) p.refresh(p);
    p.fill(body, p.api);
    body.scrollTop = scroll;
    if (k) { const n = body.querySelector(`[data-key="${CSS.escape(k)}"]`); if (n) try { n.focus({preventScroll: true}); } catch (e) { /* ignore */ } }
  }

  /* =====================================================================================================================
     Cards
     ===================================================================================================================== */
  const R = {};
  /* Jamfin inside jam-tv (1.9.0): its parts are drawn in src/looks/hifi-tv-jamfin.js (used by R["jam-tv"], tvPop, tvKioskBody). */
  const JF = hifiTvJamfin({ce, key, lab, fader, clock});

  /* ---------- jam-light: name row, then the rocker (or the small switch) beside a vertical fader ---------- */
  function lampKind(c, name, group) {
    if (c.glyph && LGL[c.glyph]) return c.glyph;
    const n = lc(name);
    if (/strip|wled|\bled\b|tv light/.test(n)) return "strip";
    if (/fairy|string/.test(n)) return "string";
    if (/ceiling|pendant|stove|sconce|boob/.test(n)) return "pendant";
    if (/car ?port|porch|garage|outside|lantern|patio/.test(n)) return "lantern";
    if (/bulb|closet|bedside/.test(n)) return "bulb";
    if (/floor|torch/.test(n) || group) return "floor";
    return "table";
  }
  function lightWord(card, s) {
    const c = card._config, ids = card._memberIds(s);
    if (dead(s)) return OFFLINE;
    const on = s.state === "on", kind = ids.length ? "Group" : c.preset_entity ? "WLED" : "";
    if (on && ids.length) {
      const k = ids.filter(id => { const m = stateObj(card._hass, id); return m && m.state === "on"; }).length;
      if (k > 0 && k < ids.length) return `${k} of ${ids.length} on`;
    }
    return (on ? "On" : "Off") + (kind ? " · " + kind : "");
  }
  R["jam-light"] = (card, b) => {
    const c = card._config, h = card._hass, s = stateObj(h, c.entity), name = card._name(), off = dead(s), on = !off && s.state === "on";
    const kio = c.size === "kiosk", pct = on ? lightPct(s) : 0, col = cssRgb(lampRgb(s));
    jamState(card, off ? "offline" : on ? "on" : "off");
    const root = ce("div", "cm cw lc" + (kio ? " kio" : "")); root.dataset.st = off ? "offline" : on ? "on" : "off";
    b.append(root);
    const kind = lampKind(c, name, card._memberIds(s).length > 0);
    root.append(nameRow({glyph: lamp(kind, on, col), name, word: lightWord(card, s), wordCls: off ? "al" : "",
      open: () => (off ? offlinePop(card, s, name, kind) : lightPop(card)), label: `${name}: ${off ? "offline, details" : "open light controls"}`}));
    if (off) {
      const note = ce("div", "ofx"); note.append(ce("span", "note", s ? `Can't be reached since ${since(s, h)}.` : "Not found in Home Assistant."));
      root.append(note); return true;
    }
    const pb = ce("div", "pb");
    const power = () => card._power();
    let ctl;
    if (c.switch === "toggle") {
      ctl = ce("div", "tg");
      const row = ce("div", "swrow"); row.append(lab("Power"), jamSwitch({on, label: `${name} power`, kind: "plug", accent: c.switch_accent, big: kio, onToggle: power}));
      ctl.append(row);
    } else ctl = rocker(card, b, {name, on, color: col, onToggle: power});
    pb.append(ctl);
    if (lightDims(s)) {
      // a near-white lamp on the paper groove (Clean / Daylight by day) gets a hairline round its fill, so the level still reads
      const lr = lampRgb(s) || CREAM, gr = parseRgb(getComputedStyle(b).getPropertyValue("--jam-groove").trim());
      const pale = !!gr && contrastRatio(lr, gr) < 1.1;
      pb.append(fader({card, orient: "v", value: pct, lit: on, color: col, pale, label: `${name} brightness`, cls: kio ? "" : "quiet", capText: v => (v ? String(v) : ""),
        live: v => card._setPct(c.entity, v), commit: v => card._setPct(c.entity, v)}));
    } else pb.classList.add(C("solo"));
    root.append(pb);
    if (card._cmPop) fillPop(card);
    return true;
  };
  function offlinePop(card, s, name, kind) {
    const h = card._hass, c = card._config;
    popup(card, {kicker: c.kicker || area(h, c.entity) || "Light", title: name, kiosk: c.size === "kiosk", fill: body => {
      const box = ce("div", "cw ofl");
      box.append(lamp(kind, false), ce("span", "mtitle", OFFLINE),
        ce("span", "note", `Can't be reached since ${since(s, h) || "a while"}. Check that its wall switch is on, then try again.`));
      const t = key("Try again", null, () => { jamCall(t, h, "homeassistant", "update_entity", {entity_id: c.entity}, "run"); }, {cls: "or big", key: "retry"});
      box.append(t); body.append(box);
    }});
  }
  /* Light pop-up (Isaac's review 2026-12-01): the member chips (a group), then one compact Presets block (the whites, 2 by
     default, or the WLED presets; your colours), Brightness, Temperature (the kelvin slider), Colour (hue + saturation),
     group members, automations (config `automations`). No power key in the header: the card face keeps its own power, a
     member chip's paddle switches that member. No "Turn off in" (2026-12-02; config timer_script is ignored). Kiosk: centred,
     two columns. Phone fit (2026-12-02, .c-lpop): every phone light pop-up shows whole without scrolling its body (360x720
     up): a 36px brightness / temperature / colour track (44px hit area), 12px block gaps, the whites and your colours in one
     wrapping row (44px colour squares), a small top gap and head on narrow screens; a WLED strip shows Presets and
     Brightness, then a Colour | Animation switch (card._wlTab, Colour on each open): Colour = Presets, Gradient (its stop
     keys a swatch + the number), Single colour (opening it folds the gradient into one closed row, and back); Animation = the
     effects, the grid and the palette list filling the height left and scrolling inside. Kiosk pop-ups keep their layout. */
  function lightPop(card) {
    const c = card._config, h = card._hass, name = card._name();
    card._loadColors();
    // the saved colours arrive from the user data a moment later: refill once they are in
    if (typeof LIGHT_COLORS_LOAD !== "undefined" && LIGHT_COLORS_LOAD) LIGHT_COLORS_LOAD.then(() => Promise.resolve().then(() => fillPop(card)));
    card._selReset(); // a group's pop-up opens with every member selected (never saved)
    const wled = !card._memberIds(stateObj(h, c.entity)).length && card._wled && card._wled();
    if (wled) card._wlStop = card._wlMore = card._wlOne = card._wlTab = null; // the WLED parts open closed, on Colour (never saved)
    popup(card, {kicker: lightKick(card, stateObj(h, c.entity)), title: name, keys: [], kiosk: c.size === "kiosk", cls: "lpop" + (wled ? " wled" : ""),
      fill: (body, api) => lightPopBody(card, body, api), onClose: () => { card._selReset(); card._wlLiveDraw = null; if (card._wlLiveSync) card._wlLiveSync(false); }});
  }
  /* The light pop-up's kicker: WLED / the place for a single light; the place + "All N lights" / "K of N selected" for a group. */
  function lightKick(card, s) {
    const c = card._config, ids = card._memberIds(s), place = c.kicker || card._area();
    if (!ids.length) return [c.preset_entity || (card._wled && card._wled()) ? "WLED" : "", place].filter(Boolean).join(" · ") || "Light";
    const k = card._selIds(s).length, n = ids.length;
    return [place, k === n ? (n === 1 ? "1 light" : `All ${n} lights`) : `${k} of ${n} selected`].filter(Boolean).join(" · ");
  }
  /* A member's name without the group's name in front ("Living room Floor Lamp" in "Living room" -> "Floor Lamp"). */
  function memName(card, id) {
    const h = card._hass, g = friendly(h, card._config.entity) || "";
    return friendly(h, id).replace(new RegExp("^" + g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s+", "i"), "");
  }
  /* Group member chips (2026-12-01): one per member; the colour dot (a hollow ring off, dashed offline) and the name select it
     for the brightness / white / colour controls; the small paddle at its right edge (the cards' I / O rocker, 44px, Isaac's
     review 2026-12-01) switches just that member. host = the pop-up body (day / night tones). */
  function memberChips(card, s, host) {
    const c = card._config, h = card._hass, ids = card._memberIds(s), sel = new Set(card._selIds(s));
    const row = ce("div", "msl"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Lights the controls change");
    const acc = c.accent && card._body ? getComputedStyle(card._body).getPropertyValue("--acc").trim() : "";
    if (acc) row.style.setProperty("--macc", acc); // the outline: the card's accent when its config sets one, else the ink
    for (const id of ids) {
      const m = stateObj(h, id), mOff = dead(m), mOn = !mOff && m.state === "on", picked = sel.has(id), nm = memName(card, id);
      const chip = ce("div", "mch" + (picked ? " msel" : ""));
      const pk = ce("button", "mpk"); pk.type = "button"; pk.dataset.key = "ms:" + id;
      pk.setAttribute("aria-pressed", String(picked)); pk.setAttribute("aria-label", `${nm}, ${mOff ? "offline" : mOn ? "on" : "off"}: change with the controls`);
      const dot = ce("i", "mdt" + (mOff ? " mdead" : mOn ? "" : " moff")); dot.setAttribute("aria-hidden", "true");
      if (mOn) dot.style.setProperty("--c", cssRgb(lampRgb(m)));
      pk.append(dot, ce("span", "mnm", nm));
      pk.addEventListener("click", e => {
        e.stopPropagation();
        card._selToggle(id, stateObj(card._hass, c.entity)); card._cmHs = card._cmCt = null; // the sliders follow the new selection
        fillPop(card);
      });
      // the paddle: the cards' rocker (I / O, the same two tones), shrunk to the chip; never changes the selection
      const pw = rocker(card, host, {name: nm, on: mOn, offline: mOff, color: mOn ? cssRgb(lampRgb(m)) : null, onToggle: () => {
        const cur = stateObj(card._hass, id); if (dead(cur)) return;
        jamCall(card, card._hass, "light", cur.state === "on" ? "turn_off" : "turn_on", {entity_id: id});
      }});
      pw.classList.add(C("chp")); pw.dataset.key = "mp:" + id;
      chip.append(pk, pw); row.append(chip);
    }
    return row;
  }
  function hueOf(rgb) {
    const [r, g, b] = rgb.map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (!d) return [0, 0];
    let hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh = Math.round(hh * 60); if (hh < 0) hh += 360;
    return [hh, Math.round(d / mx * 100)];
  }
  /* ---------- stepless colour sliders (Isaac 2026-11-08: "I want stepless hue and saturation sliders in the light popup menu") ----------
     Horizontal faders with the colour as the track (the track is the data, not decoration): Hue 0-360° over the spectrum at
     the current saturation (at least 30 %, so the hues stay legible near white), Saturation 0-100 % from white to the
     current hue, both full width (they replaced the 12-swatch strip); a light with colour temperature gets a stepless Temperature slider (its own block since 2026-12-01). A tall
     narrow cap (the colour stays visible under it), the name and the value (Plex Mono) on a line above, a live chip with the result.
     Calls go through the fader's throttle (at most one per 300 ms while dragging, the final value on release, one per key
     burst); the card holds the value it sent (_cmHs / _cmCt) for 2.5 s, so a late state from an earlier call never moves
     the cap back, and a light that is off turns on with the colour. */
  const HOLD_MS = 2500;
  const hsvRgb = (hh, ss) => { const s1 = ss / 100, f = n => { const k = (n + hh / 60) % 6; return 255 * (1 - s1 * Math.max(0, Math.min(k, 4 - k, 1))); };
    return [f(5), f(3), f(1)].map(Math.round); };
  const hueTrack = ss => `linear-gradient(90deg,${[0, 60, 120, 180, 240, 300, 360].map(x => rgbCss(hsvRgb(x, Math.max(30, ss)))).join(",")})`;
  const satTrack = hh => `linear-gradient(90deg,#fff,${rgbCss(hsvRgb(hh, 100))})`;
  function ctTrack(lo, hi) {
    const st = [];
    for (let i = 0; i <= 8; i++) st.push(rgbCss(whiteOf(lo + (hi - lo) * i / 8)));
    return `linear-gradient(90deg,${st.join(",")})`;
  }
  /* The light's colour now as [hue 0-360, saturation 0-100] (hs_color, else from rgb_color), or null. */
  function lightHs(s) {
    const a = (s && s.attributes) || {};
    if (Array.isArray(a.hs_color) && a.hs_color.length >= 2 && isFinite(a.hs_color[0])) return [Math.round(Number(a.hs_color[0])) % 361, Math.round(Number(a.hs_color[1]) || 0)];
    const f = fullRgb(a.rgb_color);
    return f ? hueOf(f) : null;
  }
  /* One slider: a line with the name and its value (Plex Mono), then the tone fader. */
  function toneRow(name, fd) {
    const t = ce("span", "tl"), v = ce("b", "tv num");
    t.append(lab(name), v);
    return {t, v, f: fd};
  }
  function toneSliders(card, s, set) {
    const held = card._cmHs, now = Date.now();
    const st = lightHs(s), [h0, s0] = held && (now - held.t < HOLD_MS || !st) ? [held.h, held.s] : st || [0, 0];
    const mix = {h: h0, s: s0};
    const box = ce("div", "tones hsr"), chip = ce("i", "tchip"); // hsr: the phone pop-up lays each name + value beside its track
    chip.setAttribute("aria-hidden", "true");
    let rows = null;
    const paint = () => {
      if (!rows) return;
      rows.h.f.style.setProperty("--trk", hueTrack(mix.s)); rows.s.f.style.setProperty("--trk", satTrack(mix.h));
      rows.h.v.textContent = mix.h + "°"; rows.s.v.textContent = mix.s + " %";
      chip.style.setProperty("--c", rgbCss(hsvRgb(mix.h, mix.s)));
    };
    const send = () => set({hs_color: [mix.h, mix.s]});
    const mk = (k, name, max, label, text) => toneRow(name, fader({card, orient: "h", cls: "tone", key: k, value: mix[k === "hue" ? "h" : "s"], max, step: 1, page: 10, thumb: 18,
      label, text, capText: () => "", live: send, commit: send,
      onShow: (v, user) => { mix[k === "hue" ? "h" : "s"] = v; if (user) card._cmHs = {h: mix.h, s: mix.s, t: Date.now()}; paint(); }}));
    const name = card._name();
    rows = {h: mk("hue", "Hue", 360, `${name} hue`, v => `${v} degrees`), s: mk("sat", "Saturation", 100, `${name} saturation`, v => `${v} percent`)};
    for (const r of [rows.h, rows.s]) box.append(r.t, r.f);
    paint();
    return {box, chip};
  }
  function ctSlider(card, s, set, lo, hi, head) {
    const a = s.attributes, held = card._cmCt, now = Date.now();
    const st = s.state === "on" && a.color_temp_kelvin ? Number(a.color_temp_kelvin) : null;
    const k0 = held && (now - held.t < HOLD_MS || !st) ? held.k : st || Math.round((lo + hi) / 2);
    const box = ce("div", "tones"), chip = ce("i", "tchip"), name = card._name();
    chip.setAttribute("aria-hidden", "true");
    let r = null;
    const paint = k => { if (!r) return; r.v.textContent = k + " K"; chip.style.setProperty("--c", rgbCss(whiteOf(k))); };
    const send = k => set({color_temp_kelvin: k});
    r = toneRow("Temperature", fader({card, orient: "h", cls: "tone", key: "ct", value: k0, min: lo, max: hi, step: 50, page: 500, thumb: 18,
      label: `${name} colour temperature`, text: v => `${v} kelvin`, capText: () => "", live: send, commit: send,
      onShow: (v, user) => { if (user) card._cmCt = {k: v, t: Date.now()}; paint(v); }}));
    r.f.style.setProperty("--trk", ctTrack(lo, hi));
    // head: the slider's line is its block's heading (the Temperature block, Isaac's review 2026-12-01): the value and the chip right
    if (head) { const vc = ce("span", "tvc"); vc.append(r.v, chip); r.t.append(vc); }
    box.append(r.t, r.f);
    paint(k0);
    return {box, chip};
  }
  const labChip = (name, chip) => { const hd = ce("div", "bh"); hd.append(lab(name), chip); return hd; };
  /* Selection maths for the pop-up (a single light = a selection of one): the kelvin every selected member that is on shows
     (null unless they all match), the colour they all show (null unless they all match), the kelvin range they share. */
  function selKelvin(ons) {
    const ks = ons.map(m => (m.attributes.color_mode === "color_temp" ? Number(m.attributes.color_temp_kelvin) : NaN));
    return ks.length && ks.every(k => k > 0 && Math.abs(k - ks[0]) <= 60) ? ks[0] : null;
  }
  function selColour(ons) {
    const cs = ons.map(m => (["color_temp", "white"].includes(m.attributes.color_mode) ? null : fullRgb(lightRgb(m))));
    return cs.length && cs.every(x => x && Math.hypot(...x.map((v, j) => v - cs[0][j])) < 20) ? cs[0] : null;
  }
  function selRange(sts, a) {
    const rng = (k, f) => { const v = sts.map(m => Number((m.attributes || {})[k])).filter(x => x > 0); return v.length ? f(...v) : Number(a[k]) || 0; };
    const lo = rng("min_color_temp_kelvin", Math.max) || 2000, hi = rng("max_color_temp_kelvin", Math.min) || 6500;
    return hi > lo ? [lo, hi] : [Number(a.min_color_temp_kelvin) || 2000, Number(a.max_color_temp_kelvin) || 6500];
  }
  /* ---------- WLED pop-up parts (2026-12-01): Gradient (the strip preview, three stops, Blend palettes, More palettes) and
     Animation (effect search + grid, Favourites, Speed / Intensity). The card (jam-light _wled / _wlStops / _wlSend) finds the
     sibling entities and sends WLED's JSON state through the HA command (rest_command.wled_json: HA's WLED light only sets
     colour 1). The strip preview: 44 LED dots, each one flat colour, the stops mixed in linear RGB the way the Blend palette
     spreads them; it shimmers gently while a moving effect runs (none with reduced motion). 1.7.0: while the Huey add-on
     streams the strip's real LEDs (jam-light _wlLive*), the dots show them and LIVE shows beside the Gradient label. ---------- */
  const WL_LEDS = 44, WL_HOLD = 2500, WL_PICK = 1500;
  const WL_BLENDS = ["* Color Gradient", "* Colors 1&2", "* Colors Only", "* Color 1"];
  const WL_BLEND_IDX = {"* Color 1": 2, "* Colors 1&2": 3, "* Color Gradient": 4, "* Colors Only": 5}; // WLED's own order, without a palette select
  const WL_FAVS = ["Solid", "Breathe", "Colorloop", "Rainbow", "Fire 2012", "Twinkle", "Aurora"];
  const unlin = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
  const mixLin = (a, b, t) => a.map((v, i) => Math.round(Math.max(0, Math.min(255, unlin(lin(v) * (1 - t) + lin(b[i]) * t)))));
  /* The 44 LED colours for the three stops under a Blend palette (any other palette: the three-stop gradient). */
  function wlLeds(col, blend) {
    const out = [];
    for (let i = 0; i < WL_LEDS; i++) {
      const x = i / (WL_LEDS - 1);
      out.push(blend === "* Color 1" ? col[0] : blend === "* Colors Only" ? col[Math.min(2, Math.floor(x * 3))]
        : blend === "* Colors 1&2" ? mixLin(col[0], col[1], x) : x <= .5 ? mixLin(col[0], col[1], x * 2) : mixLin(col[1], col[2], x * 2 - 1));
    }
    return out;
  }
  const pk0 = i => i === 0 || i === 1 || i === 2; // a stop picker is open
  const wlHeld = (h, key) => (h && Date.now() - h.t < WL_HOLD ? h[key] : undefined);
  /* What the pop-up shows of the WLED device now: palette (name, options, index of a name), effect, speed, intensity.
     1.6.1, with a segment sensor (card._wlSeg: the strip's real segment 0): the palette from its pal (custom = a palette
     another app uploaded, id >= 72: no name, a quiet note), run = the animation running instead of the still gradient
     (fx not 0 / 65, while on: the light's effect name, else "effect <fx>"); what was just sent wins until the sensor reports
     it or another change (card._wlHold, 1.9.2; a palette / effect picked here: 2.5 s).
     1.6.2: a frozen segment (frz true: another app painted the LEDs one by one) counts as custom too (the note, no Blend key
     pressed, the stops still its col) and runs no animation (fx no longer drives the LEDs). */
  const WL_STILL_FX = [0, 65], WL_CUSTOM = 72;
  function wlNow(card, wl, s) {
    const h = card._hass, ps = wl.palette && stateObj(h, wl.palette), ok = x => !!x && !dead({state: x.state === "unknown" ? "x" : x.state});
    const opts = ok(ps) && Array.isArray(ps.attributes.options) ? ps.attributes.options.map(String) : [];
    const seg = card._wlSeg ? card._wlSeg() : null, sent = card._wlHold ? card._wlHold() : null; // 1.9.2: held until the readback agrees
    const palHeld = wlHeld(card._wlPal, "name"), palN = sent && sent.pal != null ? sent.pal : seg ? seg.pal : null;
    const frozen = !!(seg && seg.frz) && !sent && palHeld == null;
    const custom = frozen || (palHeld == null && palN != null && palN >= WL_CUSTOM);
    // 1.9.3: HA lists a WLED palette select alphabetically, so an option's position is not WLED's palette id. Only the
    // built-in ids are known (WL_BLEND_IDX); any other palette takes its name from the select's state.
    const nameAt = i => Object.keys(WL_BLEND_IDX).find(k => WL_BLEND_IDX[k] === i) || (i === 0 ? "Default" : i === 1 ? "* Random Cycle" : ok(ps) ? String(ps.state) : "");
    const pal = palHeld ?? (palN != null ? (custom ? "" : nameAt(palN)) : ok(ps) ? String(ps.state) : "");
    const idx = name => (opts.length && !opts.includes(name) ? -1 : WL_BLEND_IDX[name] ?? -1); // WLED's id, never the option position
    const a = (s && s.attributes) || {}, on = !!s && s.state === "on", fx = wlHeld(card._wlFx, "name") ?? (on ? String(a.effect || "") : "");
    const still = n => ["solid", "palette"].includes(lc(n));
    let run = null;
    if (seg && on) {
      const fxT = wlHeld(card._wlFx, "t"); // an effect picked here vs a gradient just sent: the newer one
      if (fxT != null && !(sent && sent.t >= fxT)) run = still(fx) ? null : fx;
      else if ((!sent || sent.fx == null) && !frozen && !WL_STILL_FX.includes(seg.fx)) run = a.effect && !still(a.effect) ? String(a.effect) : "effect " + seg.fx;
    }
    const num = (id, held) => { const n = id && stateObj(h, id), v = wlHeld(held, "v"); return v != null ? v : ok(n) && isFinite(Number(n.state)) ? Math.round(Number(n.state)) : null; };
    const attr = (id, k, d) => { const n = id && stateObj(h, id); return n && isFinite(Number(n.attributes[k])) ? Number(n.attributes[k]) : d; };
    return {pal, opts, idx, fx, custom, run, list: Array.isArray(a.effect_list) ? a.effect_list.map(String) : [],
      moving: seg ? run != null : on && !!fx && !still(fx), // the preview shimmers: the segment's effect, else the light's
      speed: num(wl.speed, card._wlNums && card._wlNums.speed), intensity: num(wl.intensity, card._wlNums && card._wlNums.intensity),
      numMin: id => attr(id, "min", 0), numMax: id => attr(id, "max", 255)};
  }
  function wlStrip(col, blend, moving, off) {
    const st = ce("div", "wls" + (moving ? " wmv" : "") + (off ? " woff" : ""));
    st.setAttribute("role", "img"); st.setAttribute("aria-label", "Strip preview");
    wlLeds(col, blend).forEach((c, i) => { const d = ce("i"); d.style.setProperty("--c", rgbCss(c)); d.style.setProperty("--i", String(i)); st.append(d); });
    return st;
  }
  /* 1.7.0, the live strip: hex = "RRGGBB" per real LED; each of the 44 dots shows the LED nearest its centre (no averaging,
     so a sparkle stays one crisp dot), its colour as sent (brightness included); an LED that is off (000000) = the empty
     ring. No shimmer, no transition: the frames are the animation. */
  function wlLivePaint(strip, hex) {
    const n = Math.floor(hex.length / 6), ds = strip.children, D = ds.length;
    strip.classList.add(C("wlv")); strip.classList.remove(C("wmv"), C("woff"));
    for (let i = 0; i < D; i++) {
      const k = Math.min(n - 1, Math.floor((i + .5) * n / D)), x = hex.substr(k * 6, 6), off = x === "000000";
      ds[i].classList.toggle(C("wl0"), off);
      if (!off) ds[i].style.setProperty("--c", "#" + x);
    }
  }
  function wlRepaint(strip, col, blend) { const L = wlLeds(col, blend); [...strip.children].forEach((d, i) => d.style.setProperty("--c", rgbCss(L[i]))); }
  /* Gradient: the strip, the three stops (tap one: the compact picker, a hue strip plus whites and your colours), Blend, More
     palettes. Without the WLED command in HA only a quiet line (and More palettes, which goes through the select). */
  function wlGradient(card, wl, s, now) {
    const c = card._config, kio = c.size === "kiosk", on = !!s && s.state === "on";
    if (!kio && card._wlOne) {
      // Single colour open (2026-12-02, so it fits a phone): the gradient folds into one closed row; a tap brings it back and
      // closes Single colour (one of the two open at a time)
      const box = ce("div", "blk wlg wgc"), b = ce("button", "k wdis"); b.type = "button"; b.dataset.key = "wl:grad"; b.setAttribute("aria-expanded", "false");
      b.append(ce("span", "kl", "Gradient"), ce("span", "chev", "+"));
      b.addEventListener("click", e => { e.stopPropagation(); card._wlOne = false; fillPop(card); });
      box.append(b);
      return box;
    }
    const box = blk(wl.hasCmd ? null : "Gradient"); box.classList.add(C("wlg"));
    let liveEl = null;
    if (wl.hasCmd) {
      // the heading: "Gradient", the LIVE kicker (1.7.0: shown while live frames arrive; its space always kept, so nothing
      // moves), and 1.6.1's quiet line while an animation runs on the strip instead of the gradient (the next gradient tap
      // sends the still Palette effect)
      const gh = ce("div", "bh wlh" + (now.run ? " wgh" : ""));
      liveEl = ce("span", "lab wlive", "Live");
      gh.append(lab("Gradient"), liveEl);
      if (now.run) { const n = ce("span", "note wrun", "Animation running: " + now.run); n.title = n.textContent; gh.append(n); }
      box.append(gh);
    }
    let more = null;
    if (wl.palette && now.opts.length) {
      more = key("More palettes", null, () => { card._wlMore = !card._wlMore; card._wlStop = null; fillPop(card); }, {key: "wl:more", cls: "wmore"});
      more.setAttribute("aria-expanded", String(!!card._wlMore));
    }
    if (!wl.hasCmd) {
      box.append(ce("span", "note wnote", "Gradients need the wled_json rest command in Home Assistant — see the WLED section of the Jam Cards README"));
      if (more) { const bh = ce("div", "bh wbh"); bh.append(ce("span"), more); box.append(bh); }
    } else {
      const col = card._wlStops(), blend = WL_BLENDS.includes(now.pal) ? now.pal : "* Color Gradient";
      const moving = now.moving && motionOn();
      const strip = wlStrip(col, blend, moving, !on);
      // 1.7.0: the live frame (card._wlLiveLeds) stands in for the still preview while frames arrive; the card repaints
      // through _wlLiveDraw on each frame, no redraw of the pop-up
      // 1.9.1: no live frame while a stop is dragged and for WL_PICK ms after the last send (the frames lag the sends and are
      // brightness-scaled, so they fought the colour being picked); the still preview then shows `shown` = the picker's work
      let shown = col;
      const live = () => {
        const hex = card._wlLiveLeds ? card._wlLiveLeds() : null, hd = card._wlHeld;
        const picking = !!card._cmDrag || !!(hd && Date.now() - hd.t < WL_PICK);
        if (hex && !picking) wlLivePaint(strip, hex);
        else if (strip.classList.contains(C("wlv"))) { strip.classList.remove(C("wlv")); strip.classList.toggle(C("wmv"), moving); strip.classList.toggle(C("woff"), !on); for (const d of strip.children) d.classList.remove(C("wl0")); wlRepaint(strip, shown, blend); }
        liveEl.classList.toggle(C("wlon"), !!hex && !picking);
      };
      card._wlLiveDraw = live;
      live();
      const stopPal = () => { const i = now.idx(blend); return i >= 0 ? i : undefined; }; // a stop keeps a Blend palette, else Color Gradient
      const sendCol = nc => card._wlSend(nc, stopPal());
      const stops = ce("div", "wst"); stops.setAttribute("role", "group"); stops.setAttribute("aria-label", "Gradient stops");
      const sws = [];
      col.forEach((rgb, i) => {
        const k = key("", null, () => { card._wlStop = card._wlStop === i ? null : i; card._wlMore = false; fillPop(card); }, {key: "wl:stop" + i, cls: "wsk", aria: `Colour ${i + 1}`});
        k.setAttribute("aria-expanded", String(card._wlStop === i));
        const sw = ce("i", "wsc"); sw.style.setProperty("--c", rgbCss(rgb)); sw.setAttribute("aria-hidden", "true"); sws.push(sw);
        k.append(sw, ce("span", "kl", kio ? `Colour ${i + 1}` : String(i + 1))); stops.append(k); // a phone: the swatch + its number (aria-label "Colour N"), never truncated
      });
      box.append(strip, stops);
      const si = card._wlStop;
      if (pk0(si)) {
        // the compact picker: the hue strip (live on the preview; sent at most every 300 ms while dragging and on release),
        // then the whites and your colours (one tap = one call)
        const pk = ce("div", "wpk"); pk.setAttribute("role", "group"); pk.setAttribute("aria-label", `Colour ${si + 1}`);
        const [h0] = hueOf(col[si]), work = col.map(x => x.slice());
        shown = work;
        const show = rgb => { work[si] = rgb; sws[si].style.setProperty("--c", rgbCss(rgb)); live(); wlRepaint(strip, work, blend); };
        const sendWork = () => sendCol(work.map(x => x.slice()));
        let r = null;
        r = toneRow("Hue", fader({card, orient: "h", cls: "tone", key: "wl:hue", value: h0, max: 360, step: 1, page: 10, thumb: 18,
          label: `Colour ${si + 1} hue`, text: v => `${v} degrees`, capText: () => "", live: sendWork, commit: sendWork,
          onShow: (v, user) => { if (r) r.v.textContent = v + "°"; if (user) show(hsvRgb(v, 100)); }}));
        r.v.textContent = h0 + "°"; r.f.style.setProperty("--trk", hueTrack(100));
        const sw = ce("div", "yc wsws"); sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Whites and your colours");
        const whs = Array.isArray(c.whites) && c.whites.length ? c.whites : (typeof LIGHT_WHITES !== "undefined" && LIGHT_WHITES) || [{name: "Cozy", kelvin: 2200}, {name: "Clean", kelvin: 4000}];
        const swatch = (rgb, aria, k) => {
          const b = key("", null, () => { show(rgb); sendWork(); }, {aria, key: k});
          const d = ce("i", "swin"); d.style.setProperty("--c", rgbCss(rgb)); b.prepend(d); return b;
        };
        for (const w of whs) sw.append(swatch(whiteOf(w.kelvin), `${w.name} white`, "wl:w" + w.kelvin)); // the whites as drawn everywhere
        const saved = (typeof LIGHT_COLORS !== "undefined" && LIGHT_COLORS) || [];
        saved.slice(-4).forEach((x, i) => sw.append(swatch((fullRgb(x) || x).slice(0, 3).map(v => Math.round(Number(v))), "Your colour " + (i + 1), "wl:y" + i)));
        pk.append(r.t, r.f, sw);
        box.append(pk);
      }
      // Blend: the palettes that use the stops (WLED's built-in names and ids)
      const bl = ce("div", "wbl"); bl.setAttribute("role", "group"); bl.setAttribute("aria-label", "Blend");
      for (const name of WL_BLENDS) {
        const i = now.idx(name), short = name.replace(/^\*\s*/, "");
        if (i < 0) continue;
        bl.append(key(short, null, () => { card._wlPal = {name, t: Date.now()}; card._wlSend(card._wlStops(), i); fillPop(card); },
          {key: "wl:b" + i, pressed: now.pal === name, aria: "Blend: " + short}));
      }
      // the whole palette list stands in for the four Blend chips while it is open; on a kiosk the stop picker does too (the
      // Echo's 601px)
      const bh = ce("div", "bh wbh"), full = !!(more && card._wlMore);
      bh.append(lab(full ? "All palettes" : "Blend"));
      if (now.custom && !full) bh.append(ce("span", "note wcus", "Gradient set by another app — pick colours to take over")); // 1.6.1: no Blend key pressed (1.6.2: also frozen)
      if (now.run && !full) {
        // colour picks recolour a running animation; this key is the way back to the still gradient
        const i = now.idx(WL_BLENDS.includes(now.pal) ? now.pal : "* Color Gradient");
        const stop = key("Stop", null, () => { card._wlFx = null; card._wlSend(card._wlStops(), i >= 0 ? i : undefined, true); fillPop(card); }, {key: "wl:still", cls: "wmore", aria: "Stop the animation, show a still gradient"});
        const ks = ce("span", "wks"); ks.style.cssText = "display:flex;gap:8px;margin-left:auto"; ks.append(stop, more || ""); bh.append(ks);
      } else bh.append(more || ce("span"));
      if (!(kio && pk0(si))) box.append(bh);
      if (!full && !(kio && pk0(si))) box.append(bl);
    }
    if (more && card._wlMore) {
      const pl = ce("div", "wpl"); pl.setAttribute("role", "group"); pl.setAttribute("aria-label", "Palettes"); pl.dataset.scroll = "pal";
      for (const o of now.opts) pl.append(key(o, null, () => { card._wlPal = {name: o, t: Date.now()}; jamCall(card, card._hass, "select", "select_option", {entity_id: wl.palette, option: o}); card._wlUnfreeze(); fillPop(card); },
        {key: "wl:p:" + o, pressed: now.pal === o}));
      box.append(pl);
    }
    return box;
  }
  /* Animation: the search field, Favourites, the effect grid (Solid first, the running one pressed; scrolls inside its block),
     Speed and Intensity (number.set_value through the fader's throttle). */
  function wlAnimation(card, wl, s, now) {
    const c = card._config, box = blk("Animation"); box.classList.add(C("wan"));
    const pickFx = name => { card._wlFx = {name, t: Date.now()}; jamCall(card, card._hass, "light", "turn_on", {entity_id: c.entity, effect: name}); card._wlUnfreeze(); fillPop(card); };
    const has = new Set(now.list), cur = lc(now.fx);
    if (now.list.length) {
      const q = ce("input", "wq"); q.type = "search"; q.placeholder = "Search effects"; q.setAttribute("aria-label", "Search effects");
      q.dataset.key = "wl:q"; q.value = card._wlQ || ""; q.autocomplete = "off"; q.spellcheck = false;
      q.addEventListener("focus", () => { const n = q.value.length; try { q.setSelectionRange(n, n); } catch (e) { /* ignore */ } });
      const fav = ce("div", "wfv"); fav.setAttribute("role", "group"); fav.setAttribute("aria-label", "Favourites");
      for (const f of WL_FAVS) if (has.has(f)) fav.append(key(f, null, () => pickFx(f), {key: "wl:f:" + f, pressed: cur === lc(f)}));
      const grid = ce("div", "wfx"); grid.setAttribute("role", "group"); grid.setAttribute("aria-label", "Effects"); grid.dataset.scroll = "fx";
      const list = has.has("Solid") ? ["Solid", ...now.list.filter(x => x !== "Solid")] : now.list.slice();
      for (const name of list) grid.append(key(name, null, () => pickFx(name), {key: "wl:e:" + name, pressed: cur === lc(name)}));
      const none = ce("span", "note wnote", "No effect with that name"); none.hidden = true;
      const filter = () => {
        const t = lc(q.value.trim()); let n = 0;
        for (const b of grid.children) { const hit = !t || lc(b.textContent).includes(t); b.hidden = !hit; if (hit) n++; }
        none.hidden = n > 0;
      };
      q.addEventListener("input", () => { card._wlQ = q.value; filter(); });
      q.addEventListener("keydown", e => e.stopPropagation()); // typing stays in the field
      filter();
      box.append(q);
      if (fav.childElementCount) box.append(fav);
      box.append(grid, none);
    }
    const sp = ce("div", "wsp");
    for (const [k, id, name] of [["speed", wl.speed, "Speed"], ["intensity", wl.intensity, "Intensity"]]) {
      const v0 = now[k];
      if (!id || v0 == null) continue;
      const send = v => { card._wlNums = Object.assign({}, card._wlNums, {[k]: {v, t: Date.now()}}); jamCall(card, card._hass, "number", "set_value", {entity_id: id, value: v}); };
      let r = null;
      r = toneRow(name, fader({card, orient: "h", cls: c.size === "kiosk" ? "sm" : "thin", key: "wl:" + k, value: v0, min: now.numMin(id), max: now.numMax(id), lit: true, alwaysLit: true, step: 5, page: 25,
        label: name, text: v => String(v), capText: v => String(v), live: send, commit: send, onShow: v => { if (r) r.v.textContent = String(v); }}));
      r.v.textContent = String(v0);
      const one = ce("div", "wsl"); one.append(r.t, r.f); sp.append(one);
    }
    if (sp.childElementCount) box.append(sp);
    return box.childElementCount > 1 ? box : null;
  }
  /* Temperature and Colour (the single-colour controls) in one disclosure, closed by default for a WLED light. */
  function wlOne(card, kids) {
    const box = ce("div", "blk wone"), open = !!card._wlOne;
    const b = ce("button", "k wdis"); b.type = "button"; b.dataset.key = "wl:one"; b.setAttribute("aria-expanded", String(open));
    b.append(ce("span", "kl", "Single colour"), ce("span", "chev", open ? "−" : "+"));
    b.addEventListener("click", e => {
      e.stopPropagation(); card._wlOne = !card._wlOne;
      if (card._wlOne && card._config.size !== "kiosk") card._wlStop = card._wlMore = null; // not a kiosk: the gradient folds away
      fillPop(card);
    });
    box.append(b);
    if (open) box.append(...kids);
    return box;
  }
  function lightPopBody(card, body, api) {
    const c = card._config, h = card._hass, s = stateObj(h, c.entity), kio = c.size === "kiosk";
    card._wlLiveDraw = null; // the strip preview sets it again when it is drawn (1.7.0)
    if (dead(s)) { if (card._wlLiveSync) card._wlLiveSync(false); body.append(ce("span", "note", OFFLINE)); return; }
    // Group member selection (2026-12-01): every control below but power acts on the selected members only.
    const ids = card._memberIds(s), grp = ids.length > 0, sel = card._selIds(s), none = grp && !sel.length, all = !grp || sel.length === ids.length;
    if (api) { const kk = api.face.querySelector(".kick"); if (kk) kk.textContent = lightKick(card, s); }
    const a = s.attributes, sts = card._selStates(s), ons = sts.filter(m => m.state === "on"), on = ons.length > 0, modes = card._selModes(s);
    const gcol = cssRgb(lampRgb(s)), col = all ? gcol : cssRgb(ons.length ? lampRgb(ons[0]) : null);
    const target = () => card._target(stateObj(card._hass, c.entity)); // null with nothing selected: no call
    const set = data => { const t = target(); if (t) jamCall(card, card._hass, "light", "turn_on", {entity_id: t, ...data}); };
    const setPct = v => { const t = target(); if (t) card._setPct(t, v); };
    const pick = data => { card._cmHs = card._cmCt = null; set(data); }; // a swatch: the sliders follow the state again
    // with nothing selected the controls dim and take no input (inert) under the hint
    const aim = n => { if (none) { n.classList.add(C("nosel")); n.setAttribute("aria-disabled", "true"); n.inert = true; } return n; };
    const parts = [];
    // WLED (2026-12-01): a strip on the wled platform (or `wled: true`) adds Gradient and Animation; Temperature and Colour go
    // into one "Single colour" disclosure (closed by default). Kiosk: Presets, Brightness, Gradient left; Animation right.
    const wl = !grp && card._wled ? card._wled() : null;
    // 1.7.0: the live strip (card._wlLiveSync): a socket while this WLED pop-up with its strip preview is open and the light on
    if (card._wlLiveSync) card._wlLiveSync(!!wl && wl.hasCmd && s.state === "on");
    // the member chips (and the hint) open the pop-up under the title; kiosk: at the top of the left column, so the two
    // columns still fit the Echo's 601px
    if (grp) {
      const row = memberChips(card, s, body);
      if (none) row.append(ce("span", "mhint", "Pick a light above")); // in the chips' row: beside the last chip where it fits
      parts.push(["L", row]);
    }
    const hasColor = c.show_color ?? modes.some(m => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(m));
    const hasWhites = !c.preset_entity && !!(c.show_color_temp ?? modes.includes("color_temp"));
    // Isaac's review 2026-12-01: one compact Presets block right under the chips (under the title for a single light): the
    // whites (2 by default, one row of 44px keys: swatch dot, name, kelvin) or the WLED presets, then your colours; below it
    // Brightness, Temperature (the kelvin slider), Colour (hue / saturation). Kiosk: the chips, Presets and Brightness left,
    // Temperature and Colour right (the Echo's 601px, no scrolling). Not a kiosk (2026-12-02): the whites and your colours
    // share one wrapping row (.c-prow), the WLED presets under it.
    const [lo, hi] = hasWhites ? selRange(none ? ids.map(id => stateObj(h, id)).filter(Boolean) : sts, a) : [0, 0];
    const kCur = selKelvin(ons), rgbCur = selColour(ons), pre = [];
    let whEl = null, ycEl = null, pgEl = null;
    if (hasWhites) {
      const list = Array.isArray(c.whites) && c.whites.length ? c.whites : (typeof LIGHT_WHITES !== "undefined" && LIGHT_WHITES) || [{name: "Cozy", kelvin: 2200}, {name: "Clean", kelvin: 4000}];
      const wh = ce("div", "wh"); wh.setAttribute("role", "group"); wh.setAttribute("aria-label", "Whites");
      for (const w of list) {
        const k = Math.max(lo, Math.min(hi, Number(w.kelvin) || 2700));
        const btn = key("", null, () => pick({color_temp_kelvin: k}), {pressed: kCur != null && Math.abs(kCur - k) <= 60, key: "w" + k, aria: `${w.name} white, ${k} K`});
        const dot = ce("i", "wsw"); dot.setAttribute("aria-hidden", "true"); dot.style.setProperty("--c", rgbCss(whiteOf(k)));
        btn.append(dot, ce("span", "kl", w.name), ce("small", "num", `${k} K`));
        wh.append(btn);
      }
      whEl = aim(wh);
    }
    const pent = c.preset_entity || (wl && wl.preset), ps = pent && stateObj(h, pent);
    if (ps && !dead({state: ps.state === "unknown" ? "x" : ps.state}) && Array.isArray(ps.attributes.options)) {
      // WLED presets: one key per option of the select (the one running presses in); the light's own select, never dimmed
      const g = ce("div", "chips3"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "WLED presets");
      for (const o of ps.attributes.options) g.append(key(o, null, () => { jamCall(card, card._hass, "select", "select_option", {entity_id: pent, option: o}); if (wl && card._wlUnfreeze) card._wlUnfreeze(); },
        {pressed: lc(ps.state) === lc(o), key: "p:" + o}));
      pgEl = g;
    }
    if (hasColor) {
      const yc = ce("div", "yc"), saved = (typeof LIGHT_COLORS !== "undefined" && LIGHT_COLORS) || [];
      yc.setAttribute("role", "group"); yc.setAttribute("aria-label", "Your colours");
      saved.slice(-4).forEach((rgb, i) => {
        const sw = ce("i", "swin"); sw.style.setProperty("--c", rgbCss(guard(fullRgb(rgb) || rgb)));
        const k = key("", null, () => pick({rgb_color: rgb.slice(0, 3)}), {aria: "Your colour " + (i + 1), key: "y" + i, pressed: !!rgbCur && Math.hypot(...rgbCur.map((v, j) => v - (fullRgb(rgb) || rgb)[j])) < 20});
        k.prepend(sw); yc.append(k);
      });
      const save = key("Save this", "plus", () => { if (rgbCur) { card._saveColor(rgbCur); fillPop(card); } }, {key: "save", disabled: !rgbCur, aria: "Save this"}); // aria: a short screen shows the + only (1.9.1) // the colour the selection shows
      yc.append(save);
      ycEl = aim(yc);
    }
    if (kio) pre.push(...[whEl, pgEl, ycEl].filter(Boolean));
    else {
      if (whEl || ycEl) { const row = ce("div", "prow"); row.append(...[whEl, ycEl].filter(Boolean)); pre.push(row); }
      if (pgEl) pre.push(pgEl);
    }
    let presetBlk = null;
    if (pre.length) {
      let pb;
      if (wl && kio) { const row = ce("div", "wpr"); row.append(...pre); pb = blk("Presets", row); } // the WLED kiosk: one row that scrolls sideways
      else pb = blk("Presets", ...pre);
      pb.classList.add(C("prs"));
      presetBlk = none && !pgEl ? aim(pb) : pb; // dimmed whole unless it holds the WLED presets
    }
    const wlNowV = wl ? wlNow(card, wl, s) : null, one = [];
    const wlAn = wl ? wlAnimation(card, wl, s, wlNowV) : null, wlTabs = !!wl && !kio && !!wlAn; // the WLED Colour | Animation switch
    if (presetBlk && !wlTabs) parts.push(["L", presetBlk]);
    if (c.show_brightness !== false && lightDims(s)) parts.push(["L", aim(blk("Brightness", fader({card, orient: "h", value: card._selPct(s), lit: on, color: col, cls: kio ? "big" : "thin",
      label: "Brightness", live: setPct, commit: setPct})))]);
    let wlAnim = false; // the WLED phone / desktop pop-up shows its Animation tab
    if (wl) {
      const an = wlAn;
      if (kio) { parts.push(["L", wlGradient(card, wl, s, wlNowV)]); if (an) parts.push(["R", an]); }
      else if (!an) parts.push(["L", wlGradient(card, wl, s, wlNowV)]);
      else {
        // 2026-12-02: a two-key switch under Brightness: Colour (Presets, Gradient, Single colour) | Animation (the effects, the
        // grid taking the presets' height too); Colour on each open (lightPop), the choice kept while the pop-up is open
        wlAnim = card._wlTab === "anim";
        const tb = ce("div", "wtabs"); tb.setAttribute("role", "group"); tb.setAttribute("aria-label", "Show");
        for (const [k, t] of [["colour", "Colour"], ["anim", "Animation"]]) {
          tb.append(key(t, null, () => { if ((card._wlTab === "anim") === (k === "anim")) return; card._wlTab = k; card._wlStop = null; card._wlMore = false; fillPop(card); },
            {key: "wl:tab:" + k, pressed: wlAnim === (k === "anim")}));
        }
        parts.push(["L", tb]);
        if (wlAnim) parts.push(["L", an]);
        else { if (presetBlk) parts.push(["L", presetBlk]); parts.push(["L", wlGradient(card, wl, s, wlNowV)]); }
      }
    }
    // 2026-12-01: the kelvin slider shows with the colour sliders too (85817aa kept it to colour-temperature-only lights,
    // so every colour + white bulb and group lost its stepless temperature); its own line is the block's heading
    if (hasWhites && hi > lo) {
      const t = ctSlider(card, {state: kCur != null ? "on" : "off", attributes: {color_temp_kelvin: kCur}}, set, lo, hi, true);
      if (wl) one.push(blk(null, t.box)); else parts.push(["R", aim(blk(null, t.box))]);
    }
    if (hasColor) {
      // Isaac 2026-11-08: "The hue should replace the color slider. And they should both be the same width as the color slider."
      // the sliders start from the first selected member that is on in a colour mode (the light itself when it is one light)
      const crep = ons.find(m => !["color_temp", "white"].includes(m.attributes.color_mode)) || ons[0] || sts[0] || s;
      const t = toneSliders(card, crep, set);
      if (wl) one.push(blk(labChip("Colour", t.chip), t.box)); else parts.push(["R", aim(blk(labChip("Colour", t.chip), t.box))]);
    }
    if (one.length && !wlAnim) parts.push([wl && kio ? "R" : "L", wlOne(card, one)]);
    // every member's own brightness + paddle, all members whatever is selected (Isaac's review 2026-12-01: kept); kiosk: the
    // member chips stand in for this block (pick one, then Brightness; its paddle), so the pop-up still fits the Echo's 601px
    if (c.show_members !== false && ids.length && !kio) {
      const box = blk("In this group");
      for (const id of ids) {
        const m = stateObj(h, id), mOff = dead(m), mOn = !mOff && m.state === "on", mn = memName(card, id);
        const row = ce("div", "mem");
        row.append(ce("span", "mn", mn));
        row.append(fader({card, orient: "h", value: mOn ? lightPct(m) : 0, lit: mOn, color: gcol, cls: "sm quiet", label: mn + " brightness", disabled: mOff,
          live: v => card._setPct(id, v), commit: v => card._setPct(id, v)}));
        const mini = rocker(card, body, {name: mn, on: mOn, offline: mOff, color: gcol, onToggle: () => jamCall(card, card._hass, "light", mOn ? "turn_off" : "turn_on", {entity_id: id})});
        mini.classList.add(C("mini"));
        row.append(mini);
        box.append(row);
      }
      parts.push(["R", box]);
    }
    const autos = (Array.isArray(c.automations) ? c.automations : []).map(x => (typeof x === "string" ? {entity: x} : x)).filter(x => x && /^automation\./.test(x.entity || ""));
    if (autos.length && !kio) {
      const lst = ce("div", "cw lst");
      for (const x of autos) {
        const st = stateObj(h, x.entity), aon = !!st && st.state === "on", aoff = dead(st);
        const lt = st && st.attributes.last_triggered ? Date.parse(st.attributes.last_triggered) : NaN;
        const word = aoff ? OFFLINE : !aon ? "Not running" : isFinite(lt) ? "Last ran " + (Date.now() - lt < 864e5 ? clock(new Date(lt), h) : since({last_changed: st.attributes.last_triggered}, h)) : "Running";
        const row = ce("div", "lr"), t = ce("span");
        t.append(ce("span", "nm", x.name || friendly(h, x.entity)), ce("span", "wd", word));
        row.append(t, jamSwitch({on: aon, offline: aoff, kind: "auto", accent: x.accent, label: `${x.name || friendly(h, x.entity)}`,
          onToggle: nv => jamCall(card, card._hass, "automation", nv ? "turn_on" : "turn_off", {entity_id: x.entity})}));
        lst.append(row);
      }
      parts.push(["R", blk("Automations", lst)]);
    }
    if (kio) {
      const two = ce("div", "kp2" + (wl ? " wkp" : "")), L = ce("div"), Rc = ce("div");
      for (const [side, n] of parts) (side === "L" ? L : Rc).append(n);
      two.append(L, Rc); body.append(two);
    } else for (const [, n] of parts) body.append(n);
    if (wl) {
      // the effect grid and the palette list scroll inside their blocks: a refill (any state update) keeps where they were
      const keep = card._wlScroll = card._wlScroll || {};
      for (const n of body.querySelectorAll("[data-scroll]")) {
        const k = n.dataset.scroll;
        if (keep[k]) n.scrollTop = keep[k];
        n.addEventListener("scroll", () => { keep[k] = n.scrollTop; }, {passive: true});
      }
    }
  }

  /* ---------- switched devices (jam-tile / jam-button on an on / off entity): name row + POWER + the small switch ---------- */
  function devGlyph(c, id, name) {
    if (c.glyph && OG[c.glyph]) return c.glyph;
    const n = lc(name), d = String(id).split(".")[0];
    if (/tree|christmas|mood/.test(n)) return "tree";
    if (/fan|blanket/.test(n) || d === "fan") return "fan";
    if (/dehumid|humid/.test(n) || d === "humidifier") return "drop";
    if (/purif|air/.test(n)) return "air";
    if (d === "automation") return "auto";
    return "plug";
  }
  function switchCard(card, b, id, nameIn) {
    const c = card._config, h = card._hass, s = stateObj(h, id), name = nameIn || c.name || friendly(h, id), off = dead(s), on = !off && s.state === "on";
    const kio = c.size === "kiosk", kind = jamSwitchKind(id, c.kind), kw = {plug: "plug", climate: "climate", auto: "automation", set: "setting"}[kind];
    jamState(card, off ? "offline" : on ? "on" : "off");
    const root = ce("div", "cm cw lc sc" + (kio ? " kio" : "")); root.dataset.st = off ? "offline" : on ? "on" : "off";
    // a plug with power monitoring (jam-tile, 1.5.0): the live watts in place of the kind, the card opens the plug pop-up
    const pw = card.localName === "jam-tile" ? jamPlugPower(h, id, c) : null, pop = pw && !c.tap_action ? () => plugPop(card, pw, name) : null;
    const word = off ? OFFLINE : `${on ? "On" : "Off"} · ${pw ? jamWatts(h, pw.power) || "no power data" : kw}`;
    root.append(nameRow({glyph: og(devGlyph(c, id, name)), name, word, wordCls: off ? "al" : "",
      open: c.tap_action && c.tap_action.action !== "none" ? () => runAction(card, h, c.tap_action, id) : pop, label: pop ? `${name}, ${word}: power and history` : null}));
    if (pop) { root.classList.add(C("plgo")); root.addEventListener("click", pop); } // the card body too (the switch keeps its own tap)
    const row = ce("div", kio ? "swp" : "swrow"); // kiosk: a wall plate as tall as a light card's rocker, the switch in the middle
    row.append(lab("Power"), jamSwitch({on, offline: off, kind, accent: c.accent, big: kio, label: `${name} power`,
      onToggle: () => jamCall(card, card._hass, "homeassistant", "toggle", {entity_id: id}, "toggle", `Couldn't switch ${name}`)}));
    root.append(row);
    b.append(root);
    if (card._plugLive) card._plugLive(); // an open plug pop-up follows the states
    return true;
  }
  const ONOFF = /^(switch|input_boolean|fan|automation|humidifier)\./;
  R["jam-tile"] = (card, b) => {
    const c = card._config, s = stateObj(card._hass, c.entity);
    if (!ONOFF.test(c.entity) || (c.control && c.control !== "toggle" && c.control !== "auto")) return false;
    if (s && !dead(s) && s.state !== "on" && s.state !== "off") return false;
    return switchCard(card, b, c.entity);
  };
  R["jam-button"] = (card, b) => {
    const c = card._config;
    if (c.entity && ONOFF.test(c.entity) && !(c.tap_action && !["toggle", "none"].includes(c.tap_action.action))) return switchCard(card, b, c.entity);
    if (!c.tap_action || c.tap_action.action !== "perform-action") return false;
    // An action card ("All lights off…"): a quiet label (how many of its lights are on) and one wide key; a confirmation
    // opens the Calm pop-up listing what is on.
    const h = card._hass, a = c.tap_action, ids = [].concat((a.target && a.target.entity_id) || c.entities || []);
    const lights = ids.filter(id => /^light\./.test(id)), nOn = lights.filter(id => { const s = stateObj(h, id); return s && s.state === "on"; }).length;
    const root = ce("div", "cm cw kalloff" + (c.size === "big" || c.size === "kiosk" ? " kio" : ""));
    root.append(lab(lights.length ? `${nOn} of ${lights.length} lights on` : c.label || ""));
    root.append(key(c.name + (a.confirmation ? "…" : ""), null, () => (a.confirmation ? confirmPop(card, {name: c.name}, a) : runAction(card, card._hass, a)), {cls: "big wide", key: "act"}));
    b.append(root);
    return true;
  };

  /* ---------- jam-fan (the air purifier): grille, readout + name + small switch, speed keys ---------- */
  R["jam-fan"] = (card, b) => {
    const c = card._config, h = card._hass, s = stateObj(h, c.entity), a = (s && s.attributes) || {}, off = dead(s), on = !off && s.state === "on";
    const kio = c.size === "kiosk", name = c.name || friendly(h, c.entity);
    jamState(card, off ? "offline" : on ? "on" : "off");
    const root = ce("div", "cm cw appl" + (kio ? " kio" : "")); root.dataset.st = off ? "offline" : on ? "on" : "off";
    const gr = ce("div", "grille"); gr.setAttribute("aria-hidden", "true"); root.append(gr);
    const face = ce("div", "afc");
    // Readout: the extra sensor's number (PM2.5), blank while off. Without extra_sensor the purifier's own PM2.5 / air quality
    // sensors are looked up by its entity id (sensor.<id>_pm2_5 / _pm25, sensor.<id>_air_quality: VeSync and most integrations);
    // with no number to show at all the readout is left out (0.11.0-calm.4: the live dashboard showed an unlit "888").
    const sid = x => (x && x.entity) || (typeof x === "string" ? x : null), oid = String(c.entity || "").split(".")[1] || "";
    const guess = sfx => sfx.map(x => `sensor.${oid}_${x}`).find(id => h && h.states && h.states[id]) || null;
    const xs = stateObj(h, sid(c.extra_sensor) || guess(["pm2_5", "pm25"])), as = stateObj(h, sid(c.sensor) || guess(["air_quality"]));
    const num = xs && !dead(xs) && isFinite(Number(xs.state)) ? String(Math.round(Number(xs.state))) : null;
    const unit = (c.extra_sensor && c.extra_sensor.name) || ({pm25: "PM2.5", pm10: "PM10", pm1: "PM1", aqi: "AQI", carbon_dioxide: "CO₂"}[xs && xs.attributes.device_class]) || "";
    const ro = ce("div", "ro");
    const digits = on && num ? num.slice(-3).padStart(3, "0") : "   ";
    ro.append(seg7(digits, on && num ? `${unit} ${num}` : "Off"));
    if (unit) ro.append(ce("span", "u", unit));
    const nm = ce("div", "an"); nm.append(ce("span", "aname", name));
    const aw = as && !dead(as) ? String(aqWord(as.state) || fmtState(h, as)).toLowerCase() : "";
    nm.append(ce("span", "asub", off ? OFFLINE : on ? "Running" + (aw ? " · air " + aw : "") : "Off"));
    asButton(nm, () => moreInfo(card, c.entity)); nm.setAttribute("aria-label", `${name}: details`); // keyboard reachable, named
    if (xs && !dead(xs) && isFinite(Number(xs.state))) face.append(ro); else face.classList.add(C("nro"));
    face.append(nm, jamSwitch({on, offline: off, kind: "climate", accent: c.switch_accent, big: kio, label: `${name} power`,
      onToggle: nv => jamCall(card, card._hass, "fan", nv ? "turn_on" : "turn_off", {entity_id: c.entity})}));
    root.append(face);
    const speeds = card._speeds(a);
    if (speeds.length) {
      const pct = Number(a.percentage);
      let act = null;
      if (on && !a.preset_mode && pct > 0) act = speeds.reduce((m, v) => (Math.abs(v - pct) < Math.abs(m - pct) ? v : m), speeds[0]);
      const keys = ce("div", "akeys"); keys.setAttribute("role", "group"); keys.setAttribute("aria-label", "Fan speed");
      keys.style.setProperty("--n", speeds.length);
      for (const v of speeds) keys.append(key(`${v} %`, null, () => jamCall(card, card._hass, "fan", "set_percentage", {entity_id: c.entity, percentage: v}),
        {pressed: v === act, disabled: off, key: "sp" + v, aria: `Speed ${v} %`}));
      root.append(keys);
    }
    b.append(root);
    return true;
  };

  /* ---------- jam-humidifier (2026-11-27, Isaac: "It should look similar to the air purifier"): the purifier's sibling. Grille,
     readout (the room humidity on the seven-segment window) + name + small switch, the tank / fault bands, the target
     − / value / + (the value a key-faced slider over a thin groove), mode keys and fan keys in the purifier's key row. The card
     object keeps the state, the calls, the burst / drag / hold logic (_view, _slider, _steps; src/cards/jam-humidifier.js). */
  R["jam-humidifier"] = (card, b) => {
    const v = card._view(), {c, bad, on, m, name} = v;
    jamState(card, bad ? "offline" : on ? "on" : "off");
    const root = ce("div", "cm cw appl hum" + (v.kio ? " kio" : "") + (v.tank ? " tank" : "") + (c.accent ? " acc" : ""));
    root.dataset.st = bad ? "offline" : on ? "on" : "off";
    const gr = ce("div", "grille"); gr.setAttribute("aria-hidden", "true"); root.append(gr);
    const face = ce("div", "afc"), ro = ce("div", "ro");
    ro.append(seg7(v.room == null ? "--" : String(v.room).slice(-3).padStart(2, " "), v.room == null ? "Room humidity unknown" : `Room ${v.room} %`), ce("span", "u", "Room %"));
    const nm = ce("div", "an"); nm.append(ce("span", "aname", name));
    const sub = ce("span", "asub" + (bad ? " al" : ""), bad ? OFFLINE : !on ? "Off" : "Running" + (v.mode ? " · " + v.mode : ""));
    nm.append(sub);
    asButton(nm, () => moreInfo(card, c.entity)); nm.setAttribute("aria-label", `${name}: details`);
    if (v.watts) { // power_entity (1.5.0): " · 240 W"; the watts open the plug pop-up of the switch it is measured by
      sub.append(" · ");
      if (v.plug) {
        const wb = ce("button", "plw", v.watts); wb.type = "button"; wb.dataset.key = "plug"; wb.setAttribute("aria-label", `${v.watts}: plug power and history`);
        wb.addEventListener("click", e => { e.stopPropagation(); plugPop(card, v.plug, friendly(card._hass, v.plug.sw)); });
        wb.addEventListener("keydown", e => e.stopPropagation()); // Enter / Space are the watts', not the name's
        sub.append(wb);
      } else sub.append(ce("span", "num", v.watts));
    }
    face.append(ro, nm, jamSwitch({on, offline: bad, kind: "climate", accent: c.switch_accent, big: v.kio, label: `${name} power`, onToggle: v.power}));
    root.append(face);
    if (v.tank) {
      const band = ce("div", "hband"); band.dataset.band = "tank";
      band.innerHTML = JH_TANK; // static glyph
      band.append(ce("span", "", "Tank full — empty it"));
      root.append(band);
    }
    if (v.fault) { const f = ce("div", "hband hflt", v.fault); f.dataset.band = "fault"; root.append(f); }
    const tc = ce("div", "vsteps htc" + (m.cont ? " cont" : "")); tc.setAttribute("role", "group"); tc.setAttribute("aria-label", "Target humidity");
    const [dn, up] = card._steps(bad).map(d => key(null, d.key, d.run, {aria: d.aria, key: d.key, disabled: d.disabled}));
    const tv = ce("div", "k htv"), hv = ce("span", "hv", m.cont || bad ? v.target : `Target ${v.target}`), g = ce("i", "hgr"), gf = ce("i", "hgf");
    g.setAttribute("aria-hidden", "true"); g.append(gf); tv.append(hv, g);
    gf.style.width = (m.cont || m.t == null || m.max <= m.min ? 0 : Math.max(0, Math.min(100, ((m.t - m.min) / (m.max - m.min)) * 100))) + "%";
    card._slider(tv, g, v);
    tc.append(dn, tv, up); root.append(tc);
    card._tcRefs = {tc, tv, v: hv, gf, pre: "Target "};
    const row = (label, keys) => {
      const r = ce("div", "hrow"), k = ce("div", "akeys"); k.setAttribute("role", "group"); k.setAttribute("aria-label", label); k.style.setProperty("--n", keys.length);
      for (const d of keys) k.append(key(d.label, null, d.run, {pressed: d.pressed, disabled: d.disabled, key: d.key, aria: d.aria}));
      r.append(lab(label), k); root.append(r);
    };
    if (v.modes.length) row("Mode", v.modes);
    if (v.fan) row("Fan", v.fan);
    b.append(root);
    if (card._plugLive) card._plugLive(); // an open plug pop-up follows the states
    return true;
  };

  /* ---------- the plug pop-up (1.5.0): a switch with power monitoring (core jamPlugPower), opened from jam-tile, a
     jam-switch-list row (motif plugPop) or jam-humidifier's watts. Head: the name, "Plug · <area>", the mini paddle (the
     only power control: switch.turn_on / turn_off), Close. Hero: the live watts (Jost 300) over a 2-minute strip that grows
     from state updates while open (seeded from the history's last 2 minutes). History: one ink series with its area, a
     hairline grid, min / avg / max (time-weighted), the latest point marked, a crosshair with the value and time;
     1 h / 24 h / 7 d (default 24 h; history/history_during_period, minimal, no attributes; <= 300 points; 60 s per range).
     Tiles: Today / This month (kWh), Voltage, Current (the ones the device has), and "≈ X kWh/day avg (7 d)" from the daily
     energy's history. Power sensor unavailable: "No power data" + one line, the history up to when it dropped. The pop-up
     is built once and painted in place on each state update (card._plugLive), so a crosshair under the finger stays. */
  for (const n of "plg plgo plw plh plv pln pll plsk plhd plseg plch plar plln plgd plgl pldot plx pltip plax plmm plnd plst plt pltv plavg plhist".split(" ")) CM_NAMES.add(n);
  const PLUG_RANGES = [[1, "1 h"], [24, "24 h"], [168, "7 d"]];
  const PLUG_STATS = [["today", "Today"], ["month", "This month"], ["voltage", "Voltage"], ["current", "Current"]];
  const PLUG_NS = "http://www.w3.org/2000/svg";
  const sv = (tag, at) => { const e = document.createElementNS(PLUG_NS, tag); for (const k in at) e.setAttribute(k, k === "class" ? C(at[k]) : at[k]); return e; };
  const fmtW = v => (Math.abs(v) < 10 ? String(Math.round(v * 10) / 10) : String(Math.round(v))) + " W";
  const fmtKwh = v => (Math.abs(v) < 10 ? v.toFixed(2) : Math.abs(v) < 100 ? v.toFixed(1) : String(Math.round(v))) + " kWh";
  function plugStatText(h, id, k) {
    const v = num(h, id);
    if (v == null) return "—";
    if (k === "voltage") return (v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10)) + " V";
    if (k === "current") return (v < 10 ? v.toFixed(2) : v.toFixed(1)) + " A";
    return /^Wh$/i.test(unitOf(h, id)) ? fmtKwh(v / 1000) : fmtKwh(v);
  }
  /* History rows -> [[ms, value | null]] in time order (null = unavailable / not a number: a gap), clamped to [t0, t1]. */
  function plugRows(rows, t0, t1, k) {
    const out = [];
    for (const r of Array.isArray(rows) ? rows : []) {
      const s = r.s !== undefined ? r.s : r.state, ts = r.lu != null ? r.lu * 1000 : r.lc != null ? r.lc * 1000 : Date.parse(r.last_updated || r.last_changed);
      if (!isFinite(ts)) continue;
      const v = typeof s === "string" && s.trim() !== "" && isFinite(Number(s)) ? Number(s) * k : null;
      out.push([Math.min(t1, Math.max(t0, ts)), v]);
    }
    return out.sort((a, b) => a[0] - b[0]);
  }
  /* <= n points: one mean per time bucket (a bucket with no number = a gap). */
  function plugThin(pts, t0, t1, n) {
    if (pts.length <= n) return pts;
    const w = (t1 - t0) / n, out = [];
    let i = 0;
    for (let b = 0; b < n && i < pts.length; b++) {
      const end = b === n - 1 ? Infinity : t0 + (b + 1) * w;
      let sum = 0, cnt = 0, ts = 0, k = 0;
      while (i < pts.length && pts[i][0] < end) { const [t, v] = pts[i++]; k++; ts += t; if (v !== null) { sum += v; cnt++; } }
      if (k) out.push([ts / k, cnt ? sum / cnt : null]);
    }
    return out;
  }
  /* min / max / the time-weighted mean of the numbers (a value holds until the next row). */
  function plugSummary(pts) {
    let lo = Infinity, hi = -Infinity, area2 = 0, span = 0, sum = 0, n = 0;
    for (let i = 0; i < pts.length; i++) {
      const [t, v] = pts[i];
      if (v === null) continue;
      lo = Math.min(lo, v); hi = Math.max(hi, v); sum += v; n++;
      const e = i + 1 < pts.length ? pts[i + 1][0] : t;
      area2 += v * (e - t); span += e - t;
    }
    return n ? {lo, hi, avg: span ? area2 / span : sum / n} : null;
  }
  function plugWhen(card, t, hours) {
    const d = new Date(t), h = card._hass;
    if (hours <= 24) return clock(d, h);
    let wd = "";
    try { wd = d.toLocaleDateString((h && h.language) || undefined, {weekday: "short"}); } catch (e) { wd = d.toDateString().slice(0, 3); }
    return `${wd} ${clock(d, h)}`;
  }
  function plugPop(card, spec, name) {
    if (!spec || !card._hass) return false;
    const h = card._hass, sw = spec.sw, ar = area(h, sw), s = stateObj(h, sw), off = dead(s);
    name = name || friendly(h, sw);
    const ps = stateObj(h, spec.power), k = /^kW$/i.test(String((ps && ps.attributes && ps.attributes.unit_of_measurement) || "")) ? 1000 : 1;
    const P = {spec, name, k, range: 24, hist: new Map(), live: [], ps: undefined, refs: {}, avg: undefined, seeded: false};
    P.pd = rocker(card, card, {name, on: !off && s.state === "on", offline: off,
      onToggle: next => jamCall(card, card._hass, "switch", next ? "turn_on" : "turn_off", {entity_id: sw}, "toggle", `Couldn't switch ${name}`)});
    P.pd.classList.add(C("mini"));
    card._plug = P; card._plugLive = () => plugUpdate(card);
    card._cmPopIds = [sw, spec.power, ...PLUG_STATS.map(([x]) => spec[x])].filter(Boolean); card._sig = null;
    popup(card, {kicker: ar ? `Plug · ${ar}` : "Plug", title: name, keys: [P.pd], cls: "plg",
      onClose: () => { if (card._plug === P) { card._plug = null; card._plugLive = null; card._cmPopIds = null; card._sig = null; } },
      fill: body => plugBody(card, P, body)});
    if (card._cmPop) card._cmPop.plug = P;
    plugLoad(card, P);
    plugAvg(card, P);
    return true;
  }
  function plugUpdate(card) {
    const P = card._plug, p = card._cmPop;
    if (!P || !p || p.plug !== P || !p.api.isOpen()) return;
    plugPaint(card, P);
  }
  function plugBody(card, P, body) {
    const R = P.refs = {}, h = card._hass;
    R.hero = ce("div", "cw plh");
    R.v = ce("span", "plv num"); R.note = ce("span", "pln", "The plug isn't reachable from Home Assistant right now.");
    R.live = ce("div", "pll"); R.sk = ce("div", "plsk"); R.live.append(R.sk, lab("Live · last 2 min"));
    R.hero.append(lab("Power now"), R.v, R.note, R.live);
    const hist = ce("div", "cw plhist"), hd = ce("div", "plhd"), seg = ce("div", "plseg");
    seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "History range");
    for (const [hrs, t] of PLUG_RANGES) {
      const b = key(t, null, () => {
        if (P.range === hrs) return;
        P.range = hrs;
        for (const x of seg.children) x.setAttribute("aria-pressed", String(Number(x.dataset.h) === hrs));
        plugLoad(card, P); plugChart(card, P);
      }, {pressed: hrs === P.range, key: "rng" + hrs, aria: `Last ${t.replace(" h", " hours").replace(" d", " days")}`});
      b.dataset.h = String(hrs); seg.append(b);
    }
    hd.append(lab("Power history"), seg);
    R.ch = ce("div", "plch"); R.ax = ce("div", "plax"); R.mm = ce("div", "plmm");
    hist.append(hd, R.ch, R.ax, R.mm);
    R.stats = [];
    const st = ce("div", "plst");
    for (const [x, label] of PLUG_STATS) {
      if (!P.spec[x] || !stateObj(h, P.spec[x])) continue;
      const t = ce("div", "plt"), v = ce("span", "pltv num"); t.dataset.stat = x;
      t.append(lab(label), v); st.append(t); R.stats.push([x, v]);
    }
    R.avg = ce("p", "plavg"); R.avg.hidden = true;
    body.append(R.hero, hist);
    if (R.stats.length) body.append(st);
    body.append(R.avg);
    plugPaint(card, P);
    plugChart(card, P);
    plugAvgPaint(P);
  }
  /* The live parts: the paddle, the hero, the 2-minute strip, the tiles. */
  function plugPaint(card, P) {
    const h = card._hass, sp = P.spec, s = stateObj(h, sp.sw), off = dead(s), on = !off && s.state === "on", pd = P.pd, R = P.refs;
    pd.disabled = off;
    if (off) { pd.removeAttribute("aria-pressed"); pd.setAttribute("aria-label", `${P.name} power, Offline`); pd.title = "Offline"; }
    else { pd.setAttribute("aria-pressed", String(on)); pd.setAttribute("aria-label", `${P.name} power, ${on ? "On" : "Off"}`); pd.title = on ? "On" : "Off"; }
    if (!R.v) return;
    const ps = stateObj(h, sp.power), w = jamWatts(h, sp.power);
    R.hero.dataset.st = w ? "live" : "none";
    R.v.textContent = w || "No power data";
    R.note.hidden = !!w; R.live.hidden = !w;
    if (ps !== P.ps) { P.ps = ps; const v = num(h, sp.power); if (v != null) P.live.push([Date.now(), v * P.k]); }
    if (w) plugSpark(P);
    for (const [x, v] of R.stats) v.textContent = plugStatText(h, sp[x], x);
  }
  function plugSpark(P) {
    const box = P.refs.sk;
    if (!box) return;
    const now = Date.now(), t0 = now - 120e3;
    let i = 0;
    while (i + 1 < P.live.length && P.live[i + 1][0] <= t0) i++;
    P.live = P.live.slice(i);
    const pts = P.live.map(([t, v]) => [Math.max(t, t0), v]);
    if (pts.length && pts[pts.length - 1][0] < now) pts.push([now, pts[pts.length - 1][1]]);
    const W = Math.max(120, Math.round(box.clientWidth || 300)), H = Math.max(20, Math.round(box.clientHeight || 44)), hi = Math.max(1, ...pts.map(p => p[1])) * 1.15;
    const x = t => ((t - t0) / 120e3) * (W - 6) + 1, y = v => H - 3 - (v / hi) * (H - 8);
    const svg = sv("svg", {viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img"});
    const vals = pts.map(p => p[1]);
    svg.setAttribute("aria-label", vals.length ? `Last 2 minutes: ${fmtW(Math.min(...vals))} to ${fmtW(Math.max(...vals))}` : "Last 2 minutes: no readings yet");
    svg.dataset.n = String(P.live.length);
    svg.append(sv("line", {x1: 0, x2: W, y1: H - 3, y2: H - 3, class: "plgd"}));
    if (pts.length > 1) {
      const d = pts.map((p, j) => (j ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1)).join("");
      svg.append(sv("path", {d: d + `L${x(pts[pts.length - 1][0]).toFixed(1)} ${H - 3}L${x(pts[0][0]).toFixed(1)} ${H - 3}Z`, class: "plar"}), sv("path", {d, class: "plln"}));
    }
    if (pts.length) { const l = pts[pts.length - 1]; svg.append(sv("circle", {cx: x(l[0]).toFixed(1), cy: y(l[1]).toFixed(1), r: 3.5, class: "pldot"})); }
    box.replaceChildren(svg);
  }
  /* The power history of P.range hours: one call per range (kept 60 s); the first answer also seeds the live strip. */
  function plugLoad(card, P) {
    const hrs = P.range, mem = P.hist.get(hrs), h = card._hass;
    if (mem && (mem.busy || Date.now() - mem.at < 60e3)) return;
    const t1 = Date.now(), t0 = t1 - hrs * 3600e3, next = {at: t1, busy: true, t0, t1, pts: null};
    P.hist.set(hrs, next);
    if (!h || typeof h.callWS !== "function") { next.busy = false; next.pts = []; return; }
    h.callWS({type: "history/history_during_period", start_time: new Date(t0).toISOString(), end_time: new Date(t1).toISOString(),
      entity_ids: [P.spec.power], minimal_response: true, no_attributes: true}).then(res => {
      const raw = plugRows(res && res[P.spec.power], t0, t1, P.k), cur = num(card._hass, P.spec.power);
      if (cur != null && raw.length) raw.push([t1, cur * P.k]); // the current state holds until now
      next.sum = plugSummary(raw);
      next.pts = plugThin(raw, t0, t1, 300);
      if (!P.seeded) { // the strip starts from the last 2 minutes of history (the value held at its start included)
        P.seeded = true;
        const from = t1 - 120e3, first = P.live.length ? P.live[0][0] : Infinity;
        let held = null; const seed = [];
        for (const [t, v] of raw) { if (v === null || t >= first || t >= t1) continue; if (t <= from) held = [t, v]; else seed.push([t, v]); }
        P.live = [...(held ? [held] : []), ...seed, ...P.live];
      }
    }, () => { next.pts = []; next.sum = null; }).then(() => {
      next.busy = false;
      if (card._plug === P && P.refs.ch) { plugChart(card, P); if (P.refs.hero && P.refs.hero.dataset.st === "live") plugSpark(P); }
    });
  }
  /* ≈ kWh / day over the last 7 days: each day's highest reading of the daily energy sensor (it resets at midnight), the
     days before today. */
  function plugAvg(card, P) {
    const h = card._hass, id = P.spec.today;
    if (!id || !stateObj(h, id) || !h || typeof h.callWS !== "function") return;
    const t1 = Date.now(), t0 = t1 - 7 * 864e5, wh = /^Wh$/i.test(unitOf(h, id)) ? 1e-3 : 1;
    h.callWS({type: "history/history_during_period", start_time: new Date(t0).toISOString(), end_time: new Date(t1).toISOString(),
      entity_ids: [id], minimal_response: true, no_attributes: true}).then(res => {
      const days = new Map(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
      for (const [t, v] of plugRows(res && res[id], t0, t1, wh)) {
        if (v === null || t >= +d0) continue;
        const d = new Date(t); d.setHours(0, 0, 0, 0);
        days.set(+d, Math.max(days.get(+d) || 0, v));
      }
      P.avg = days.size ? [...days.values()].reduce((a, b) => a + b, 0) / days.size : null;
    }, () => { P.avg = null; }).then(() => { if (card._plug === P) plugAvgPaint(P); });
  }
  function plugAvgPaint(P) {
    const n = P.refs.avg;
    if (!n) return;
    n.hidden = P.avg == null;
    if (P.avg != null) n.textContent = `≈ ${P.avg < 10 ? P.avg.toFixed(1) : Math.round(P.avg)} kWh/day avg (7 d)`;
  }
  function plugChart(card, P) {
    const R = P.refs, wrap = R.ch;
    if (!wrap) return;
    const mem = P.hist.get(P.range), hrs = P.range;
    wrap.textContent = ""; R.ax.textContent = ""; R.mm.textContent = "";
    wrap.dataset.range = String(hrs);
    if (!mem || !mem.pts) { wrap.append(ce("span", "plnd", "Loading…")); return; }
    const pts = mem.pts, ok = pts.filter(p => p[1] !== null);
    if (!ok.length) { wrap.append(ce("span", "plnd", "No power readings in this range.")); return; }
    const W = Math.max(200, Math.round(wrap.clientWidth || 380)), H = Math.max(64, Math.round(wrap.clientHeight || 150)), top = 18, base = H - 2;
    const sum = mem.sum || plugSummary(pts), step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000].find(s => s * 2 >= sum.hi) || Math.ceil(sum.hi / 2);
    const hi = Math.max(step * 2, 1), x = t => ((t - mem.t0) / (mem.t1 - mem.t0)) * (W - 8) + 4, y = v => base - (Math.max(0, v) / hi) * (base - top);
    const svg = sv("svg", {viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img",
      "aria-label": `Power, last ${hrs === 168 ? "7 days" : hrs + (hrs === 1 ? " hour" : " hours")}: ${fmtW(sum.lo)} to ${fmtW(sum.hi)}, average ${fmtW(sum.avg)}`});
    svg.dataset.n = String(pts.length);
    for (const g of [0, step, step * 2]) {
      svg.append(sv("line", {x1: 0, x2: W, y1: y(g).toFixed(1), y2: y(g).toFixed(1), class: "plgd"}));
      if (g) { const tx = sv("text", {x: 2, y: (y(g) - 5).toFixed(1), class: "plgl"}); tx.textContent = fmtW(g); svg.append(tx); }
    }
    // one path per run of numbers (a gap breaks the line)
    const runs = [];
    let run = [];
    for (const p of pts) { if (p[1] === null) { if (run.length) runs.push(run); run = []; } else run.push(p); }
    if (run.length) runs.push(run);
    for (const r of runs) {
      const d = r.map((p, j) => (j ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1)).join("");
      svg.append(sv("path", {d: d + `L${x(r[r.length - 1][0]).toFixed(1)} ${base}L${x(r[0][0]).toFixed(1)} ${base}Z`, class: "plar"}));
      svg.append(sv("path", {d: r.length > 1 ? d : d + "h.01", class: "plln"}));
    }
    const last = ok[ok.length - 1];
    svg.append(sv("circle", {cx: x(last[0]).toFixed(1), cy: y(last[1]).toFixed(1), r: 4.5, class: "pldot"}));
    // crosshair: the nearest reading under the pointer (mouse hover, a touch)
    const xh = sv("line", {y1: top - 4, y2: base, class: "plx"}), mk = sv("circle", {r: 4, class: "pldot"}), tip = ce("span", "pltip");
    xh.style.display = mk.style.display = "none"; tip.hidden = true;
    svg.append(xh, mk);
    const show = e => {
      const r = svg.getBoundingClientRect(), t = mem.t0 + ((e.clientX - r.left - 4) / Math.max(1, r.width - 8)) * (mem.t1 - mem.t0);
      let lo = 0, hi2 = ok.length - 1;
      while (lo < hi2) { const m = (lo + hi2) >> 1; if (ok[m][0] < t) lo = m + 1; else hi2 = m; }
      const p = lo > 0 && Math.abs(ok[lo - 1][0] - t) < Math.abs(ok[lo][0] - t) ? ok[lo - 1] : ok[lo];
      const px = x(p[0]), py = y(p[1]);
      xh.setAttribute("x1", px.toFixed(1)); xh.setAttribute("x2", px.toFixed(1)); mk.setAttribute("cx", px.toFixed(1)); mk.setAttribute("cy", py.toFixed(1));
      xh.style.display = mk.style.display = "";
      tip.textContent = `${fmtW(p[1])} · ${plugWhen(card, p[0], hrs)}`; tip.hidden = false;
      tip.style.left = Math.max(70, Math.min(W - 70, px)) + "px";
    };
    const hide = () => { xh.style.display = mk.style.display = "none"; tip.hidden = true; };
    wrap.onpointermove = wrap.onpointerdown = e => show(e);
    wrap.onpointerleave = e => { if (e.pointerType === "mouse") hide(); };
    wrap.append(svg, tip);
    R.ax.append(ce("span", "", plugWhen(card, mem.t0, hrs)), ce("span", "", "Now"));
    for (const [l, v] of [["Min", sum.lo], ["Avg", sum.avg], ["Max", sum.hi]]) { const c = ce("span"); c.dataset.mm = l.toLowerCase(); c.append(lab(l), ce("span", "num", fmtW(v))); R.mm.append(c); }
  }

  /* ---------- jam-scenes: pill keys (phone: a 4-up grid of rounded keys); the chosen one presses in ---------- */
  R["jam-scenes"] = (card, b) => {
    const c = card._config, h = card._hass, kio = c.size === "kiosk";
    const cur = c.current_entity ? stateObj(h, c.current_entity) : null, want = cur && !dead(cur) ? lc(String(cur.state).trim()) : null;
    let newest = null, newT = -Infinity;
    for (const sc of c.scenes) { const t = jamSceneTime(stateObj(h, sc.entity)); if (t > newT) { newT = t; newest = sc.entity; } }
    const curT = cur && cur.last_changed ? Date.parse(cur.last_changed) : NaN, bySel = !newest || (!!want && curT > newT);
    const row = ce("div", "cm scn" + (kio ? " kio" : "") + (c.layout === "grid" ? " grid" : ""));
    row.setAttribute("role", "group"); row.setAttribute("aria-label", "Scenes");
    for (const sc of c.scenes) {
      const name = friendly(h, sc.entity, sc.name), obj = String(sc.entity).split(".")[1].replace(/_/g, " ");
      const on = bySel ? !!want && (lc(String(name).trim()) === want || obj === want) : sc.entity === newest, s = stateObj(h, sc.entity);
      const k = key(name, null, () => jamCall(k, card._hass, sc.entity.split(".")[0], "turn_on", {...(sc.data || {}), entity_id: sc.entity}, "start"),
        {pressed: on, key: sc.entity, cls: !s || s.state === "unavailable" ? "dash" : ""});
      row.append(k);
    }
    b.append(row);
    return true;
  };

  /* ---------- jam-house: the house strip (inside, outside, the front door, who's home) ---------- */
  const TAGS = ["#3f6fb5", "#2a7a74", "#b8476f", "#7a5a9a", "#8a6a2a", "#4a6a7a"];
  function doorState(h, id) {
    const ls = stateObj(h, id);
    if (!ls || dead(ls)) return {sev: "off", word: OFFLINE};
    if (!lockAlert(ls)) return {sev: "ok", word: ls.state === "locked" ? "Locked" : fmtState(h, ls)};
    const people = Object.values(h.states).filter(x => /^person\./.test(x.entity_id));
    const anyone = !people.length || people.some(p => p.state === "home");
    const warn = !dark(h) && anyone && ls.state !== "jammed";
    return {sev: warn ? "warn" : "alert", word: (warn ? "▲ " : "") + (ls.state === "open" ? "Open" : ls.state === "jammed" ? "Jammed" : "Unlocked")};
  }
  function lockKey(card, id, d, cls) {
    const k = key("Lock", "lock", () => jamCall(k, card._hass, "lock", "lock", {entity_id: id}, "run", "Couldn't lock the door"), {cls: (d.sev === "warn" ? "or" : "red") + (cls ? " " + cls : ""), key: "lock"});
    return k;
  }
  R["jam-house"] = (card, b) => {
    const c = card._config, h = card._hass;
    const root = ce("div", "cm cw hs");
    const tp = ce("div", "tp"), L = ce("div"), Rt = ce("div", "rt");
    const ins = stateObj(h, c.inside_entity), hum = stateObj(h, c.humidity_entity || c.inside_humidity_entity);
    const n = x => (x && !dead(x) && isFinite(Number(x.state)) ? Math.round(Number(x.state)) : null);
    L.append(lab("Inside"));
    const big = ce("div", "big num", n(ins) == null ? "—" : n(ins) + "°");
    if (n(hum) != null) big.append(ce("small", "num", `${n(hum)} %`));
    L.append(big);
    const out = stateObj(h, c.outside_entity), wx = /^weather\./.test(c.outside_entity || "");
    const ot = out && !dead(out) ? (wx ? out.attributes.temperature : out.state) : null;
    Rt.append(lab("Outside"));
    const ob = ce("div", "big num", ot == null || !isFinite(Number(ot)) ? "—" : Math.round(Number(ot)) + "°");
    if (wx && out && !dead(out)) ob.append(ce("span", "w", " " + lc(conditionWord(out.state)).replace(/ night$/, "")));
    Rt.append(ob);
    // the two halves are the two doors (1.1.0): inside = indoor climate, outside = the forecast (else HA's more-info)
    tp.append(halfKey(L, "inside", `Inside, ${big.textContent.replace(/ %$/, " % humidity")}`, () => (climSpec(card) ? climPop(card) : moreInfo(card, c.inside_entity))),
      halfKey(Rt, "outside", `Outside, ${ob.textContent.trim()}`, () => (wxSpec(card) ? wxPop(card) : moreInfo(card, c.outside_entity))));
    root.append(tp);
    if (c.lock_entity) {
      const d = doorState(h, c.lock_entity), dr = ce("div", "dr");
      dr.append(ind("led", d.sev !== "off", d.sev === "ok" ? "var(--cok)" : d.sev === "warn" ? "var(--cwarn)" : d.sev === "alert" ? "var(--calert)" : null));
      const w = ce("span", "w", "Front door"), sw = ce("span", "dw " + d.sev, d.word);
      w.append(sw); dr.append(w);
      asButton(w, () => moreInfo(card, c.lock_entity)); w.setAttribute("aria-label", `Front door: ${d.word}`); // the words open the lock's details
      if (d.sev === "warn" || d.sev === "alert") dr.append(lockKey(card, c.lock_entity, d));
      root.append(dr);
    }
    const people = (c.people || []).map((x, i) => (typeof x === "string" ? {entity: x, color: TAGS[i % TAGS.length]} : {color: TAGS[i % TAGS.length], ...x}));
    if (people.length) {
      const ppl = ce("div", "ppl");
      for (const p of people) {
        const ps = stateObj(h, p.entity), home = !!ps && ps.state === "home", nm = String(p.name || friendly(h, p.entity)).trim().split(/\s+/)[0];
        const sp = ce("span", home ? "" : "away"), tag = ce("i", "ptag", (nm[0] || "?").toUpperCase());
        tag.style.setProperty("--c", p.color); tag.setAttribute("aria-hidden", "true");
        sp.append(tag, document.createTextNode(nm + (home ? "" : " · out")));
        ppl.append(sp);
      }
      root.append(ppl);
    }
    b.append(root);
    if (card._cmPop && card._cmPop.live) fillPop(card);
    return true;
  };
  /* A half of the house strip as one button (label + number, keyboard too): the inside / outside pop-up. */
  function halfKey(box, k, label, run) {
    const b = ce("button", "half " + (k === "outside" ? "rt" : "lt")); b.type = "button"; b.dataset.key = k;
    b.append(...box.childNodes); b.setAttribute("aria-label", label + ": details"); b.setAttribute("aria-haspopup", "dialog");
    b.addEventListener("click", e => { e.stopPropagation(); run(); });
    return b;
  }

  /* ---------- the house's two pop-ups (1.1.0, Isaac: "Tapping on the indoor temp gave indoor climate stats with some graphs.
     ... Tapping the outdoor side showed a popup of a 5 day weather forecast with info from open weathermap") ----------
     Opened from jam-house (the two halves of the strip) and from the kiosk home (the two parts of its facts line).
     Options on both cards: inside_more (default on): false = HA's more-info instead, or {temperature, humidity, air_quality,
     pm25 (entity, or false), rooms: [{name?, temperature, humidity?}] (default: the members of the temperature group, each
     paired with the humidity group's member of the same device / name), hours (24)}; outside_more (default on for a weather
     entity): false, or {entity (weather.*), days (5), forecast_type (daily, else twice_daily / hourly as the entity offers)}.
     Inside: now (temperature, humidity, air word + PM2.5), the rooms (now + a 24 h sparkline each on one shared scale per
     measure, so rooms compare at a glance; no colour: the name is the label), the house's 24 h temperature and humidity
     graphs (jam-graph: one series each in ink, one axis, crosshair). Outside: now (glyph, temperature, the condition, high /
     low), the details (feels like, humidity, wind, pressure, UV, clouds; the OpenWeatherMap sensors fill what the weather
     entity lacks), the next days (glyph, a low-high bar on one scale for all days with today's temperature on it, rain
     chance / amount, wind) and the source as a footnote. Kiosks: centred, two columns, nothing scrolls on the iPad / Echo. */
  const num = (h, id) => { const s = stateObj(h, id); return s && !dead(s) && s.state !== "" && isFinite(Number(s.state)) ? Number(s.state) : null; };
  const unitOf = (h, id) => { const s = stateObj(h, id); return (s && s.attributes.unit_of_measurement) || ""; };
  const capFirst = t => (t ? t[0].toUpperCase() + t.slice(1) : t);
  /* A room's name for a sensor: its area, else its name without "sensor" / "temperature". */
  function roomName(h, id) {
    const a = area(h, id);
    if (a) return a;
    return capFirst(String(friendly(h, id)).replace(/\b(sensor|temperature|temp|humidity)\b/gi, " ").replace(/\s+/g, " ").trim()) || id;
  }
  function climSpec(card) {
    const c = card._config, h = card._hass, kio = card.localName === "jam-kiosk", more = c.inside_more;
    if (more === false || !h) return null;
    const o = more && typeof more === "object" ? more : {};
    const temp = o.temperature || c.inside_entity;
    if (!temp || !stateObj(h, temp)) return null;
    const hum = o.humidity || c.humidity_entity || c.inside_humidity_entity || null;
    const aq = o.air_quality || (kio ? c.aq_entity : c.inside_aq && typeof c.inside_aq === "object" ? c.inside_aq.entity : c.inside_aq) || null;
    const pmAuto = aq && /_air_quality$/.test(aq) ? aq.replace(/_air_quality$/, "_pm2_5") : null;
    const pm = o.pm25 === false ? null : o.pm25 || (pmAuto && stateObj(h, pmAuto) ? pmAuto : null);
    const members = id => { const s = stateObj(h, id), m = s && s.attributes && s.attributes.entity_id; return Array.isArray(m) ? m.filter(x => typeof x === "string" && stateObj(h, x)) : []; };
    let rooms;
    if (Array.isArray(o.rooms)) rooms = o.rooms.map(r => (typeof r === "string" ? {temperature: r} : r)).filter(r => r && stateObj(h, r.temperature))
      .map(r => ({name: r.name || roomName(h, r.temperature), temperature: r.temperature, humidity: r.humidity || null}));
    else {
      const hm = hum ? members(hum) : [], dev = id => h.entities && h.entities[id] && h.entities[id].device_id;
      rooms = members(temp).map(t => ({name: roomName(h, t), temperature: t,
        humidity: hm.find(x => x === t.replace(/temperature/, "humidity")) || hm.find(x => dev(x) && dev(x) === dev(t)) || null}));
    }
    const house = (h.config && h.config.location_name) || "Home";
    // kicker: the card's title (jam-house), else the house for a group of sensors, the room for one sensor (the kitchen kiosk)
    const title = (!kio && c.title) || (members(temp).length ? house : roomName(h, temp));
    return {temp, hum: hum && stateObj(h, hum) ? hum : null, aq: aq && stateObj(h, aq) ? aq : null, pm, rooms, hours: Number(o.hours) > 0 ? Number(o.hours) : 24, title, kio};
  }
  function wxSpec(card) {
    const c = card._config, h = card._hass, kio = card.localName === "jam-kiosk", more = c.outside_more;
    if (more === false || !h) return null;
    const o = more && typeof more === "object" ? more : {};
    const now = kio ? (c.now || []).find(x => x && x.type === "weather") : null;
    const id = o.entity || (kio ? now && now.entity : c.outside_entity);
    if (!/^weather\./.test(id || "") || !stateObj(h, id)) return null;
    const title = (!kio && c.title) || (h.config && h.config.location_name) || "Home";
    return {entity: id, days: Math.max(1, Math.min(8, Number(o.days) || 5)), type: o.forecast_type || null, temp: (now && now.temperature_entity) || null, title, kio};
  }
  /* A readout: the value big, its label under it (Plex Mono), an optional small line; a button to the sensor's details. */
  function readout(card, id, value, label, small) {
    const b = ce(id ? "button" : "div", "rd"); if (id) { b.type = "button"; b.dataset.key = "rd:" + id; b.addEventListener("click", e => { e.stopPropagation(); moreInfo(card, id); }); }
    b.append(ce("span", "rv num", value), lab(label));
    if (small) b.append(ce("span", "rs", small));
    return b;
  }
  /* A 24 h sparkline (one series, ink, 1.75px) on a given scale; aria-label / title carry the range in words. */
  function spark(pts, t0, t1, lo, hi, words) {
    const NS = "http://www.w3.org/2000/svg", W = 72, H = 26, svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("class", C("spkl")); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", words);
    const tt = document.createElementNS(NS, "title"); tt.textContent = words; svg.append(tt);
    const ok = (pts || []).filter(p => p[1] !== null);
    if (ok.length < 2 || !(hi > lo)) { const g = document.createElementNS(NS, "path"); g.setAttribute("d", `M2 ${H / 2}H${W - 2}`); g.setAttribute("class", C("spn")); svg.append(g); return svg; }
    const x = t => 2 + (t - t0) / (t1 - t0) * (W - 6), y = v => 3 + (hi - v) / (hi - lo) * (H - 6);
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", ok.map((q, i) => (i ? "L" : "M") + x(q[0]).toFixed(1) + " " + y(q[1]).toFixed(1)).join(""));
    const e = document.createElementNS(NS, "circle"), l = ok[ok.length - 1];
    e.setAttribute("cx", x(l[0]).toFixed(1)); e.setAttribute("cy", y(l[1]).toFixed(1)); e.setAttribute("r", "2.5");
    svg.append(p, e);
    return svg;
  }
  /* Room histories for the sparklines: one history call for every room sensor, through jam-graph's own preparation
     (JamGraph.prep: numeric states, gaps dropped, <= 240 points); kept 5 minutes on the card. */
  function climHistory(card, sp) {
    const h = card._hass, ids = [...new Set(sp.rooms.flatMap(r => [r.temperature, r.humidity]).filter(Boolean))], G = customElements.get("jam-graph");
    const key = ids.join(",") + "|" + sp.hours, mem = card._cmHist;
    if (!ids.length || !G || !h || typeof h.callWS !== "function") return null;
    if (mem && mem.key === key && (mem.busy || Date.now() - mem.at < 300e3)) return mem.data ? mem : null;
    const t1 = Date.now(), t0 = t1 - sp.hours * 3600e3, next = {key, at: t1, busy: true, data: mem && mem.key === key ? mem.data : null, t0, t1};
    card._cmHist = next;
    h.callWS({type: "history/history_during_period", start_time: new Date(t0).toISOString(), end_time: new Date(t1).toISOString(), entity_ids: ids,
      minimal_response: true, no_attributes: true, significant_changes_only: false}).then(res => {
      next.data = Object.fromEntries(ids.map(id => [id, G.prep(res && res[id], t0, t1, "line", sp.hours)])); next.t0 = t0; next.t1 = t1;
    }, () => { next.data = next.data || {}; }).then(() => { next.busy = false; if (card._cmHist === next && card._cmPop && card._cmPop.kind === "clim") fillPop(card); });
    return next.data ? next : null;
  }
  /* The house graphs: jam-graph cards (one series each, in ink), kept on the card while its pop-up refills. */
  function climGraph(card, sp, id, title, kio) {
    const G = card._cmGraphs || (card._cmGraphs = new Map());
    const cfg = {type: "custom:jam-graph", title, entities: [{entity: id, name: sp.rooms.length ? "House" : title, color: "var(--fg)"}], hours_to_show: sp.hours, show_current: false, height: kio ? 104 : 120};
    const key = JSON.stringify(cfg);
    let g = G.get(id);
    if (!g || g._cmKey !== key) {
      if (!customElements.get("jam-graph")) return null;
      g = document.createElement("jam-graph"); g._cmKey = key; g.setConfig(cfg); G.set(id, g);
    }
    g.toggleAttribute("data-kio", !!kio);
    g.hass = card._hass;
    return g;
  }
  function climPop(card) {
    const sp = climSpec(card); if (!sp) return;
    const ids = [sp.temp, sp.hum, sp.aq, sp.pm, ...sp.rooms.flatMap(r => [r.temperature, r.humidity])].filter(Boolean);
    card._cmPopIds = ids; card._sig = null;
    popup(card, {kicker: sp.title, title: "Inside", kiosk: sp.kio, cls: "clim", onClose: () => { card._cmPopIds = null; card._sig = null; }, fill: body => {
      const s2 = climSpec(card) || sp, h = card._hass, kio = s2.kio;
      if (card._cmPop) card._cmPop.kind = "clim";
      // now: temperature, humidity, the air
      const now = ce("div", "cw rds"), t = num(h, s2.temp), hu = s2.hum ? num(h, s2.hum) : null;
      now.append(readout(card, s2.temp, t == null ? "—" : Math.round(t * 10) / 10 + "°", "Temperature"));
      if (s2.hum) now.append(readout(card, s2.hum, hu == null ? "—" : Math.round(hu) + " %", "Humidity"));
      if (s2.aq) {
        const a = stateObj(h, s2.aq), w = a && !dead(a) ? aqWord(a.state) : null, pm = s2.pm ? num(h, s2.pm) : null;
        const r = readout(card, s2.aq, w || OFFLINE, "Air", pm != null ? `PM2.5 ${Math.round(pm)} ${unitOf(h, s2.pm) || "µg/m³"}` : null);
        r.classList.add(C("word")); now.append(r);
      }
      // rooms: now + a sparkline each (one scale per measure for every room)
      let rooms = null;
      if (s2.rooms.length) {
        const mem = climHistory(card, s2), d = mem && mem.data;
        const scale = key => { let lo = Infinity, hi = -Infinity; for (const r of s2.rooms) for (const p of (d && r[key] && d[r[key]]) || []) if (p[1] !== null) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } return [lo, hi]; };
        const [tl, th] = scale("temperature"), [hl, hh] = scale("humidity"), anyHum = s2.rooms.some(r => r.humidity);
        const tbl = ce("div", "cw rms" + (anyHum ? "" : " nohum")); // no header: the values carry their units
        for (const r of s2.rooms) {
          const row = ce("button", "rm"); row.type = "button"; row.dataset.key = "room:" + r.temperature;
          row.addEventListener("click", e => { e.stopPropagation(); moreInfo(card, r.temperature); });
          const tv = num(h, r.temperature), hv = r.humidity ? num(h, r.humidity) : null, range = (pts, f) => { const v = (pts || []).filter(p => p[1] !== null).map(p => p[1]); return v.length ? `${f(Math.min(...v))} to ${f(Math.max(...v))}` : "no history yet"; };
          const deg = v => Math.round(v) + "°", pc = v => Math.round(v) + " %";
          const cell = (pts, lo, hi, val, words) => { const c2 = ce("span", "rmc"); c2.append(spark(pts, mem ? mem.t0 : 0, mem ? mem.t1 : 1, lo, hi, words), ce("span", "rmv num", val)); return c2; };
          row.append(ce("span", "rmn", r.name),
            cell(d && d[r.temperature], tl, th, tv == null ? "—" : Math.round(tv) + "°", `${r.name} temperature, last ${s2.hours} h: ${range(d && d[r.temperature], deg)}`),
            anyHum ? (r.humidity ? cell(d && d[r.humidity], hl, hh, hv == null ? "—" : Math.round(hv) + " %", `${r.name} humidity, last ${s2.hours} h: ${range(d && d[r.humidity], pc)}`) : ce("span", "rmc")) : "");
          row.setAttribute("aria-label", `${r.name}: ${tv == null ? "no reading" : Math.round(tv) + " degrees"}${hv != null ? ", " + Math.round(hv) + " % humidity" : ""}`);
          tbl.append(row);
        }
        rooms = blk(`Rooms · last ${s2.hours} h`, tbl);
      }
      // the house's graphs
      const gs = [climGraph(card, s2, s2.temp, "Temperature", kio), s2.hum ? climGraph(card, s2, s2.hum, "Humidity", kio) : null].filter(Boolean);
      const graphs = gs.length ? blk(s2.rooms.length ? `House · last ${s2.hours} h` : `Last ${s2.hours} h`, ...gs) : null;
      if (graphs) graphs.classList.add(C("gph"));
      if (kio) { const two = ce("div", "kp2"), L = ce("div"), Rc = ce("div"); L.append(now); if (rooms) L.append(rooms); if (graphs) Rc.append(graphs); two.append(L, Rc); body.append(two); }
      else body.append(...[now, rooms, graphs].filter(Boolean));
    }, live: true});
  }
  /* ---------- the outside pop-up: now, the details, the next days ---------- */
  const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const uvWord = v => (v < 3 ? "low" : v < 6 ? "moderate" : v < 8 ? "high" : v < 11 ? "very high" : "extreme");
  /* Forecast items -> days [{d, hi, lo, cond, pp, pr, wind}] from today on (daily as is; twice_daily / hourly folded per day:
     high / low, the daytime condition seen most, the highest rain chance, the rain summed, the strongest wind). */
  function wxDays(fc, type, n) {
    const by = new Map(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    for (const x of fc || []) {
      const d = new Date(x.datetime); if (!isFinite(d)) continue;
      const day = new Date(d); day.setHours(0, 0, 0, 0);
      if (day < d0) continue;
      const k = +day; let g = by.get(k);
      if (!g) by.set(k, g = {d: day, hi: -Infinity, lo: Infinity, conds: new Map(), pp: null, pr: null, wind: null, unit: null});
      const t = Number(x.temperature), tl = Number(x.templow);
      if (isFinite(t)) { g.hi = Math.max(g.hi, t); g.lo = Math.min(g.lo, t); }
      if (x.templow != null && isFinite(tl)) g.lo = Math.min(g.lo, tl);
      const hr = d.getHours(), day2 = x.is_daytime != null ? !!x.is_daytime : type !== "hourly" || (hr >= 8 && hr < 20);
      if (x.condition && day2) g.conds.set(x.condition, (g.conds.get(x.condition) || 0) + 1);
      else if (x.condition && !g.conds.size) g.conds.set(x.condition, .5);
      if (x.precipitation_probability != null && isFinite(Number(x.precipitation_probability))) g.pp = Math.max(g.pp || 0, Number(x.precipitation_probability));
      if (x.precipitation != null && isFinite(Number(x.precipitation))) g.pr = (g.pr || 0) + Number(x.precipitation);
      if (x.wind_speed != null && isFinite(Number(x.wind_speed))) g.wind = Math.max(g.wind || 0, Number(x.wind_speed));
    }
    return [...by.values()].sort((a, b) => a.d - b.d).slice(0, n).map(g => ({...g, cond: [...g.conds.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0])[0] || null,
      hi: isFinite(g.hi) ? g.hi : null, lo: isFinite(g.lo) ? g.lo : null}));
  }
  /* The forecast subscription while the pop-up is open (weather/subscribe_forecast: daily, else twice_daily / hourly as
     supported_features offers; a failure tries the next one; the legacy forecast attribute when nothing answers). */
  function wxSubscribe(card, sp, onData) {
    const h = card._hass, s = stateObj(h, sp.entity), sf = Number(s && s.attributes.supported_features) || 0;
    const types = sp.type ? [sp.type] : ["daily", "twice_daily", "hourly"].filter(t => !sf || sf & {daily: 1, hourly: 2, twice_daily: 4}[t]);
    const st = {unsub: null, closed: false};
    const legacy = () => { const f = s && s.attributes.forecast; if (Array.isArray(f) && !st.closed) onData(f, "daily"); };
    const go = i => {
      if (st.closed) return;
      if (i >= types.length || !h.connection || typeof h.connection.subscribeMessage !== "function") { legacy(); return; }
      try {
        h.connection.subscribeMessage(ev => { if (!st.closed) onData((ev && ev.forecast) || [], types[i]); }, {type: "weather/subscribe_forecast", forecast_type: types[i], entity_id: sp.entity})
          .then(u => { if (st.closed) { try { u(); } catch (e) { /* gone */ } } else st.unsub = u; }, () => go(i + 1));
      } catch (e) { go(i + 1); }
    };
    go(0);
    return () => { st.closed = true; if (st.unsub) { try { st.unsub(); } catch (e) { /* gone */ } st.unsub = null; } };
  }
  function wxPop(card) {
    const sp = wxSpec(card); if (!sp) return;
    const obj = sp.entity.split(".")[1], extra = ["uv_index", "wind_gust_speed"].map(k => `sensor.${obj}_${k}`).filter(id => stateObj(card._hass, id));
    card._cmPopIds = [sp.entity, sp.temp, ...extra].filter(Boolean); card._sig = null;
    const fc = {items: null, type: null};
    let stop = null;
    popup(card, {kicker: sp.title, title: "Outside", kiosk: sp.kio, cls: "wxp", onClose: () => { if (stop) stop(); card._cmPopIds = null; card._sig = null; }, live: true, fill: body => {
      const h = card._hass, s = stateObj(h, sp.entity), a = (s && s.attributes) || {}, kio = sp.kio, off = dead(s);
      const tu = a.temperature_unit && /C$/.test(a.temperature_unit) ? "°" : "°";
      const days = wxDays(fc.items, fc.type, sp.days), today = days[0] && +days[0].d === new Date().setHours(0, 0, 0, 0) ? days[0] : null;
      // now
      const tNow = sp.temp && num(h, sp.temp) != null ? num(h, sp.temp) : Number(a.temperature);
      const nowBox = ce("div", "cw wxn"), top = ce("div", "wxt");
      const word = off ? OFFLINE : capFirst(lc(conditionWord(s.state)));
      const tx = ce("span", "wxw"); tx.append(ce("span", "wxb num", off || !isFinite(tNow) ? "—" : Math.round(tNow) + tu), ce("span", "wxc", word));
      if (today && today.hi != null) tx.append(ce("span", "wxs num", `High ${Math.round(today.hi)}${tu} · low ${Math.round(today.lo)}${tu}`));
      top.append(off ? ce("span") : wxGlyph(s.state, s.state === "clear-night"), tx);
      nowBox.append(top);
      // the details (what the entity has, else the OpenWeatherMap sensors)
      const sens = k => num(h, `sensor.${obj}_${k}`), fin = v => v != null && v !== "" && isFinite(Number(v));
      const det = [];
      if (fin(a.apparent_temperature)) det.push(["Feels like", Math.round(a.apparent_temperature) + tu]);
      if (fin(a.humidity)) det.push(["Humidity", Math.round(a.humidity) + " %"]);
      if (fin(a.wind_speed)) {
        const gust = fin(a.wind_gust_speed) ? Number(a.wind_gust_speed) : sens("wind_gust_speed"), dir = fin(a.wind_bearing) ? COMPASS[Math.round(Number(a.wind_bearing) / 45) % 8] : "";
        det.push(["Wind", `${Math.round(a.wind_speed)} ${a.wind_speed_unit || ""}${dir ? " " + dir : ""}`.trim(), gust != null && gust > Number(a.wind_speed) ? `gusts ${Math.round(gust)}` : null]);
      }
      if (fin(a.pressure)) det.push(["Pressure", `${Number(a.pressure).toLocaleString((h.locale && h.locale.language) || undefined, {maximumFractionDigits: Number(a.pressure) < 100 ? 2 : 0})} ${a.pressure_unit || ""}`.trim()]);
      const uv = fin(a.uv_index) ? Number(a.uv_index) : sens("uv_index");
      if (uv != null) det.push(["UV index", `${Math.round(uv)} · ${uvWord(uv)}`]);
      if (fin(a.cloud_coverage)) det.push(["Clouds", Math.round(a.cloud_coverage) + " %"]);
      if (det.length && !off) {
        const g = ce("dl", "wxd");
        for (const [k, v, sm] of det) { const it = ce("div", "wxi"); it.append(ce("dt", "lab", k), ce("dd", "num", v + (sm ? " · " + sm : ""))); g.append(it); }
        nowBox.append(g);
      }
      // the next days
      const list = ce("div", "cw wxf");
      if (!days.length) list.append(ce("span", "note", fc.items ? "No forecast from this weather service." : "Loading the forecast…"));
      else {
        const LO = Math.min(...days.map(x => x.lo).filter(v => v != null)), HI = Math.max(...days.map(x => x.hi).filter(v => v != null)), span = HI - LO || 1;
        const pu = a.precipitation_unit || "", wu = a.wind_speed_unit || "";
        for (const [i, x] of days.entries()) {
          const row = ce("div", "fd" + (i === 0 && today ? " today" : ""));
          const name = i === 0 && today ? "Today" : x.d.toLocaleDateString((h.locale && h.locale.language) || undefined, {weekday: "short"});
          const bar = ce("span", "fbar"), fill = ce("i");
          if (x.hi != null && x.lo != null) { fill.style.left = ((x.lo - LO) / span * 100).toFixed(1) + "%"; fill.style.right = ((HI - x.hi) / span * 100).toFixed(1) + "%"; bar.append(fill); }
          if (i === 0 && today && isFinite(tNow) && tNow >= LO - .5 && tNow <= HI + .5) { const dot = ce("b", "fnow"); dot.style.left = ((Math.min(HI, Math.max(LO, tNow)) - LO) / span * 100).toFixed(1) + "%"; bar.append(dot); }
          bar.setAttribute("aria-hidden", "true");
          const sub = [x.cond ? capFirst(lc(conditionWord(x.cond))).replace(/ night$/, "") : null,
            x.pp != null && x.pp > 0 ? `rain ${Math.round(x.pp)} %` : null, x.pr != null && x.pr > 0 ? `${Math.round(x.pr * 100) / 100} ${pu}`.trim() : null,
            x.wind != null ? `wind ${Math.round(x.wind)} ${wu}`.trim() : null].filter(Boolean).join(" · ");
          row.append(ce("span", "fdn", name), x.cond ? wxGlyph(x.cond, false) : ce("span"), ce("span", "flo num", x.lo == null ? "—" : Math.round(x.lo) + "°"), bar,
            ce("span", "fhi num", x.hi == null ? "—" : Math.round(x.hi) + "°"), ce("span", "fds", sub));
          row.setAttribute("role", "listitem");
          row.setAttribute("aria-label", `${name}: ${sub}, low ${x.lo == null ? "unknown" : Math.round(x.lo)}, high ${x.hi == null ? "unknown" : Math.round(x.hi)} degrees`);
          list.append(row);
        }
        list.setAttribute("role", "list");
      }
      const next = blk(days.length > 1 ? `Next ${days.length} days` : "Forecast", list);
      const foot = a.attribution ? ce("span", "attr", String(a.attribution)) : null;
      if (kio) { const two = ce("div", "kp2"), L = ce("div"), Rc = ce("div"); L.append(nowBox); if (foot) L.append(foot); Rc.append(next); two.append(L, Rc); body.append(two); }
      else body.append(...[nowBox, next, foot].filter(Boolean));
    }});
    if (card._cmPop) card._cmPop.kind = "wx";
    stop = wxSubscribe(card, sp, (items, type) => { fc.items = items; fc.type = type; if (card._cmPop && card._cmPop.kind === "wx") fillPop(card); });
  }

  /* ---------- jam-heading: the room head ("Living room" + "73.6° · 62%") ---------- */
  R["jam-heading"] = (card, b) => {
    const c = card._config, h = card._hass;
    if (c.size === "small") { const g = ce("div", "cm gh"); g.append(lab(c.title)); b.append(g); return true; } // a group label over a hairline
    const r = ce("div", "cm rh");
    r.append(ce("span", "rt", c.title));
    const vals = (c.entities || []).map(id => { const s = stateObj(h, id); if (dead(s)) return null; const v = Number(s.state), u = s.attributes.unit_of_measurement || "";
      return isFinite(v) ? (u === "%" ? Math.round(v) : Math.round(v * 10) / 10) + (u === "°F" || u === "°C" ? "°" : u) : fmtState(h, s); }).filter(Boolean);
    if (vals.length) r.append(ce("span", "rc num", vals.join(" · ")));
    if (c.tap_action) { r.classList.add(C("tap")); bindActions(r, () => card._hass, {tap_action: {action: "none"}, ...c}); }
    b.append(r);
    return true;
  };

  /* ---------- jam-tv: name row, what's on, transport, volume, Remote / Source; pop-ups TV (with sources) and Remote ---------- */
  const SRC_BAND = {teal: "#2f8a83", red: "#b5476a", ochre: "#c49a3a", yellow: "#c49a3a", pink: "#d07fa6", blue: "#4a7be0", violet: "#7a5a9a", purple: "#7a5a9a", green: "#5f8f4a", kitchen: "#2f8a83", master: "#4a7be0", marissa: "#d07fa6", music: "#7a5a9a"};
  function tvNames(card) {
    const c = card._config, h = card._hass, full = String(c.name || friendly(h, c.media_player) || "TV"), parts = full.split(/\s+·\s+/);
    return {title: parts.length > 1 ? parts[0] : "TV", device: parts.length > 1 ? parts.slice(1).join(" · ") : full, room: c.room || area(h, c.media_player)};
  }
  /* The TV's state as the card shows it: jam-tv _playState() (1.1.0: the TV's player, or the Cast player that knows what it
     plays, see jam-tv playback_entity). */
  function tvState(card) {
    const c = card._config, h = card._hass, s = typeof card._playState === "function" ? card._playState() : stateObj(h, c.media_player), a = (s && s.attributes) || {};
    const off = !s || UNAVAILABLE.has(s.state) || s.state === "off" || s.state === "standby";
    const playing = !off && (["playing", "paused", "buffering"].includes(s.state) || !!a.media_title);
    const act = off ? null : card._activeSource(), app = off ? null : card._app(a) || appLabel(h, c.current_app_entity) || (act && act.name) || null;
    let ends = "", frac = null;
    const dur = Number(a.media_duration);
    if (playing && dur > 0 && a.media_position != null) {
      let pos = Number(a.media_position) || 0; const at = Date.parse(a.media_position_updated_at || "");
      if (s.state === "playing" && at) pos += (Date.now() - at) / 1000;
      pos = Math.min(pos, dur); frac = pos / dur;
      ends = "ends " + clock(new Date(Date.now() + (dur - pos) * 1000), h).replace(/ (am|pm)$/, "");
    }
    return {s, a, off, playing, paused: !!s && s.state === "paused", act, app, ends, frac, unavailable: !s || UNAVAILABLE.has(s.state)};
  }
  /* The state word (1.1.0, Isaac: "... says idle even when I'm watching a movie"): Playing / Paused / On from the real
     state, then the app on screen ("On · YouTube", "Playing · YouTube"), else the device ("Off · Phoster"); never "idle". */
  function tvWord(card, t) {
    const {device} = tvNames(card), dev = device && device !== "TV" ? device : "";
    const st = t.unavailable ? OFFLINE : t.off ? "Off" : t.playing ? (t.paused ? "Paused" : "Playing") : "On";
    const tail = (!t.off && ((t.act && t.act.name) || t.app)) || dev;
    return st + (tail ? " · " + tail : "");
  }
  /* An app sensor's label (Control Freak's current app: "YouTube", "Jamfin TV"), not a package id, a home screen or nothing. */
  function appLabel(h, id) {
    const s = id && stateObj(h, id), v = s && !dead(s) ? String(s.state).trim() : "";
    return v && v !== "unknown" && !JAM_KIOSK_PKG.test(v) && !JAM_KIOSK_NOTHING.test(v) ? v : null;
  }
  const tvLabel = t => (t.unavailable ? OFFLINE : t.off ? "Off" : t.playing ? (t.paused ? "Paused" : "Playing") : "On");
  /* Transport: rewind / play-pause / forward (the remote's media keys when there is a remote, else prev / next track). */
  function tvTransport(card, t, orange) {
    const c = card._config, h = card._hass, rc = card._remoteCfg(), k3 = ce("div", "k3");
    const send = (k, svc) => () => {
      if (rc.actions && rc.actions[k]) runAction(card, card._hass, rc.actions[k], rc.entity);
      else if (rc.entity) jamCall(card, card._hass, "remote", "send_command", {entity_id: rc.entity, command: (rc.commands && rc.commands[k]) || JAM_REMOTE_CMDS[k]}, "send");
      else jamCall(card, card._hass, "media_player", svc, {entity_id: c.media_player});
    };
    const pl = !!t.s && t.s.state === "playing";
    k3.append(key("", "rew", send("rewind", "media_previous_track"), {aria: "Rewind", key: "rew"}),
      key(pl ? "Pause" : "Play", pl ? "pause" : "play", () => jamCall(card, card._hass, "media_player", "media_play_pause", {entity_id: c.media_player}), {cls: orange && pl ? "or" : "", key: "play_pause"}),
      key("", "ff", send("forward", "media_next_track"), {aria: "Forward", key: "ff"}));
    void h;
    return k3;
  }
  /* Volume: a fader when the player has an absolute level (volume_entity or a player with VOLUME_SET and no step actions),
     else the step keys (− / Mute / +; this house's stereo is IR: steps only). */
  function tvVolume(card, kio, big) {
    const c = card._config, h = card._hass, s = stateObj(h, c.media_player);
    const ve = c.volume_entity ? stateObj(h, c.volume_entity) : null, steps = c.volume_up_action || c.volume_down_action;
    const level = ve && !dead(ve) ? (ve.entity_id.startsWith("media_player.") ? Number(ve.attributes.volume_level) * 100 : Number(ve.state))
      : !steps && s && s.attributes.volume_level != null && (Number(s.attributes.supported_features) & 4) ? Number(s.attributes.volume_level) * 100 : null;
    if (level != null && isFinite(level)) {
      const target = ve ? ve.entity_id : c.media_player;
      const setV = v => (target.startsWith("media_player.") ? jamCall(card, card._hass, "media_player", "volume_set", {entity_id: target, volume_level: v / 100})
        : jamCall(card, card._hass, target.split(".")[0], "set_value", {entity_id: target, value: v}));
      return fader({card, orient: "h", value: level, lit: true, alwaysLit: true, cls: big ? "big" : kio ? "" : "quiet", label: "Volume", live: setV, commit: setV});
    }
    const items = [["vol_down", "minus", "Volume down", c.volume_down_action], ["mute", "mute", "Mute", c.mute_action], ["vol_up", "plus", "Volume up", c.volume_up_action]].filter(x => x[3]);
    if (!items.length) return null;
    const row = ce("div", "vsteps");
    for (const [id, g, label, act] of items) {
      const k = key(id === "mute" ? "Mute" : "", g, null, {aria: label, key: id});
      if (id === "mute") k.addEventListener("click", () => runAction(card, card._hass, act, c.media_player));
      else jamHoldRepeat(k, () => runAction(card, card._hass, act, c.media_player), card);
      row.append(k);
    }
    return row;
  }
  /* jam-tv while Jamfin plays (1.9.0, jfNow(card): card._jfNow(), see src/cards/jam-tv-jamfin.js): Jamfin's poster, title,
     chapter, time and ends line (a button: it opens the TV pop-up), its chapter / play-pause keys and Skip intro;
     the volume stays the TV's. The pop-up and the kiosk sheet start with Jamfin's block (scrubber, Chapter / Audio /
     Subtitles pickers, open in place: card._jfPick). */
  const jfNow = card => (typeof card._jfNow === "function" ? card._jfNow() : null);
  R["jam-tv"] = (card, b) => {
    const c = card._config, t = tvState(card), {title} = tvNames(card), kio = c.size === "kiosk", j = jfNow(card);
    card._jfLive = [];
    if (!j) card._jfPick = null;
    const root = ce("div", "cm" + (kio ? " kio ktv" : " cw mc")); root.dataset.st = t.off && !j ? "off" : "on";
    b.append(root);
    if (kio) { tvKioskBody(card, root, t); if (card._cmPop) fillPop(card); return true; }
    root.append(nameRow({glyph: og("tv"), name: title, word: j ? JF.word(j) : tvWord(card, t), open: () => tvPop(card), label: `${title}: open controls`}));
    if (j) {
      root.append(...JF.what(card, j, () => tvPop(card)), JF.transport(card, j));
      const sk = JF.skip(card, j); if (sk) root.append(sk);
      const v = tvVolume(card, false, false);
      if (v) { const vr = ce("div", "vrow"); vr.append(lab("Vol"), v); root.append(vr); }
    } else if (t.off) {
      root.append(key(t.unavailable ? OFFLINE : "Turn on", "pwr", () => card._power(), {cls: "wide", key: "turn_on", disabled: t.unavailable}));
    } else {
      const what = ce("div", "what");
      if (t.playing) {
        what.append(ce("span", "mtitle", t.a.media_title || t.app || "Playing"), ce("span", "msub num", [t.app, t.ends].filter(Boolean).join(" · ")));
        root.append(what);
        if (t.frac != null) { const p = ce("div", "prog"), i = ce("i"); i.style.width = (t.frac * 100).toFixed(1) + "%"; p.append(i); p.setAttribute("aria-hidden", "true"); root.append(p); }
      } else { // on, nothing reports playback: the app on screen (whether it plays is not known, so no "Nothing playing")
        what.append(ce("span", "mtitle", (t.act && t.act.name) || t.app || "On"));
        root.append(what);
      }
      root.append(tvTransport(card, t, true));
      const v = tvVolume(card, false, false);
      if (v) { const vr = ce("div", "vrow"); vr.append(lab("Vol"), v); root.append(vr); }
    }
    // Remote and Source, also while the TV is off (the remote's power key turns it on).
    const k2 = ce("div", "k2");
    if (card._remoteCfg().entity) k2.append(key("Remote", "remote", () => remotePop(card), {key: "remote"}));
    if (card._sources.length || card._homeRun()) k2.append(key(c.source_label || "Source", "grid", () => tvPop(card), {key: "source"}));
    if (k2.children.length) root.append(k2);
    if (card._cmPop) fillPop(card);
    return true;
  };
  function tvSummary(card, t, big) {
    const box = ce("div", "cw mc sum"), top = ce("div", "sumh"), txt = ce("span");
    txt.append(lab(tvLabel(t)));
    const tt = ce("span", "mtitle" + (big ? " xl" : ""), t.off ? (t.unavailable ? "TV is offline" : "TV is off") : t.playing ? (t.a.media_title || t.app || "Playing") : (t.act && t.act.name) || t.app || "On");
    txt.append(tt);
    if (t.playing && (t.app || t.ends)) txt.append(ce("span", "msub num", [t.app, t.ends].filter(Boolean).join(" · ")));
    top.append(txt, pwrGlyph(!t.off, 20)); box.append(top);
    if (t.playing && t.frac != null) { const p = ce("div", "prog"), i = ce("i"); i.style.width = (t.frac * 100).toFixed(1) + "%"; p.append(i); p.setAttribute("aria-hidden", "true"); box.append(p); }
    return box;
  }
  function sourceGrid(card, t) {
    const g = ce("div", "src"), act = t.off ? null : t.act;
    for (const l of card._sources) {
      const cur = l === act, m = l.match && typeof l.match === "object" && !Array.isArray(l.match) ? l.match : {};
      const kind = [].concat(m.input || []).filter(Boolean).length ? "Input" : "App";
      const tile = ce("button", "srt"); tile.type = "button"; tile.dataset.key = "src:" + (l.name || "");
      tile.style.setProperty("--c", SRC_BAND[lc(l.color || l.accent)] || (/^#/.test(String(l.color || "")) ? l.color : "#8d8981"));
      tile.setAttribute("aria-pressed", String(cur));
      const band = ce("i", "tab"); band.setAttribute("aria-hidden", "true");
      tile.append(band, ce("span", "nm", l.name || ""), ce("span", "on", cur ? "On now" : kind));
      tile.setAttribute("aria-label", (l.name || "") + (cur ? ", on screen" : t.off ? ", wakes the TV" : ""));
      bindActions(tile, () => card._hass, {tap_action: l.tap_action || {action: "none"}, hold_action: l.hold_action}, l.entity);
      g.append(tile);
    }
    const home = card._homeRun();
    if (home) {
      const tile = ce("button", "srt"); tile.type = "button"; tile.dataset.key = "src:home"; tile.style.setProperty("--c", "#8d8981");
      const band = ce("i", "tab"); band.setAttribute("aria-hidden", "true");
      tile.append(band, ce("span", "nm", "Home screen"), ce("span", "on", "App")); tile.addEventListener("click", home);
      g.append(tile);
    }
    return g;
  }
  function tvPop(card) {
    const c = card._config, {title, device, room} = tvNames(card);
    popup(card, {kicker: [room, device].filter(Boolean).join(" · ") || "TV", title, kiosk: false, cls: jfNow(card) ? "jfpop" : "", onClose: () => { card._jfPopLive = null; card._jfPick = null; card._jfArm && card._jfArm(); }, fill: body => {
      const t = tvState(card), j = jfNow(card);
      card._jfPopLive = [];
      if (j && card._jfPick) { const pk = JF.picker(card, j, () => fillPop(card), false); if (pk) { body.append(pk); return; } }
      if (j) {
        body.append(JF.block(card, j, {open: k => { card._jfPick = k; fillPop(card); }}), JF.transport(card, j));
        const sk = JF.skip(card, j); if (sk) body.append(sk);
        if (card._jfArm) card._jfArm();
      } else body.append(tvSummary(card, t));
      if (j) { /* Jamfin's keys stand in for the TV's */ } else if (t.off) body.append(key(t.unavailable ? OFFLINE : "Turn on", "pwr", () => card._power(), {cls: "or big wide", key: "turn_on", disabled: t.unavailable}));
      else body.append(tvTransport(card, t, true));
      const v = tvVolume(card, false, false);
      if (v) body.append(blk(c.volume_label || "Stereo volume", v));
      const k2 = ce("div", "k2");
      if (card._remoteCfg().entity) k2.append(key("Remote", "remote", () => remotePop(card), {key: "remote"}));
      k2.append(key(t.off ? "Turn on" : "Turn off", "pwr", () => card._power(), {key: "power", disabled: t.unavailable}));
      body.append(k2);
      if (card._sources.length || card._homeRun()) body.append(blk(c.source_label || "Source", sourceGrid(card, t)));
    }});
  }
  /* Kiosk TV sheet body (size: kiosk): left = summary, transport, volume, Remote + power; right = the source grid. */
  function tvKioskBody(card, root, t) {
    const c = card._config, med = ce("div", "kmed"), L = ce("div", "cw kcol"), Rc = ce("div", "cw kcol"), j = jfNow(card);
    const again = () => { card._sig = null; card._render(true); };
    card._jfPopLive = [];
    if (j) {
      L.append(JF.block(card, j, {kio: true, open: k => { card._jfPick = k; again(); }, now: () => tvPop(card)}), JF.transport(card, j));
      const sk = JF.skip(card, j); if (sk) L.append(sk);
    } else L.append(tvSummary(card, t, true));
    if (j) { /* Jamfin's keys */ } else if (t.off) L.append(key(t.unavailable ? OFFLINE : "Turn on", "pwr", () => card._power(), {cls: "wide", key: "turn_on", disabled: t.unavailable}));
    else L.append(tvTransport(card, t, true));
    const v = tvVolume(card, true, true);
    if (v) L.append(blk(c.volume_label || "Stereo volume", v));
    const k2 = ce("div", "k2");
    if (card._remoteCfg().entity) k2.append(key("Remote", "remote", () => remotePop(card, true), {key: "remote"}));
    k2.append(key(t.off ? "Turn on" : "Turn off", "pwr", () => card._power(), {key: "power", disabled: t.unavailable}));
    L.append(k2);
    const pk = j && card._jfPick ? JF.picker(card, j, again, true) : null;
    if (pk) Rc.append(pk);
    else if (card._sources.length || card._homeRun()) Rc.append(lab(c.source_label || "Source"), sourceGrid(card, t));
    med.append(L, Rc); root.append(med);
  }
  /* The remote (round 5, "I really like the remote": soft plastic, the red IR window flashes on each press). Keys run the
     TV remote's commands (jam-tv remote_card actions / commands win) and the stereo actions. Works while the TV is off. */
  function remoteBody(card) {
    const c = card._config, rc = card._remoteCfg(), st = c.stereo || null, t = tvState(card);
    const box = ce("div", "remote"), ir = ce("i", "irlens"); ir.setAttribute("aria-hidden", "true");
    const flash = () => { ir.classList.remove(C("tx")); void ir.offsetWidth; ir.classList.add(C("tx")); clearTimeout(ir._t); ir._t = setTimeout(() => ir.classList.remove(C("tx")), 120); };
    // A failure shows on the pop-up (the pressed key's own root), not on the card under the veil: the key is the node.
    const run = k => e => {
      flash();
      const at = (e && e.currentTarget && e.currentTarget.isConnected && e.currentTarget) || box.querySelector(`[data-key="${k}"]`) || card;
      if (k === "power") { card._power(); return; }
      if (rc.actions && rc.actions[k]) { runAction(at, card._hass, rc.actions[k], rc.entity); return; }
      if (!rc.entity) return;
      const cmd = (rc.commands && rc.commands[k]) || JAM_REMOTE_CMDS[k];
      if (cmd) jamCall(at, card._hass, "remote", "send_command", {entity_id: rc.entity, command: cmd}, "send");
    };
    const rkey = (k, glyph, label, o = {}) => {
      const b = ce("button", "rkey" + (o.cls ? " " + o.cls : "")); b.type = "button"; b.dataset.key = k;
      if (glyph) b.append(ic(glyph));
      if (o.text) b.append(ce("span", "", o.text));
      b.setAttribute("aria-label", label);
      if (o.on != null) b.dataset.on = String(!!o.on);
      if (o.repeat) jamHoldRepeat(b, o.fn || run(k), card); else b.addEventListener("click", o.fn || run(k));
      return b;
    };
    box.append(ir);
    const g1 = ce("div", "rg"); g1.append(ce("span", "engr", "TV"), rkey("power", "pwr", "TV power", {cls: "round", on: !t.off})); box.append(g1);
    const dp = ce("div", "dpad");
    for (const [k, g, cls] of [["up", "up", "u"], ["down", "down", "d"], ["left", "left", "l"], ["right", "right", "r"]]) {
      const z = ce("button", "dz " + cls); z.type = "button"; z.dataset.key = k; z.append(ic(g)); z.setAttribute("aria-label", k[0].toUpperCase() + k.slice(1));
      jamHoldRepeat(z, run(k), card); dp.append(z);
    }
    const ok = ce("button", "okk", "OK"); ok.type = "button"; ok.dataset.key = "ok"; ok.addEventListener("click", run("ok")); dp.append(ok);
    box.append(dp);
    const r4 = ce("div", "rk4");
    r4.append(rkey("back", "back", "Back", {text: "Back"}), rkey("home", "home", "Home", {text: "Home"}), rkey("menu", "menu", "Menu", {text: "Menu"}), rkey("settings", "set", "Setup", {text: "Setup"}));
    box.append(r4);
    const r3 = ce("div", "rk3"); r3.append(rkey("rewind", "rew", "Rewind"), rkey("play_pause", "play", "Play or pause"), rkey("forward", "ff", "Forward")); box.append(r3);
    if (st) {
      box.append(ce("div", "seam"));
      const g2 = ce("div", "rg"); g2.append(ce("span", "engr", st.title || "Stereo"));
      if (st.power_action) g2.append(rkey("stereo_power", "pwr", (st.title || "Stereo") + " power", {cls: "round", on: true, fn: () => { flash(); runAction(card, card._hass, st.power_action); }}));
      box.append(g2);
      const v3 = ce("div", "rk3");
      if (st.volume_down_action) v3.append(rkey("s_vol_down", "minus", "Volume down", {repeat: true, fn: () => { flash(); runAction(card, card._hass, st.volume_down_action); }}));
      if (st.mute_action) v3.append(rkey("s_mute", "mute", "Mute", {text: "Mute", fn: () => { flash(); runAction(card, card._hass, st.mute_action); }}));
      if (st.volume_up_action) v3.append(rkey("s_vol_up", "plus", "Volume up", {repeat: true, fn: () => { flash(); runAction(card, card._hass, st.volume_up_action); }}));
      if (v3.children.length) box.append(v3);
      const ins = (st.inputs || []).filter(Boolean).slice(0, 3);
      if (ins.length) {
        const ie = stateObj(card._hass, st.input_entity), curIn = ie && !dead(ie) ? lc(ie.state) : null;
        const r = ce("div", "rk3 inp");
        ins.forEach((x, i) => {
          const on = !!curIn && lc((x.match) || x.name) === curIn;
          const b = rkey("s_in" + i, null, x.name || `Input ${i + 1}`, {fn: () => { flash(); runAction(card, card._hass, x.tap_action); }});
          b.setAttribute("aria-pressed", String(on)); b.prepend(ind("sq", on)); b.append(ce("span", "", x.name || `Input ${i + 1}`));
          r.append(b);
        });
        box.append(r);
      }
    }
    return box;
  }
  function remotePop(card, kiosk) {
    const c = card._config, rc = card._remoteCfg(), {device} = tvNames(card), keys = [];
    if (rc.entity && !(rc.actions && rc.actions.keyboard)) keys.push(key("Keyboard", "kb", () => {
      if (card._kb && card._kb.isOpen()) return;
      card._kb = jamRemoteKeyboard(card._body || card, {entity: rc.entity, name: device, title: "Keyboard", hass: () => card._hass, onClose: () => { card._kb = null; }});
    }, {key: "keyboard"}));
    let onResize = null;
    const api = popup(card, {kicker: `TV${device && device !== "TV" ? " · " + device : ""}`, title: c.remote_title || "Remote", keys, kiosk, cls: "rem",
      fill: (body, a) => { body.append(remoteBody(card)); remoteFit(a); },
      onClose: () => { if (onResize) removeEventListener("resize", onResize); }});
    // kiosk: the remote beside its title, keys and a note (the mockup's 600px pop-up)
    if (kiosk) { const hd = api.face.querySelector(".head"); if (hd) hd.append(ce("span", "note", "The IR window at the top flashes red on each press.")); }
    remoteFit(api);
    onResize = () => remoteFit(api);
    addEventListener("resize", onResize);
  }
  /* A kiosk remote fits its pop-up without scrolling (0.11.0-calm.3; the Echo Show's 601px was 88px short): when the drawn
     remote is taller than the room the face's max-height leaves under its head, the pop-up turns compact (.c-rcmp: 44px keys,
     a 156px d-pad, tighter gaps and face padding), and if that is still too tall the remote is zoomed down to fit (a kiosk
     never scrolls). Only kiosk pop-ups on a kiosk-wide screen (> 600px): every other remote (desktop, phone, a kiosk card in
     a phone-width window) keeps the mockup's full size and its pop-up body scrolls when the window is short (0.11.0-calm.4,
     Isaac: "the popup remote looks squished on my desktop", "also squished on mobile"). */
  function remoteFit(api) {
    if (!api || !api.isOpen()) return;
    const face = api.face, pop = api.pop, r = face.querySelector(".c-remote");
    if (!r) return;
    pop.classList.remove(C("rcmp")); r.style.zoom = "";
    if (!pop.classList.contains(C("kio")) || matchMedia("(max-width:600px)").matches) return;
    const room = () => {
      const fs = getComputedStyle(face), mh = parseFloat(fs.maxHeight), pt = parseFloat(fs.paddingTop) || 0, pb = parseFloat(fs.paddingBottom) || 0;
      if (!isFinite(mh)) return Infinity;
      const fr = face.getBoundingClientRect(), rr = r.getBoundingClientRect(), mb = parseFloat(getComputedStyle(r).marginBottom) || 0;
      return mh - pt - pb - (rr.top - fr.top - pt) - mb - 4; // 4: the body's own padding + rounding
    };
    if (r.getBoundingClientRect().height <= room()) return;
    pop.classList.add(C("rcmp"));
    const h = r.getBoundingClientRect().height, a = room();
    if (h > a) r.style.zoom = String(Math.max(.6, Math.floor(a / h * 1000) / 1000));
  }

  /* ---------- jam-speaker: name row, grille face + title, transport, volume fader; speaker pop-up ---------- */
  function spkState(card) {
    const c = card._config, h = card._hass, s = stateObj(h, c.entity), a = (s && s.attributes) || {};
    const off = dead(s), ph = mediaPhase(s), playing = ph === "playing", active = ph !== "off";
    return {s, a, off, playing, active, title: a.media_title || "", by: a.media_artist || ""};
  }
  function spkName(card) { const c = card._config; return c.name || friendly(card._hass, c.entity); }
  R["jam-speaker"] = (card, b) => {
    const c = card._config, p = spkState(card), name = spkName(card), kio = c.size === "kiosk";
    const root = ce("div", "cm" + (kio ? " kio kspk" : " cw mc")); root.dataset.st = p.active ? "on" : "off";
    b.append(root);
    if (kio) { spkKiosk(card, root, p); if (card._cmPop) fillPop(card); if (card._kmLib) card._kmLib.update(); if (card._kmSpk) card._kmSpk.update(); return true; }
    const word = p.off ? OFFLINE : p.playing ? "Playing" : p.active ? "Paused" : p.title ? "Idle · last played" : "Idle";
    root.append(nameRow({glyph: og("spk"), name: /speaker/i.test(name) ? name : name + " speaker", word, wordCls: p.off ? "al" : "", open: () => spkPop(card), label: `${name} speaker: open`}));
    root.append(spkNow(p, false));
    root.append(spkTransport(card, p, true));
    const vr = ce("div", "vrow"); vr.append(lab("Vol"), spkFader(card, p, "quiet")); root.append(vr);
    if (card._cmPop) fillPop(card);
    return true;
  };
  function spkNow(p, withLabel) {
    const np = ce("div", "np"), t = ce("span");
    if (withLabel) t.append(lab(p.off ? OFFLINE : p.playing ? "Playing" : p.active ? "Paused" : p.title ? "Idle · last played" : "Idle"));
    t.append(ce("span", "mtitle", p.title || (p.off ? OFFLINE : "Nothing played yet")), ce("span", "msub", p.by));
    np.append(grille(p.playing), t);
    return np;
  }
  function spkTransport(card, p, orange) {
    const id = card._config.entity, call = svc => () => jamCall(card, card._hass, "media_player", svc, {entity_id: id});
    const k3 = ce("div", "k3");
    k3.append(key("", "prev", call("media_previous_track"), {aria: "Previous track", key: "prev", disabled: p.off}),
      key(p.playing ? "Pause" : "Play", p.playing ? "pause" : "play", call("media_play_pause"), {cls: orange && p.playing ? "or" : orange === "always" ? "or" : "", key: "play_pause", disabled: p.off}),
      key("", "next", call("media_next_track"), {aria: "Next track", key: "next", disabled: p.off}));
    return k3;
  }
  function spkFader(card, p, cls, id) {
    const eid = id || card._config.entity, s = id ? stateObj(card._hass, id) : p.s;
    const v = Math.round((Number(s && s.attributes.volume_level) || 0) * 100);
    const setV = x => jamCall(card, card._hass, "media_player", "volume_set", {entity_id: eid, volume_level: x / 100});
    return fader({card, orient: "h", value: v, lit: true, alwaysLit: true, cls, label: friendly(card._hass, eid) + " volume", disabled: dead(s), live: setV, commit: setV});
  }
  function grpRows(card, list, only) { // only: these speakers, without the "This speaker" row (kiosk-music)
    const c = card._config, h = card._hass, me = stateObj(h, c.entity), meOk = !dead(me) && jamCanGroup(me);
    const lst = ce("div", (list ? "cw " : "") + "lst");
    const mine = ce("div", "lr"), mt = ce("span"); mt.append(ce("span", "nm", spkName(card)), ce("span", "wd", "This speaker")); mine.append(mt, ce("span")); if (!only) lst.append(mine);
    for (const x of only || card._speakers) {
      const o = stateObj(h, x.entity), ok = meOk && !dead(o) && jamCanGroup(o), joined = card._isJoined(x.entity);
      const row = ce("div", "lr"), t = ce("span");
      t.append(ce("span", "nm", x.name || friendly(h, x.entity)), ce("span", "wd", dead(o) ? OFFLINE : joined ? "Grouped" : "Separate"));
      row.append(t, jamSwitch({on: joined, offline: dead(o), disabled: !ok, kind: "set", big: c.size === "kiosk", label: `${x.name || friendly(h, x.entity)}: play together`,
        onToggle: nv => (nv ? jamCall(card, card._hass, "media_player", "join", {entity_id: c.entity, group_members: [x.entity]}) : jamCall(card, card._hass, "media_player", "unjoin", {entity_id: x.entity}))}));
      lst.append(row);
    }
    return lst;
  }
  function grpText(card) {
    const h = card._hass, g = card._speakers.filter(x => card._isJoined(x.entity)).map(x => x.name || friendly(h, x.entity));
    return g.length ? "Playing together with " + g.join(", ") + "." : "Playing on its own.";
  }
  function spkPop(card) {
    const c = card._config, keys = [];
    keys.push(key("Library", "lib", () => card._openPanel(), {key: "library"}));
    popup(card, {kicker: "Speaker", title: spkName(card), keys, fill: body => {
      const p = spkState(card);
      body.append(spkNow(p, true), spkTransport(card, p, "always"), blk("Volume", spkFader(card, p, "")));
      if (card._speakers.length) {
        const head = ce("div", "bh"); head.append(lab("Speakers"));
        head.append(key(card._cmGrp ? "Done" : "Group or split", "spk", () => { card._cmGrp = !card._cmGrp; fillPop(card); }, {key: "grp"}));
        body.append(blk(head, card._cmGrp ? grpRows(card, true) : ce("span", "note", grpText(card))));
      }
    }, onClose: () => { card._cmGrp = false; }});
  }
  /* Kiosk Music sheet body (size: kiosk): left = player (face, transport, big volume); right = speakers, group or split.
     kiosk-music (2026-11-18): with `rooms` the sheet is one full-screen now-playing card instead (muPlayer). */
  function spkKiosk(card, root, p) {
    const c = card._config, h = card._hass, rooms = muRooms(c.rooms, c.entity);
    const med = ce("div", "kmed"), L = ce("div", "cw kcol"), Rc = ce("div", "cw kcol");
    if (!rooms.length) { // as before (no rooms configured)
      L.append(spkNow(p, true), spkTransport(card, p, true), blk("Volume", spkFader(card, p, "big")));
      if (card._speakers.length) Rc.append(lab("Speakers · group or split"), grpRows(card, false), ce("span", "note", grpText(card)));
      else Rc.append(lab("Library"), key("Browse", "lib", () => card._openPanel(), {key: "library"}));
      med.append(L, Rc); root.append(med); return;
    }
    muPlayer(card, root, p, rooms);
  }

  /* ---------- kiosk music (2026-11-18): the other room, Join / Leave, the Library (full screen) ---------- */
  /* rooms: [id | {entity, name?}] -> [{entity, name}] without this room */
  function muRooms(list, self) {
    return (Array.isArray(list) ? list : []).map(x => (typeof x === "string" ? {entity: x} : x))
      .filter(x => x && typeof x.entity === "string" && /^media_player\./.test(x.entity) && x.entity !== self);
  }
  const muName = (h, r) => r.name || friendly(h, r.entity);
  /* The leader of a player's group (group_members lists the leader first, on the leader and on its members), or null. */
  function muLeader(h, id) {
    const s = stateObj(h, id), gm = (s && s.attributes.group_members) || [];
    if (gm.length > 1 && gm.includes(id)) return gm[0];
    for (const k in (h && h.states) || {}) { // a member whose own group_members is not filled: look for a leader that lists it
      if (!k.startsWith("media_player.") || k === id) continue;
      const m = h.states[k].attributes.group_members || [];
      if (m.length > 1 && m[0] === k && m.includes(id)) return k;
    }
    return null;
  }
  /* here vs a room: "with" (here listens with the room: the room leads), "leads" (the room listens with here), "" (apart) */
  function muRel(h, here, room) {
    const lh = muLeader(h, here), lr = muLeader(h, room);
    if (lh && lh === room) return "with";
    if (lr && lr === here) return "leads";
    if (lh && lh === lr) return "with"; // both in a third player's group
    return "";
  }
  /* cover art (entity_picture, else MA image) or the grille; size in px (CSS) */
  function muArt(h, src, playing, cls) {
    const u = src && jamMuUrl(h, src);
    if (!u) { const g = grille(playing); if (cls) g.classList.add(...C(cls).split(" ")); return g; }
    const b = ce("span", "kart" + (cls ? " " + cls : "")), img = document.createElement("img");
    img.alt = ""; img.decoding = "async"; img.loading = "lazy"; img.src = u;
    img.onerror = () => { b.replaceWith(grille(playing)); };
    b.setAttribute("aria-hidden", "true"); b.append(img);
    return b;
  }
  const muPic = s => { const a = (s && s.attributes) || {}; return a.entity_picture_local || a.entity_picture || null; };
  /* now playing: the cover, a label, title, artist (big: the kiosk player) */
  function muNow(h, s, label, big) {
    const a = (s && s.attributes) || {}, off = dead(s), playing = !off && s.state === "playing";
    const np = ce("div", "np"), t = ce("span");
    t.append(lab(label), ce("span", "mtitle", a.media_title || (off ? OFFLINE : "Nothing played yet")), ce("span", "msub", a.media_artist || ""));
    np.append(muArt(h, muPic(s), playing, big ? "" : "sm"), t);
    return np;
  }
  /* The Library key (Music sheet + kiosk home): glyph, word, what is in it. */
  function muLibKey(run, cls, sub) {
    const b = key("", "lib", run, {cls: "klib" + (cls ? " " + cls : ""), key: "library", aria: "Music library: search, playlists, albums, artists, radio"});
    const t = ce("span", "kmsub"); t.append(ce("span", "nm", "Library"), ce("span", "wd", sub || "Search · playlists · albums · radio"));
    b.append(t);
    return b;
  }
  const muClock = x => { x = Math.max(0, Math.round(Number(x) || 0)); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`; };
  /* position now (s), from media_position + the time since media_position_updated_at while playing */
  function muPos(s) {
    const a = (s && s.attributes) || {}, dur = Number(a.media_duration) || 0;
    if (!dur || a.media_position == null) return null;
    let pos = Number(a.media_position) || 0;
    const at = Date.parse(a.media_position_updated_at || "");
    if (s.state === "playing" && isFinite(at)) pos += (Date.now() - at) / 1000;
    return {pos: Math.min(dur, pos), dur};
  }
  /* Fit a one-line text to its box: the first of `words` that does not overflow (measured once attached; one-shot rAF
     retries while the card is not on the page yet, never a loop). */
  function muFit(el, words) {
    let i = 0, n = 0;
    el.textContent = words[0];
    const go = () => {
      if (!el.isConnected || !el.clientWidth) { if (n++ < 8) requestAnimationFrame(go); return; }
      while (i < words.length - 1 && el.scrollWidth > el.clientWidth + 1) el.textContent = words[++i];
    };
    go();
  }
  /* The kiosk Music sheet with `rooms` (music5, Isaac 2026-11-18: "Let's go with the previous round and give the speaker
     control its own popup under library. Split each zone into columns with switches to connect other zones."; music6:
     "make some of the lines line up a little better, I'm sure library and speakers could also be next to each other"):
     one full-screen now-playing card on one grid, three bands, one gap value (--g) between every key, row and column:
       band 1: the big cover | room(s) · state, the title, artist · album, the progress line (bar, then the times);
       band 2: Library + Speakers side by side (each half the cover wide) | Prev / Play-Pause / Next;
       band 3: the volume row (- fader + Shuffle / Favourite), across the whole card.
     Alignment rules (music6):
       - the cover's top = the state kicker's top (the kicker has line-height 1 and sits at the top of its cell);
       - the cover's bottom = the progress line's bottom (the line sits at the bottom of band 1's right cell);
       - Library / Speakers and the transport share band 2: same top, same height;
       - the volume row spans both columns (the conflict rule: a Library / Speakers row level with the transport row and a
         volume row flush with the left column's bottom cannot both hold in two columns, so the volume row is the bottom of
         both columns: its left edge = the cover's left edge, its bottom = the card's padding edge, flush);
       - the title, the artist, the progress bar and the times share one left edge (the bar runs from that edge; the times
         sit under it);
       - the cover is as large as the screen's height leaves (--cv, per kiosk), never wider than half the card.
     The Speakers key's subtitle ("This room" / "+ Kitchen" / "+ Kitchen, Phoster": the other speakers that play this room's
     music) and the Library's ("Search & browse") never wrap or clip: muFit falls back to "+ 2 more" / "Browse".
     When this room listens to another player's music (MA's group: that player is the group's leader), the card shows that
     music ("Living room + Kitchen" in the room line) and the transport acts on that player.
     Idle: the last track or "Nothing playing" with the Library key orange. */
  function muPlayer(card, root, p, rooms) {
    const c = card._config, h = card._hass, here = {entity: c.entity, name: spkName(card)};
    root.classList.add(C("kmp3"));
    const nameOf = id => muZoneName(card, rooms, id);
    const lead = muLeader(h, here.entity), ls = lead && stateObj(h, lead), gm = (ls && ls.attributes.group_members) || [];
    const grouped = !!lead && gm.length > 1, target = grouped ? lead : here.entity;
    const s = grouped ? ls : p.s, a = (s && s.attributes) || {}, off = dead(s);
    const ph = mediaPhase(s), playing = ph === "playing", active = ph !== "off"; // paused = paused, or MA's idle with its track
    const idle = !active && !playing;
    const call = (svc, data) => jamCall(card, card._hass, "media_player", svc, data);
    const box = ce("div", "cw kmp" + (idle ? " kmpidle" : ""));
    // band 1, left: the cover
    box.append(muArt(h, muPic(s), playing, "kmpcov"));
    // band 1, right: what plays
    const I = ce("div", "kmpi");
    const others = grouped ? gm.filter(x => x !== here.entity) : [];
    const who = grouped ? [here.entity, ...others].map(nameOf).join(" + ") : here.name;
    const word = off ? OFFLINE : playing ? "Playing" : active ? "Paused" : a.media_title ? "Idle · last played" : "Idle";
    I.append(lab(`${who} · ${word}`), ce("span", "mtitle", a.media_title || (off ? OFFLINE : "Nothing playing")),
      ce("span", "msub", [a.media_artist, a.media_album_name].filter(Boolean).join(" · ") || (idle ? "Pick something in the Library" : "")));
    const pp = muPos(s);
    if (pp && active) {
      const row = ce("div", "kmpt"), t0 = ce("span", "num", muClock(pp.pos)), bar = ce("div", "prog"), fill = ce("i"), t1 = ce("span", "num", muClock(pp.dur));
      fill.style.width = (pp.pos / pp.dur * 100).toFixed(1) + "%"; bar.append(fill); bar.setAttribute("aria-hidden", "true");
      const tm = ce("div", "kmpb"); tm.append(t0, t1);
      row.append(bar, tm); I.append(row);
      clearInterval(card._kmTick);
      if (playing) card._kmTick = setInterval(() => { // the line moves between state updates
        if (!row.isConnected) { clearInterval(card._kmTick); return; }
        const q = muPos(s); if (!q) return; t0.textContent = muClock(q.pos); fill.style.width = (q.pos / q.dur * 100).toFixed(1) + "%";
      }, 1000);
    }
    box.append(I);
    // band 2, left: Library + Speakers side by side
    const L = ce("div", "kmpa kmpn");
    const lib = muLibKey(() => kioskLibrary(card, {entity: here.entity, name: here.name, rooms, config_entry_id: c.config_entry_id}), idle ? "or" : "", "Search & browse");
    const names = others.map(nameOf);
    const subs = names.length ? ["+ " + names.join(", "), `+ ${names.length} more`] : ["This room"];
    const aria = names.length ? `Speakers: playing here and in the ${names.join(" and the ")}` : "Speakers: this room only";
    const sk = key("", "spks", () => muSpeakers(card, rooms), {cls: "klib", key: "speakers", aria});
    const st = ce("span", "kmsub"), wd = ce("span", "wd"); st.append(ce("span", "nm", "Speakers"), wd); sk.append(st);
    L.append(lib, sk);
    box.append(L);
    // band 2, right: transport
    const k3 = ce("div", "k3 kmpk"), on = svc => () => call(svc, {entity_id: target});
    k3.append(key("", "prev", on("media_previous_track"), {cls: "big", aria: "Previous track", key: "prev", disabled: off || idle}),
      key(playing ? "Pause" : "Play", playing ? "pause" : "play", on(playing ? "media_pause" : "media_play"), {cls: "big" + (playing ? " or" : ""), key: "play_pause", disabled: off || (idle && !a.media_title)}),
      key("", "next", on("media_next_track"), {cls: "big", aria: "Next track", key: "next", disabled: off || idle}));
    box.append(k3);
    // band 3: the big volume (this room only), across the card
    const vrow = ce("div", "kmpv"), me = stateObj(h, here.entity), vol = Math.round((Number(me && me.attributes.volume_level) || 0) * 100);
    const step = d => () => call("volume_set", {entity_id: here.entity, volume_level: Math.max(0, Math.min(100, vol + d)) / 100});
    vrow.append(key("", "minus", step(-5), {cls: "big", aria: `${here.name} quieter`, key: "vol-down", disabled: dead(me)}), spkFader(card, p, "big"),
      key("", "plus", step(5), {cls: "big", aria: `${here.name} louder`, key: "vol-up", disabled: dead(me)}));
    if (((Number(a.supported_features) || 0) & 32768) && c.show_shuffle !== false) {
      const sh = a.shuffle === true;
      vrow.append(key("", "shuffle", () => call("shuffle_set", {entity_id: target, shuffle: !sh}), {cls: "big", aria: "Shuffle", pressed: sh, key: "shuffle", disabled: off || idle}));
    }
    const fid = typeof card._favId === "function" && c.show_favorite !== false ? card._favId() : null;
    if (fid) {
      const tk = typeof card._trackKey === "function" ? card._trackKey(s) : null, fon = !idle && !!tk && typeof JAM_MU !== "undefined" && JAM_MU.fav.get(tk) === true;
      vrow.append(key("", fon ? "heartOn" : "heart", () => card._favPress(), {cls: "big", aria: "Favourite", pressed: fon, key: "favorite", disabled: idle}));
    }
    box.append(vrow);
    root.append(box);
    muFit(wd, subs);
    const lw = lib.querySelector(`.${C("wd")}`); if (lw) muFit(lw, ["Search & browse", "Browse"]);
  }
  /* The zones of the Speakers sheet, in order: this room, the other room(s) of `rooms`, then a speaker that is not a room
     (Phoster); three at most. */
  function muZones(card, rooms) {
    const c = card._config, ids = new Set(rooms.map(r => r.entity));
    return [{entity: c.entity, name: spkName(card)}, ...rooms.slice(0, 2), ...card._speakers.filter(x => !ids.has(x.entity) && x.entity !== c.entity)]
      .slice(0, 3).map(x => ({entity: x.entity, name: muZoneName(card, rooms, x.entity)}));
  }
  function muZoneName(card, rooms, id) {
    if (id === card._config.entity) return spkName(card);
    const r = rooms.find(x => x.entity === id) || card._speakers.find(x => x.entity === id);
    return r && r.name || friendly(card._hass, id);
  }
  /* A zone's music: {L: the player whose music it plays (MA's group leader, or itself), s: that player's state, with: the
     other players playing the same music} */
  function muTie(h, id) {
    const lead = muLeader(h, id), ls = lead && stateObj(h, lead), gm = (ls && ls.attributes.group_members) || [];
    return lead && gm.length > 1 && gm.includes(id) ? {L: lead, s: ls, with: gm.filter(x => x !== id)} : {L: id, s: stateObj(h, id), with: []};
  }
  /* The Speakers sheet (music5), from the Music sheet's Speakers key: full screen like the Library, "Speakers" and Close
     (the Music sheet stays open under it, so Close goes back to Music; the Library has no Back key, so this has none).
     One column per zone, side by side: this room, the other room, Phoster. Each column, top to bottom: the zone's name,
     PLAYING / PAUSED / OFF (Offline when it cannot be reached), "Together with <the other zones>" when it plays together and
     a quiet "On its own" otherwise (music6: the slot is never empty), a small cover + title · artist (or "Nothing playing"),
     Play / Pause (music6: an idle zone's Play is a quiet outlined key, still tappable: it starts that zone's last queue; only
     an offline zone's is disabled), its own volume - fader + (dimmed while the zone is OFF), a hairline, "PLAY THIS IN"
     and one switch row per other zone. music6: every row has a fixed height, so the rows line up across the columns
     (data-st = play / pause / off / offline on the column): on = that zone plays this column's music. Switches are symmetric: when the Living
     room and the Kitchen play together, the Kitchen's switch is on in the Living room's column and the Living room's in the
     Kitchen's, both columns show the same music and carry the same violet band. The UI never says lead / leader / group /
     sync / joined.
     Service calls (column A, the row's zone B; L = the player whose music A plays: A's group leader in MA, or A itself):
       - switch on:  media_player.join {entity_id: L, group_members: [B]} (B stops what it played and plays A's music)
       - switch off, B is not L: media_player.unjoin {entity_id: B} (B goes quiet, A keeps playing)
       - switch off, B is L (A listens to B's music; it must keep playing in A), in order:
         1. media_player.unjoin {entity_id: A}
         2. music_assistant.transfer_queue {entity_id: A, source_player: B, auto_play: true} (MA moves the queue, the
            track and its position to A)
         3. media_player.join {entity_id: A, group_members: [the other zones that were on with A]} (only if any)
         4. media_player.media_stop {entity_id: B} (B is quiet even if MA left it playing)
       - Play / Pause: media_player.media_play / media_pause {entity_id: L} (PLAYING / PAUSED / OFF from mediaPhase: MA's
         paused player is idle with its track kept)
       - volume: media_player.volume_set {entity_id: A, volume_level} (- / + by 5, the fader) */
  function muSpeakers(card, rooms) {
    if (card._kmSpk && card._kmSpk.api.isOpen()) return card._kmSpk.api;
    const H = () => card._hass, here = {entity: card._config.entity, name: spkName(card)};
    const api = openSheet({from: card, title: "Speakers", kicker: `${here.name} · Music`, rule: false, flash: false, fullscreen: true, cls: C("kmsk"),
      onClose: () => { if (card._kmSpk && card._kmSpk.api === api) card._kmSpk = null; }});
    api.pop.toggleAttribute("data-n", isNight(api.root));
    lookHold(card, () => { if (api.isOpen()) api.close({silent: true}); });
    const grid = ce("div", "kmzs"); api.body.append(grid);
    const mp = (svc, data) => jamCall(card, H(), "media_player", svc, data);
    const keepIn = async (A, B, rest) => { // B's music keeps playing in A, B stops (1-4 above)
      if (!(await mp("unjoin", {entity_id: A}))) return;
      if (!(await jamCall(card, H(), "music_assistant", "transfer_queue", {entity_id: A, source_player: B, auto_play: true}))) return;
      if (rest.length && !(await mp("join", {entity_id: A, group_members: rest}))) return;
      await mp("media_stop", {entity_id: B});
    };
    const column = (h, z, zones) => {
      const zs = stateObj(h, z.entity), off = dead(zs), t = muTie(h, z.entity), ms = t.s, ma = (ms && ms.attributes) || {};
      const ph = off ? "off" : mediaPhase(ms), act = ph !== "off", playing = ph === "playing"; // MA's paused player is idle with its track
      const col = ce("section", "cw kmz"); col.dataset.zone = z.entity; col.dataset.together = String(t.with.length > 0); col.setAttribute("aria-label", z.name);
      col.dataset.st = off ? "offline" : playing ? "play" : act ? "pause" : "off";
      const tag = ce("span", "kmzt", t.with.length ? `Together with ${t.with.map(id => muZoneName(card, rooms, id)).join(" + ")}` : "On its own");
      const hd = ce("div", "kmzh"); hd.append(ce("span", "kmzn", z.name), lab(off ? OFFLINE : playing ? "Playing" : act ? "Paused" : "Off", "kmzw"), tag);
      col.append(hd);
      const m = ce("div", "kmzm"), mt = ce("span", "kmzx");
      mt.append(ce("span", "nm", act && ma.media_title || "Nothing playing"), ce("span", "wd", act ? ma.media_artist || "" : ""));
      m.append(muArt(h, act ? muPic(ms) : null, playing, "sm"), mt);
      col.append(m);
      col.append(key(playing ? "Pause" : "Play", playing ? "pause" : "play", () => mp(playing ? "media_pause" : "media_play", {entity_id: t.L}),
        {cls: "kmzk", key: "pp:" + z.entity, aria: `${playing ? "Pause" : "Play"} the ${z.name}`, disabled: off || dead(ms)})); // idle: Play starts its last queue
      const v = Math.round((Number(zs && zs.attributes.volume_level) || 0) * 100), vr = ce("div", "kmzv");
      const stp = d => () => mp("volume_set", {entity_id: z.entity, volume_level: Math.max(0, Math.min(100, v + d)) / 100});
      vr.append(key("", "minus", stp(-5), {cls: "kmzs1", aria: `${z.name} quieter`, key: "vol-down:" + z.entity, disabled: off}), spkFader(card, null, "", z.entity),
        key("", "plus", stp(5), {cls: "kmzs1", aria: `${z.name} louder`, key: "vol-up:" + z.entity, disabled: off}));
      col.append(vr);
      const sl = ce("div", "kmzl"); sl.append(lab("Play this in"));
      const okA = !off && jamCanGroup(zs);
      for (const o of zones) {
        if (o.entity === z.entity) continue;
        const os = stateObj(h, o.entity), oon = t.with.includes(o.entity) || t.L === o.entity, ooff = dead(os), ok = okA && !ooff && jamCanGroup(os);
        const row = ce("div", "kmzr"); row.dataset.room = o.entity; row.dataset.on = String(oon);
        const sw = jamSwitch({on: oon, big: true, accent: "var(--violet)", offline: ooff, disabled: !ok, label: `Play the ${z.name}'s music in the ${o.name}`,
          onToggle: () => { if (!oon) mp("join", {entity_id: t.L, group_members: [o.entity]});
            else if (o.entity === t.L) keepIn(z.entity, o.entity, t.with.filter(x => x !== o.entity));
            else mp("unjoin", {entity_id: o.entity}); }});
        sw.dataset.key = "sw:" + z.entity + ">" + o.entity;
        row.append(ce("span", "nm", o.name), sw);
        if (ok) { row.dataset.tap = ""; row.addEventListener("click", () => sw.click()); } // the whole row is the switch's
        sl.append(row);
      }
      col.append(sl);
      return col;
    };
    const draw = () => {
      if (!api.isOpen() || grid.querySelector("[data-drag]")) return; // never under a finger
      const h = H(), act = deepActive(), k = act && act.dataset ? act.dataset.key : null, zones = muZones(card, rooms);
      grid.textContent = "";
      for (const z of zones) grid.append(column(h, z, zones));
      if (k) { const n = grid.querySelector(`[data-key="${CSS.escape(k)}"]`); if (n) try { n.focus({preventScroll: true}); } catch (e) { /* ignore */ } }
    };
    card._kmSpk = {api, update: draw};
    draw();
    return api;
  }
  /* The kiosk home (jam-kiosk `music`), quiet: top left, the first other room that plays or is paused, in the door
     indicator's weight (cover or a dot, "KITCHEN · PLAYING", title · artist, a text Pause/Play key); nothing while it is off
     (mediaPhase: idle without a track, off, offline). Under the clock: Library and (while something plays) Pause all, as text keys. */
  function muTop(card, m) {
    const h = card._hass, here = {entity: m.entity, name: m.name || friendly(h, m.entity)};
    const room = muRooms(m.rooms, m.entity).find(r => mediaPhase(stateObj(h, r.entity)) !== "off");
    if (!room) return null;
    const s = stateObj(h, room.entity), a = s.attributes || {}, playing = mediaPhase(s) === "playing", rel = muRel(h, here.entity, room.entity), name = muName(h, room);
    const word = rel === "with" ? "Playing here too" : rel === "leads" ? `With the ${here.name}` : playing ? "Playing" : "Paused";
    const box = ce("div", "kmon"); box.dataset.room = room.entity; box.dataset.st = playing ? "on" : "off";
    const bk = (card._config.dock || []).find(b => b && b.state && b.state.entity === m.entity && Array.isArray(b.cards));
    const t = ce("button", "kmont"); t.type = "button"; t.dataset.key = "room-open:" + room.entity;
    const pic = muPic(s), tx = ce("span", "kdt");
    tx.append(ce("span", "wd", `${name} · ${word}`), ce("span", "nm", [a.media_title, a.media_artist].filter(Boolean).join(" · ") || name));
    t.append(pic ? muArt(h, pic, playing, "xs") : ind("led", playing, "var(--cor)"), tx);
    t.setAttribute("aria-label", `${name} music, ${word}${a.media_title ? ": " + a.media_title : ""}`);
    t.addEventListener("click", e => { e.stopPropagation(); if (bk) cmKioskTap(card, bk); });
    box.append(t, key(playing ? "Pause" : "Play", playing ? "pause" : "play", () => jamCall(card, card._hass, "media_player", playing ? "media_pause" : "media_play", {entity_id: room.entity}),
      {cls: "kmonk", key: "room-pp:" + room.entity, aria: `${playing ? "Pause" : "Play"} the ${name}`}));
    return box;
  }
  function muRow(card, m) {
    const h = card._hass, rooms = muRooms(m.rooms, m.entity), here = {entity: m.entity, name: m.name || friendly(h, m.entity)};
    const row = ce("div", "kmrow"), ids = [...new Set([].concat(m.pause_all || [m.entity, ...rooms.map(r => r.entity)]))];
    if (m.library !== false) row.append(key("Library", "lib", () => kioskLibrary(card, {entity: m.entity, name: here.name, rooms, config_entry_id: m.config_entry_id}), {cls: "kmonk", key: "library", aria: "Library: search, playlists, albums, radio"}));
    const on = ids.filter(id => { const s = stateObj(h, id); return s && s.state === "playing"; });
    if (on.length) row.append(key("Pause all", "pause", () => jamCall(card, card._hass, "media_player", "media_pause", {entity_id: on}), {cls: "kmonk", key: "pause-all", aria: `Pause all music, ${on.length} playing`}));
    return row.children.length ? row : null;
  }

  /* ---------- the kiosk Library (full screen, never scrolls) ----------
     Tabs Search (first: the big on-screen keyboard, results while typing) / Playlists / Albums / Artists / Radio / Recent;
     results are pages of tiles (as many rows as the screen holds, ‹ › keys); tap = play in this room, ⋯ or a long press = play
     in this room / another room / both rooms. Music Assistant: get_library (name order, 200 per type, cached 10 min),
     search (artists, albums, playlists, tracks, radio; 8 per type), play_media; both rooms = media_player.join first. */
  const KM_TABS = [["search", "Search"], ["playlist", "Playlists"], ["album", "Albums"], ["artist", "Artists"], ["radio", "Radio"], ["recent", "Recent"]];
  const KM_KB = {abc: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"], num: ["1234567890", "-'&.,!?()", "/:#+@\""]};
  function kioskLibrary(card, o) {
    const H = () => card._hass, cfg = {entity: o.entity, config_entry_id: o.config_entry_id};
    const here = {entity: o.entity, name: o.name || friendly(H(), o.entity)}, rooms = o.rooms || [];
    const S = {tab: o.tab || "search", q: "", kb: true, set: "abc", page: 0, data: {}, res: null, seq: 0, menu: null, toast: "", tt: null, deb: null};
    const ppKey = key("", "play", () => jamCall(card, H(), "media_player", "media_play_pause", {entity_id: here.entity}), {cls: "big", key: "lib-pp"});
    const api = openSheet({from: card, title: "Library", kicker: `${here.name} · Music`, rule: false, flash: false, fullscreen: true, cls: C("kml"),
      headerActions: [ppKey], onClose: () => { if (card._kmLib && card._kmLib.api === api) card._kmLib = null; clearTimeout(S.deb); clearTimeout(S.tt); }});
    api.pop.toggleAttribute("data-n", isNight(api.root));
    lookHold(card, () => { if (api.isOpen()) api.close({silent: true}); });
    const root = ce("div", "kmroot"), tabs = ce("div", "kmtabs"), main = ce("div", "kmmain");
    tabs.setAttribute("role", "tablist"); tabs.setAttribute("aria-label", "Library");
    root.append(tabs, main); api.body.append(root);
    const toastEl = ce("div", "kmtoast"); toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite"); root.append(toastEl);
    const head = () => {
      const s = stateObj(H(), here.entity), playing = s && s.state === "playing", a = (s && s.attributes) || {};
      ppKey.textContent = ""; ppKey.append(ic(playing ? "pause" : "play"), ce("span", "kl", playing ? `Pause · ${a.media_title || here.name}` : a.media_title ? `Play · ${a.media_title}` : "Play"));
      ppKey.disabled = dead(s) || (!playing && !a.media_title);
      ppKey.setAttribute("aria-label", `${playing ? "Pause" : "Play"} the ${here.name}`);
    };
    const toast = t => { toastEl.textContent = t; toastEl.classList.add(C("on")); clearTimeout(S.tt); S.tt = setTimeout(() => toastEl.classList.remove(C("on")), 3500); };
    const typeWord = t => (JAM_MU_TYPES[t] || t || "");
    /* play an item: where = "here" | room entity | "both" */
    const play = (it, where) => {
      const h = H(), d = id => { const x = {entity_id: id, media_id: it.uri}; if (JAM_MU_PLAYABLE.has(it.media_type)) x.media_type = it.media_type; return x; };
      const ma = id => jamCall(card, H(), "music_assistant", "play_media", d(id));
      if (where === "both") {
        const r = rooms[0]; if (!r) return;
        const rel = muRel(h, here.entity, r.entity);
        // already one group: play on its leader; else this room leads, the other room joins it, then play
        (rel === "with" ? ma(r.entity) : rel === "leads" ? ma(here.entity)
          : jamCall(card, h, "media_player", "join", {entity_id: here.entity, group_members: [r.entity]}).then(ok => ok && ma(here.entity)));
        toast(`Playing ${it.name} in both rooms`); return;
      }
      const id = where === "here" ? here.entity : where, rn = where === "here" ? here.name : muName(h, rooms.find(r => r.entity === where) || {entity: where});
      ma(id); toast(`Playing ${it.name} · ${rn}`);
    };
    const menu = it => {
      S.menu && S.menu.remove();
      const m = ce("div", "kmmenu"), box = ce("div", "cw kmmbox"); m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Play " + it.name);
      const t = ce("div", "kmmh"); t.append(muArt(H(), it.image, false, "sm"), (() => { const x = ce("span"); x.append(ce("span", "mtitle", it.name), ce("span", "msub", [typeWord(it.media_type), it.detail].filter(Boolean).join(" · "))); return x; })());
      box.append(t);
      const go = w => () => { m.remove(); S.menu = null; play(it, w); };
      box.append(key(`Play · ${here.name}`, "play", go("here"), {cls: "big wide or", key: "menu-here"}));
      for (const r of rooms.slice(0, 2)) box.append(key(`Play · ${muName(H(), r)}`, "spk", go(r.entity), {cls: "big wide", key: "menu-room:" + r.entity}));
      if (rooms.length) box.append(key(`Play · both rooms`, "spk", go("both"), {cls: "big wide", key: "menu-both"}));
      box.append(key("Cancel", null, () => { m.remove(); S.menu = null; }, {cls: "big wide", key: "menu-cancel"}));
      m.addEventListener("click", e => { if (e.target === m) { m.remove(); S.menu = null; } });
      m.append(box); root.append(m); S.menu = m;
    };
    const tile = it => {
      const t = ce("div", "kmt"), b = ce("button", "kmtp"); b.type = "button"; b.dataset.key = "tile"; b.setAttribute("aria-label", `Play ${it.name} · ${here.name}`);
      const x = ce("span", "kmtx"); x.append(ce("span", "nm", it.name), ce("span", "wd", [typeWord(it.media_type), it.detail].filter(Boolean).join(" · ")));
      b.append(muArt(H(), it.image, false, "sm"), x);
      let lp = null, long = false;
      b.addEventListener("pointerdown", () => { long = false; clearTimeout(lp); lp = setTimeout(() => { long = true; menu(it); }, 550); });
      for (const ev of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(ev, () => clearTimeout(lp));
      b.addEventListener("contextmenu", e => e.preventDefault());
      b.addEventListener("click", e => { e.stopPropagation(); if (long) { long = false; return; } play(it, "here"); if (motionOn()) oneShot(t, C("kmhit")); });
      const more = key("", "more", () => menu(it), {cls: "kmmore", key: "more", aria: `More ways to play ${it.name}`});
      t.append(b, more);
      return t;
    };
    const msg = (title, text, retry) => { const m = ce("div", "kmmsg"); m.append(ce("span", "mtitle", title)); if (text) m.append(ce("span", "note", text));
      if (retry) m.append(key("Try again", null, retry, {cls: "big", key: "retry"})); return m; };
    /* data */
    const load = (t, force) => {
      if (!force && S.data[t]) return;
      const h = H(), my = S.data[t] = {status: "loading"};
      const p = t === "recent" ? jamMuRecent(h, cfg, force ? 0 : 60e3)
        : jamMuLib(h, cfg, "lib|" + t, "get_library", {media_type: t, order_by: "name", limit: 200}, force ? 0 : 600e3).then(r => jamMuItems(r).map(jamMuItem));
      p.then(items => { if (S.data[t] === my) S.data[t] = {status: "ok", items}; }, e => { if (S.data[t] === my) S.data[t] = {status: "error", error: jamMuErr(e)}; })
        .then(() => { if (api.isOpen() && S.tab === t) draw(); });
    };
    const search = () => {
      const q = S.q.trim(); clearTimeout(S.deb);
      if (q.length < 2) { S.res = null; draw(); return; }
      const n = ++S.seq, h = H(); S.res = {status: "loading", q}; S.page = 0;
      jamMuEntry(h, cfg).then(entry => jamMuCall(h, "search", {config_entry_id: entry, name: q, media_type: ["artist", "album", "playlist", "track", "radio"], limit: 8}))
        .then(r => { if (n !== S.seq) return; const items = [];
          for (const k of ["artists", "albums", "playlists", "tracks", "radio"]) for (const x of Array.isArray(r[k]) ? r[k] : []) if (x && x.uri) items.push(jamMuItem(x));
          S.res = {status: "ok", q, items}; }, e => { if (n === S.seq) S.res = {status: "error", q, error: jamMuErr(e)}; })
        .then(() => { if (n === S.seq && api.isOpen() && S.tab === "search") draw(); });
    };
    const typed = () => { clearTimeout(S.deb); S.page = 0; S.deb = setTimeout(search, 450); drawField(); };
    /* the keyboard (letters / numbers, space, delete, clear, Search = hide it and show the results full screen) */
    const keyboard = () => {
      const kb = ce("div", "kmkb"); kb.setAttribute("role", "group"); kb.setAttribute("aria-label", "Keyboard");
      for (const r of KM_KB[S.set]) {
        const row = ce("div", "kmkr");
        for (const ch of r) { const b = key(ch, null, () => { S.q += S.q || S.set === "num" ? ch.toLowerCase() : ch; typed(); }, {cls: "kmkey", aria: ch}); b.dataset.ch = ch; row.append(b); } // a capital first letter, the rest lower case
        if (r === KM_KB[S.set][2]) row.append(key("⌫", null, () => { S.q = S.q.slice(0, -1); typed(); }, {cls: "kmkey kmwide", key: "kb-del", aria: "Delete"}));
        kb.append(row);
      }
      const last = ce("div", "kmkr");
      last.append(key(S.set === "abc" ? "123" : "ABC", null, () => { S.set = S.set === "abc" ? "num" : "abc"; draw(); }, {cls: "kmkey kmwide", key: "kb-set"}),
        key("Space", null, () => { if (S.q && !S.q.endsWith(" ")) { S.q += " "; drawField(); } }, {cls: "kmkey kmspace", key: "kb-space"}),
        key("Clear", null, () => { S.q = ""; S.res = null; typed(); }, {cls: "kmkey kmwide", key: "kb-clear", disabled: !S.q}),
        key("Search", "lib", () => { search(); S.kb = false; draw(); }, {cls: "kmkey kmgo or", key: "kb-go", disabled: S.q.trim().length < 2}));
      kb.append(last);
      return kb;
    };
    let fieldEl = null;
    const drawField = () => {
      if (!fieldEl) return;
      fieldEl.textContent = "";
      if (S.q) { fieldEl.append(document.createTextNode(S.q)); } else fieldEl.append(ce("span", "kmph", "Artist, album, playlist, song, radio"));
      if (S.kb) fieldEl.append(ce("i", "kmcaret"));
      const go = main.querySelector("[data-key=kb-go]"), cl = main.querySelector("[data-key=kb-clear]");
      if (go) go.disabled = S.q.trim().length < 2; if (cl) cl.disabled = !S.q;
    };
    /* a page of tiles in `area` (as many rows of 96px as fit); the pager keys / count go in `bar` */
    const pageOf = (area, items, bar) => {
      // the pager bar goes in first, so the area is measured at its real height
      const count = ce("span", "kmcount", ""), prev = key("", "left", () => { S.page--; draw(); }, {cls: "big kmpg", key: "page-prev", aria: "Previous page"}),
        next = key("", "right", () => { S.page++; draw(); }, {cls: "big kmpg", key: "page-next", aria: "Next page"});
      bar.textContent = ""; bar.append(count, prev, next); area.textContent = "";
      const r = area.getBoundingClientRect(), cols = r.width >= 600 ? 3 : r.width >= 380 ? 2 : 1, gap = 10, th = 96;
      const rows = Math.max(1, Math.floor((r.height + gap) / (th + gap))), per = cols * rows, pages = Math.max(1, Math.ceil(items.length / per));
      S.page = Math.max(0, Math.min(S.page, pages - 1));
      area.style.setProperty("--cols", cols);
      items.slice(S.page * per, S.page * per + per).forEach(it => area.append(tile(it)));
      const from = S.page * per + 1, to = Math.min(items.length, from + per - 1);
      count.textContent = items.length ? `${from}–${to} of ${items.length}` : "";
      prev.disabled = S.page <= 0; next.disabled = S.page >= pages - 1;
    };
    function draw() {
      if (!api.isOpen()) return;
      head();
      tabs.textContent = "";
      for (const [id, label] of KM_TABS) {
        const b = ce("button", "kmtab", label); b.type = "button"; b.dataset.tab = id; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(S.tab === id));
        b.addEventListener("click", () => { if (S.tab === id && !(id === "search" && !S.kb)) return; S.tab = id; S.page = 0; if (id === "search") S.kb = true; draw(); });
        tabs.append(b);
      }
      main.textContent = ""; fieldEl = null;
      main.className = C("kmmain" + (S.tab === "search" && S.kb ? " kbon" : ""));
      const area = ce("div", "kmgrid"), bar = ce("div", "kmbar");
      if (S.tab === "search") {
        const fr = ce("div", "kmq");
        fieldEl = ce("button", "kmfield"); fieldEl.type = "button"; fieldEl.setAttribute("aria-label", "Search: " + (S.q || "empty") + (S.kb ? "" : ", tap to type"));
        fieldEl.addEventListener("click", () => { if (!S.kb) { S.kb = true; draw(); } });
        fr.append(fieldEl, bar); main.append(fr);
        drawField();
        const r = S.res;
        main.append(area);
        if (S.kb) main.append(keyboard());
        if (!r) area.append(msg(S.q.trim().length === 1 ? "Keep typing" : "Search the library", "Type with the keys below; results show as you type. Tap a result to play it here, ⋯ for the other room."));
        else if (r.status === "loading") area.append(msg("Searching…", ""));
        else if (r.status === "error") area.append(msg("Search failed", r.error, search));
        else if (!r.items.length) area.append(msg("No results", `Nothing found for “${r.q}”.`));
        else pageOf(area, r.items, bar);
        if (!r || r.status !== "ok" || !r.items.length) bar.textContent = "";
      } else {
        main.append(area, bar);
        load(S.tab);
        const d = S.data[S.tab];
        if (!d || d.status === "loading") area.append(msg("Loading…", ""));
        else if (d.status === "error") area.append(msg("Couldn't load the library", d.error, () => { load(S.tab, true); draw(); }));
        else if (!d.items.length) area.append(msg(S.tab === "recent" ? "Nothing played yet" : `No ${KM_TABS.find(x => x[0] === S.tab)[1].toLowerCase()}`, "Music Assistant has none in its library."));
        else pageOf(area, d.items, bar);
      }
    }
    card._kmLib = {api, update: () => { if (api.isOpen()) head(); }};
    draw();
    return api;
  }

  /* ---------- jam-media compact (the PC row): name row + Sleep / Wake ---------- */
  R["jam-media"] = (card, b) => {
    const c = card._config;
    if (!c.compact && !(c.size === "kiosk" && c.title_entity)) return false;
    // drawn as the PC row: its kiosk host height (100%, min 420px) does not apply (0.11.0-calm.4: an empty 420px box)
    if (!card.hasAttribute("data-cm-row")) card.setAttribute("data-cm-row", "");
    const h = card._hass, np = card._np(), ss = np.ss, st = ss ? lc(ss.state) : "", off = np.off;
    const awake = !off && (st === "on" || st === "playing" || st === "idle"), name = c.name ? (/pc$/i.test(c.name) ? c.name : c.name + " PC") : np.name;
    const vol = card._subParts(np).find(x => /vol/i.test(x));
    const word = off ? OFFLINE : awake ? (np.title && np.title !== "Idle" ? "Playing · " + np.title : "Awake · idle") : st === "asleep" ? "Asleep" : "Off";
    const root = ce("div", "cm cw pcrow" + (c.size === "kiosk" ? " kio" : "")); root.dataset.st = awake ? "on" : "off";
    root.append(nameRow({glyph: og("pc"), name, word, wordCls: off ? "al" : "", open: c.more ? () => card._moreKey("").click() : () => moreInfo(card, c.state_entity || c.title_entity), label: `${name}: open`}));
    const act = awake ? c.sleep_action : c.wake_action;
    if (act) root.append(key(awake ? "Sleep" : "Wake", "moon", () => runAction(card, card._hass, act), {key: awake ? "sleep" : "wake", disabled: off && !c.wake_action}));
    void vol;
    b.append(root);
    return true;
  };

  /* ---------- jam-kiosk: room, door, clock, date, one weather line, three keys; full-screen sheets that never scroll ---------- */
  const KG = {lights: "lamp", light: "lamp", tv: "tv", music: "spk", speaker: "spk", "all off": "off", alloff: "off", pc: "pc", air: "air"};
  R["jam-kiosk"] = (card, force) => {
    const c = card._config, h = card._hass, root = card.shadowRoot;
    let K = card._cm;
    if (force || !K || !K.root.isConnected || K.look !== card.dataset.look) {
      root.textContent = "";
      jamStyle(root, card.css(), card.dataset.look);
      card._body = ce("div", "host");
      const k = ce("div", "cm kio khome"); k.setAttribute("role", "presentation");
      card._body.append(k); root.append(card._body);
      K = card._cm = {root: k, look: card.dataset.look};
      card._k = k; card._lock = null; card._blocks = [];
      if (card._kh) k.style.setProperty("--kh", card._kh + "px");
    }
    const k = K.root, echo = (card._kh || innerHeight) < 680;
    k.classList.toggle(C("echo"), echo);
    k.toggleAttribute("data-n", isNight(card._body));
    k.textContent = "";
    // top: room + the door
    const top = ce("div", "ktop");
    top.append(ce("span", "kplace", c.title || c.name || area(h, c.lock_entity) || ""));
    if (c.lock_entity) {
      const d = doorState(h, c.lock_entity), led = ind("led", d.sev !== "off", d.sev === "ok" ? "var(--cok)" : d.sev === "warn" ? "var(--cwarn)" : "var(--calert)");
      const door = ce("button", "kdoor"); door.type = "button"; door.dataset.key = "door";
      const t = ce("span", "kdt"); t.append(ce("span", "nm", c.lock_name || "Front door"), ce("span", "wd " + d.sev, d.word));
      door.append(t, led); door.setAttribute("aria-label", `${c.lock_name || "Front door"}, ${d.word.replace("▲ ", "")}`);
      door.addEventListener("click", () => moreInfo(card, c.lock_entity));
      if (d.sev === "warn" || d.sev === "alert") { const kl = ce("div", "klock"); kl.append(door, lockKey(card, c.lock_entity, d)); top.append(kl); }
      else top.append(door);
    }
    // clock
    const now = new Date(), f = typeof jamWxTime === "function" ? jamWxTime(h) : {h12: true}, clk = ce("div", "clk"), t = ce("div", "clt num");
    const hh = now.getHours(), mm = String(now.getMinutes()).padStart(2, "0");
    t.append(document.createTextNode(f.h12 ? `${hh % 12 || 12}:${mm}` : `${String(hh).padStart(2, "0")}:${mm}`));
    if (f.h12) t.append(ce("small", "", hh < 12 ? "AM" : "PM"));
    clk.append(t, ce("div", "d", jamDateText(now, (h.locale && h.locale.language) || h.language)));
    const inF = [], outF = [], num = id => { const s = stateObj(h, id); return s && !dead(s) && isFinite(Number(s.state)) ? Math.round(Number(s.state)) : null; };
    if (num(c.inside_entity) != null) inF.push(`${num(c.inside_entity)}° inside`);
    const wx = (c.now || []).find(x => x.type === "weather"), ws = wx && stateObj(h, wx.entity);
    if (ws && !dead(ws)) {
      const tt = wx.temperature_entity && num(wx.temperature_entity) != null ? num(wx.temperature_entity) : Math.round(Number(ws.attributes.temperature));
      outF.push(`${tt}° ${lc(conditionWord(ws.state)).replace(/ night$/, "")}`);
      const hi = K.hi; if (hi) outF.push(hi);
    }
    // the facts line's two parts are two buttons (1.1.0): inside = indoor climate, the weather = the forecast
    if (inF.length || outF.length) {
      const f = ce("div", "f"), part = (txt, k, run, label) => { const b = ce("button", "fb", txt); b.type = "button"; b.dataset.key = k;
        b.setAttribute("aria-label", label); b.setAttribute("aria-haspopup", "dialog"); b.addEventListener("click", e => { e.stopPropagation(); run(); }); return b; };
      if (inF.length) f.append(part(inF.join(" · "), "inside", () => (climSpec(card) ? climPop(card) : moreInfo(card, c.inside_entity)), `Inside, ${inF.join(", ")}: details`));
      if (inF.length && outF.length) { const sep = ce("span", "fsep", " · "); sep.setAttribute("aria-hidden", "true"); f.append(sep); }
      if (outF.length) f.append(part(outF.join(" · "), "outside", () => (wxSpec(card) ? wxPop(card) : moreInfo(card, wx.entity)), `Outside, ${outF.join(", ")}: forecast`));
      clk.append(f);
    }
    // dock
    const dock = ce("div", "dock"), blocks = c.dock.slice(0, 3);
    dock.style.setProperty("--n", blocks.length);
    const orangeTaken = !!(c.lock_entity && doorState(h, c.lock_entity).sev !== "ok");
    let orange = !orangeTaken;
    blocks.forEach(bk => {
      const kt = ce("div", "kt"), open = ce("button", "open"); open.type = "button";
      const g = KG[lc(bk.glyph || bk.name)] || (bk.state && bk.state.count_on ? "lamp" : "plug");
      let glyph;
      const st = bk.state || {};
      if (g === "lamp") { // the first lit lamp's own drawing (or the first lamp's), in its colour
        const ids = (st.count_on || []).filter(id => /^light\./.test(id)), lit = ids.map(id => stateObj(h, id)).find(s => s && s.state === "on");
        const ref = lit || stateObj(h, ids[0]);
        glyph = lamp(ref ? lampKind({}, friendly(h, ref.entity_id), Array.isArray(ref.attributes.entity_id)) : "table", !!lit, lit ? cssRgb(lampRgb(lit)) : null); }
      else glyph = og(g === "off" ? "off" : g);
      const txt = ce("span"), word = dockWord(card, bk) || "";
      txt.append(ce("span", "nm", bk.name), ce("span", "wd", word));
      open.append(glyph, txt);
      open.setAttribute("aria-label", bk.name + (word ? ", " + word : ""));
      open.addEventListener("click", () => cmKioskTap(card, bk));
      kt.append(open);
      const tvb = st.entity && dockTv(card, bk), ms = st.entity && /^media_player\./.test(st.entity) ? (tvb ? tvb.ps : stateObj(h, st.entity)) : null;
      if (ms && ms.state === "playing") {
        kt.append(key("", "pause", () => jamCall(card, card._hass, "media_player", "media_pause", {entity_id: st.entity}), {cls: orange ? "or" : "", aria: `Pause ${bk.name.toLowerCase()}`, key: "pause:" + bk.name}));
        orange = false;
      }
      dock.append(kt);
    });
    const kh = ce("div", "kh");
    if (c.music && c.music.entity) { // kiosk-music: the other room quietly top left; Library + Pause all under the clock
      const mon = muTop(card, c.music), row = muRow(card, c.music);
      if (mon) { const pl = top.firstChild; if (pl.textContent) { const lw = ce("div", "kmtop"); lw.append(pl, mon); top.prepend(lw); } else pl.replaceWith(mon); }
      if (row) clk.append(row);
    }
    kh.append(top, clk, dock);
    // The mockup measures from the screen edge (44 / 40px; Echo 34 / 28-30px): take off what HA's view already pads. A
    // full-bleed kiosk (1.3.1: the card is the screen) keeps them whole, plus the safe areas (notch, home bar).
    const r = card.getBoundingClientRect(), side = echo ? 34 : 44, tb = echo ? 28 : 40, bt = echo ? 30 : 40;
    if (card._bleed) {
      const sa = (v, e) => `calc(${v}px + env(safe-area-inset-${e}, 0px))`;
      k.style.setProperty("--kpl", sa(side, "left")); k.style.setProperty("--kpr", sa(side, "right"));
      k.style.setProperty("--kpt", sa(tb, "top")); k.style.setProperty("--kpb", sa(bt, "bottom"));
    } else {
      k.style.setProperty("--kpl", Math.max(12, side - r.left) + "px"); k.style.setProperty("--kpr", Math.max(12, side - (innerWidth - r.right)) + "px");
      k.style.setProperty("--kpt", Math.max(12, tb - r.top) + "px"); k.style.setProperty("--kpb", Math.max(12, bt - 16) + "px");
    }
    k.append(kh);
    // the weather line's "high 70°" from the hourly forecast (subscribed once, quietly)
    if (wx && !K.sub) {
      K.sub = true;
      lookHold(card, () => { if (K.unsub) { try { K.unsub(); } catch (e) { /* gone */ } K.unsub = null; } K.sub = false; }); // released on disconnect
      try {
        h.connection.subscribeMessage(ev => {
          // the card left Calm (or the page): stop listening
          if (card._cm !== K || !card.isConnected || card.dataset.look !== JAM_LOOK) { if (K.unsub) { try { K.unsub(); } catch (e) { /* gone */ } K.unsub = null; } K.sub = false; return; }
          const fc = (ev && ev.forecast) || [], day = new Date().toDateString();
          let today = fc.filter(x => new Date(x.datetime).toDateString() === day);
          if (!today.length && fc.length) today = [fc[0]]; // a daily forecast that starts tomorrow: its first day
          if (!today.length) return;
          const night = dark(card._hass), v = night ? Math.min(...today.map(x => Number(x.templow ?? x.temperature))) : Math.max(...today.map(x => Number(x.temperature)));
          const nh = isFinite(v) ? `${night ? "low" : "high"} ${Math.round(v)}°` : null;
          if (nh !== K.hi) { K.hi = nh; cmRedraw(card); }
        }, {type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: wx.entity}).then(u => { if (K.sub) K.unsub = u; else { try { u(); } catch (e) { /* gone */ } } }, () => {});
      } catch (e) { /* no forecast */ }
    }
    if (card._jamSheet) card._jamSheet.hass(h);
    if (card._cmPop && card._cmPop.live) fillPop(card);
    if (card._kmLib) card._kmLib.update();
    card._fit();
    return true;
  };
  /* The word under a dock key: lights "3 on" / "All off"; a TV "On · Nerv//OS" (the source on screen, from the block's jam-tv
     sources), its title while playing, "Off"; a speaker "Playing · Saturn" / "Idle". */
  function dockWord(card, bk) {
    const h = card._hass, st = bk.state || {};
    if (st.count_on) { const n = card._countOn(st); return n ? n + " on" : "All off"; }
    const s = st.entity && /^media_player\./.test(st.entity) ? stateObj(h, st.entity) : null;
    if (!s) return card._stateText(st);
    if (dead(s)) return OFFLINE;
    if (s.state === "off" || s.state === "standby") return "Off";
    const tv = dockTv(card, bk), p = tv ? tv.ps : s, ph = tv ? null : mediaPhase(p); // a speaker: MA's paused player is idle with its track
    if ((tv ? ["playing", "paused"].includes(p.state) : ph !== "off") && p.attributes.media_title) return (tv ? (p.state === "paused" ? "Paused · " : "") : ph === "playing" ? "Playing · " : "Paused · ") + p.attributes.media_title;
    if (tv) { // the TV is on: Playing / Paused / On and the source on screen (else the app), never "Idle" (1.1.0)
      const a = tv.o._activeSource(), app = (a && a.name) || tv.o._app(p.attributes || {}) || appLabel(h, st.app_entity || tv.o._config.current_app_entity);
      return (["playing", "paused", "buffering"].includes(p.state) ? (p.state === "paused" ? "Paused" : "Playing") : "On") + (app ? " · " + app : "");
    }
    return s.state === "idle" ? "Idle" : card._stateText(st);
  }
  /* The dock block's jam-tv (its sheet's card on the block's player) as a stand-in card: {o (jam-tv methods on its config), ps
     (its _playState(): the Cast player's playback while the TV is on)} or null. */
  function dockTv(card, bk) {
    const st = bk.state || {}, tvc = (bk.cards || []).find(x => x && x.type === "custom:jam-tv" && x.media_player === st.entity), T = customElements.get("jam-tv");
    if (!tvc || !T) return null;
    const o = Object.create(T.prototype); o._config = tvc; o._hass = card._hass;
    return {o, ps: o._playState() || stateObj(card._hass, st.entity)};
  }
  /* A dock key: its sheet (full screen; `rows` on the block = cards per row: [1, 4, 2] = scenes / four lights / purifier +
     all off; 1.1.1: every row at its content's height, the group centred, a row of kiosk players takes the height left) or its
     action (a confirmation opens the Calm pop-up). */
  function cmKioskTap(card, bk) {
    const tap = card._tapOf(bk);
    if (tap === "action") {
      const a = bk.tap_action;
      if (a && a.confirmation) { confirmPop(card, bk, a); return; }
      runAction(card, card._hass, a); return;
    }
    if (tap !== "sheet") return;
    // rows: [1, 4, [3, 2]] = cards per row (a list = their widths); a row of kiosk players takes the height left but never
    // less than its content (0.11.0-calm.4: minmax(min-content, 1fr); the body scrolls instead of clipping); rows of lights /
    // switches are their content's height since 1.1.1 (the rockers are capped; stretched they were 400px slabs on the Echo).
    // Without rows (the live dashboards): the block's `columns` as jam-kiosk lays them out (1-3, or widths), cards at their
    // natural height; a block of kiosk player cards (jam-tv / jam-speaker size kiosk, drawn full width by Calm) is one column
    // whose first card takes the height left. At phone width (<= 600px) every sheet is one column of natural-height cards.
    const cards = bk.cards || [], rows = Array.isArray(bk.rows) ? bk.rows.map(r => (Array.isArray(r) ? r.map(Number).filter(n => n > 0) : Array(Math.max(1, Number(r) || 1)).fill(1))) : null;
    let css = "";
    if (rows && rows.reduce((s, r) => s + r.length, 0) === cards.length) {
      const N = 60;
      let i = 0;
      const rowCss = [];
      rows.forEach((ws, r) => {
        const kinds = cards.slice(i, i + ws.length).map(x => String(x && x.type) + (x && x.size === "kiosk" ? ":k" : ""));
        // 1.1.1: rows of lights / switches size to their content (capped rockers); only kiosk players take the height left
        rowCss.push(kinds.some(x => /jam-(tv|speaker):k$/.test(x)) ? "minmax(min-content,1fr)" : "auto");
        const sum = ws.reduce((a, b) => a + b, 0);
        let used = 0;
        ws.forEach((w, j) => { const span = j === ws.length - 1 ? N - used : Math.round(N * w / sum); used += span; css += `.body > :nth-child(${i + j + 1}){grid-column:span ${span};grid-row:${r + 1}}`; });
        i += ws.length;
      });
      // the rows are centred in the sheet when they leave room (safe: a taller body still starts at the top and scrolls)
      css = `.body{grid-template-columns:repeat(${N},minmax(0,1fr));grid-template-rows:${rowCss.join(" ")};align-items:stretch;align-content:start;align-content:safe center}.body > *{min-height:0;height:100%}` + css;
    } else if (cards.some(x => x && x.size === "kiosk" && /jam-(tv|speaker)$/.test(String(x.type))))
      css = ".body{grid-template-rows:minmax(min-content,1fr);grid-auto-rows:min-content;align-items:stretch}.body > :first-child{min-height:0}";
    else {
      const ws = Array.isArray(bk.columns) ? bk.columns.slice(0, 3).map(Number).filter(x => x > 0) : Array(Math.max(1, Math.min(3, Math.round(+bk.columns) || 1))).fill(1);
      if (ws.length > 1) css = `.body{grid-template-columns:${ws.map(w => `minmax(0,${w}fr)`).join(" ")};align-items:start}`;
    }
    css += "@media (max-width:600px){.body{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-auto-rows:max-content;align-items:start}" +
      ".body > :nth-child(n){grid-column:auto;grid-row:auto;height:auto;min-height:auto}}";
    jamCardSheet(card, {title: bk.title || bk.name, kicker: bk.kicker, cards, fullscreen: true, css});
    if (card._jamSheet) card._jamSheet.sheet.pop.toggleAttribute("data-n", isNight(card._jamSheet.sheet.root));
  }
  function confirmPop(card, bk, a) {
    const h = card._hass, ids = [].concat((a.target && a.target.entity_id) || (a.data && a.data.entity_id) || []);
    const lit = ids.map(id => stateObj(h, id)).filter(s => s && s.state === "on");
    popup(card, {kicker: bk.confirm_kicker || "The house", title: (bk.confirm_title || bk.name.replace(/\.*$/, "")) + "?", kiosk: true, cls: "conf", fill: (body, api) => {
      const box = ce("div", "cw conf");
      box.append(ce("span", "big", lit.length ? `${lit.length} light${lit.length > 1 ? "s are" : " is"} on: ${lit.map(s => s.attributes.friendly_name || s.entity_id).join(", ")}.` : "All lights are already off."));
      box.append(ce("span", "note", typeof a.confirmation === "object" && a.confirmation.text ? a.confirmation.text : "Plugs, the purifier and the speakers stay as they are."));
      const k2 = ce("div", "k2");
      k2.append(key("Cancel", null, () => api.close(), {cls: "big", key: "cancel"}), key("Turn them off", null, () => { runAction(card, card._hass, {...a, confirmation: false}); api.close(); }, {cls: "big", key: "confirm", disabled: !lit.length}));
      box.append(k2); body.append(box);
    }});
  }

  /* The whole-card hook: a card Calm knows is drawn here (true); any other card renders as usual (false). A card under a
     fader drag keeps its body until the release (then cmRedraw draws the latest state). */
  function calmRender(card, body) {
    const fn = R[card.localName];
    if (!fn) return false;
    if (card.localName === "jam-kiosk") return fn(card, body);
    if (card._cmDrag) { card._cmPending = true; return true; }
    body.textContent = "";
    body.toggleAttribute("data-n", isNight(body));
    try { return !!fn(card, body); } catch (e) { console.error("jam-cards calm:", card.localName, e); body.textContent = ""; return false; }
  }

  /* =====================================================================================================================
     CSS (the mockup's, with the theme tokens; every class lives in the card's own shadow root or a Calm sheet)
     ===================================================================================================================== */
  const CALM_CSS = `
:host,.pop{--cgd:var(--jam-ground,var(--ink));--cpl:var(--slab);--ckey:var(--slab2);--ckey2:var(--slab3);--cln:var(--line);--chair:var(--jam-hair,var(--line));
  --cink:var(--fg);--cdim:var(--dim);--cwal:var(--living);--ccream:#f3e6c8;--cor:var(--ochre);--cok:var(--jam-ok,#7bd651);--cokg:var(--green);
  --cwarn:var(--jam-warn,#f2c14e);--cwink:var(--jam-warn-text,var(--fg));--calert:var(--red);--calink:var(--alert-text);--cwin:var(--jam-win,var(--ink));
  --cwn:var(--jam-win-off,var(--slab2));--cwrim:var(--jam-win-rim,var(--line));--cgroove:var(--jam-groove,var(--slab2));--ccap:var(--jam-cap,var(--slab));
  --cseg:var(--jam-readout,var(--ink));--csegg:var(--jam-readout-off,var(--slab3));--cdot:var(--jam-dot,var(--line));--settle:cubic-bezier(.16,1,.3,1);
  --cmono:${MONO};-webkit-font-smoothing:antialiased}
.c-cm{font-family:var(--body);color:var(--cink);-webkit-tap-highlight-color:transparent}
.c-cm *,.pop.c-cmp .body *{box-sizing:border-box}
.c-cm button,.pop .body button{font-family:inherit;color:inherit}
.c-cm button:focus-visible,.pop button:focus-visible,.c-cm [role=slider]:focus-visible,.pop [role=slider]:focus-visible{outline:2px solid var(--cink);outline-offset:2px}
.c-lab{font:500 12px var(--cmono);letter-spacing:.16em;text-transform:uppercase;color:var(--cdim)}
.c-note{font-size:14px;color:var(--cdim)}
.num{font-variant-numeric:tabular-nums}
/* glyphs */
.c-cg{display:block;flex:none}
.c-ic{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.c-ic .c-f{fill:currentColor;stroke:none}
.c-og{width:30px;height:30px;fill:none;stroke:var(--cink);stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
[data-st=off] .c-og{stroke:var(--cdim)}
.c-lg{width:30px;height:30px}
.c-lg .c-o{fill:none;stroke:var(--cink);stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
.c-lg .c-s{fill:var(--cwn);stroke:var(--cink);stroke-width:1.5;stroke-linejoin:round;transition:fill calc(300ms * var(--jam-motion,1)) var(--settle)}
.c-lg.c-on .c-s{fill:var(--lc)}
.c-pwg{stroke:var(--cdim);stroke-width:2.2;transition:stroke calc(300ms * var(--jam-motion,1))}
.c-pwg.c-on{stroke:var(--cokg)}
/* indicator windows (status only: the door, the remote's inputs, a playing grille dot) */
.c-ind{position:relative;display:inline-block;flex:none;background:var(--cwn);box-shadow:inset 0 0 0 1px var(--cwrim);vertical-align:middle;font-style:normal}
.c-ind.c-on{background:var(--cwin)}
.c-ind::after{content:"";position:absolute;inset:1.5px;border-radius:inherit;background:var(--c,var(--ccream));opacity:0}
.c-ind.c-on::after{opacity:1}
.c-ind.c-led{width:10px;height:10px;border-radius:50%}.c-ind.c-sq{width:10px;height:10px;border-radius:2px}
/* keys: flat, a hairline; pressed = deeper paper + ink edge; .c-or = the one action; .c-red = alert */
.c-k{appearance:none;position:relative;border:1px solid var(--cln);cursor:pointer;border-radius:12px;background:var(--ckey);color:var(--cink);min-height:44px;padding:8px 14px;
  font:500 15px/1.15 var(--body);display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:transform 80ms;text-align:center;min-width:44px}
.c-k:active{transform:translateY(1px)}
.c-k[aria-pressed=true]{background:var(--ckey2);border-color:var(--cink)}
.c-k.c-or{background:var(--cor);border-color:var(--cor);color:#1a1206}
.c-k.c-red{background:var(--calert);border-color:var(--calert);color:#1c0804}
.pop .body .c-k.c-or:not(:disabled){color:#1a1206}.pop .body .c-k.c-red:not(:disabled){color:#1c0804} /* 1.9.1: beats .pop .body button{color:inherit} (Night's Pause key read 2:1) */
.c-k:disabled{cursor:default;color:var(--cdim)}
.c-k.c-dash{background:transparent;border-style:dashed;color:var(--cdim)}
.c-k .c-ic{width:16px;height:16px}
.c-k.c-wide{width:100%}.c-k.c-big{min-height:52px}
/* cards: a panel with a hairline and soft corners */
.c-cw{background:var(--cpl);border:1px solid var(--cln);border-radius:16px;min-width:0;position:relative}
.c-cmb,.host{height:100%}
/* the name row: symbol, name, state word, › */
.c-pn{appearance:none;border:0;background:none;padding:0;cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:start;text-align:left;min-height:44px;width:100%;color:var(--cink)}
.c-pn.c-static{cursor:default}
.c-pn .c-pt{min-width:0}
.c-pn .c-nm{font:500 17px/1.15 var(--body);display:block;overflow-wrap:anywhere}
.c-pn .c-wd{font:500 12px var(--cmono);letter-spacing:.12em;text-transform:uppercase;color:var(--cdim);display:block;margin-top:4px}
.c-pn .c-wd.c-al{color:var(--calink)}
.c-pn .c-chev{font:400 20px/1 var(--body);color:var(--cdim);padding-top:1px}
[data-st=off] .c-pn .c-nm{color:var(--cdim)}
/* light card: name row over [rocker | fader] */
.c-lc{padding:12px;display:grid;grid-template-rows:auto 1fr;gap:10px;height:100%}
/* the rocker keeps the mockup's narrow paddle on a wide card (0.11.0-calm.4: a full-width light card in a live sheet drew a
   giant horizontal bar): at most 150px wide (kiosk 190px), the fader beside it, the pair at the card's start */
.c-pb{display:grid;grid-template-columns:minmax(0,150px) 48px;justify-content:start;gap:10px;min-height:104px}
.c-pb.c-solo{grid-template-columns:1fr}
.c-lc[data-st=offline]{background:transparent;border:1.5px dashed var(--cdim)}
.c-ofx{display:grid;gap:10px;align-content:start;justify-items:start}
.c-tg{display:grid;align-content:end;border-radius:12px}
/* the rocker (paddle-off): one object; ON = the I half pressed, OFF = the O half pressed; a thin lamp-colour band on the pressed I half */
/* tones (1.1.0): one source, here; raised = the panel, pressed = slab3 by day / the key tone by night
   (Isaac preferred the lighter shade to the 3.2:1 grey), split by a hairline + the 3px edge on the raised half */
.c-rk{--pd-up:var(--cpl);--pd-in:var(--ckey2);--pd-edge:var(--cln);--pd-rim:var(--cln)}
.c-rk[data-pd=night]{--pd-in:var(--ckey)}
.c-rk{position:relative;box-sizing:border-box;display:grid;grid-template-rows:1fr 1fr;overflow:hidden;padding:0;min-height:96px;cursor:pointer;
  background:var(--pd-up,var(--cpl));border:1.5px solid var(--pd-rim,var(--cln));border-radius:12px;--pd-sym:18px;--pd-sw:4;--pd-ew:3px;--pd-band:5px;transform-origin:50% 50%}
/* the halves fill their rows, set out in full (1.1.2): WebKit's UA style gives every <button> align-items: flex-start
   (Safari / WKWebView up to 17, the iPad kiosk; Chromium dropped it), so in the button's grid each half shrank to its
   symbol at the top of its row: the I sat against the lamp band like a "T", the pressed tone filled only that small box and
   the O sat right under the split (Isaac: "The symbols on the paddles on the iPad kiosk look weird") */
.c-rk{align-items:stretch;justify-items:stretch}
.c-rk i{position:relative;display:flex;align-items:center;justify-content:center;align-self:stretch;justify-self:stretch;font-style:normal;min-width:0;min-height:0;
  background:var(--pd-up,var(--cpl));color:var(--cink)}
.c-rk .c-pd-off{border-top:1px solid var(--pd-rim,var(--cln))}
.c-rk svg{display:block;flex:none;width:var(--pd-sym);height:var(--pd-sym);overflow:visible}
.c-rk svg *{fill:none;stroke:currentColor;stroke-width:var(--pd-sw);stroke-linecap:butt}
.c-rk[aria-pressed=true] .c-pd-on,.c-rk[aria-pressed=false] .c-pd-off{background:var(--pd-in,var(--ckey2))}
.c-rk[aria-pressed=true] .c-pd-off{box-shadow:inset 0 var(--pd-ew) 0 var(--pd-edge,var(--cln))}
.c-rk[aria-pressed=false] .c-pd-on{box-shadow:inset 0 calc(var(--pd-ew) * -1) 0 var(--pd-edge,var(--cln))}
.c-rk[aria-pressed=true] .c-pd-on{box-shadow:inset 0 var(--pd-band) 0 var(--lc,var(--ccream))}
.c-rk:disabled{cursor:default;background:transparent;border:1.5px dashed var(--cdim)}
.c-rk:disabled i{background:transparent;color:var(--cdim)}
@keyframes cm-rock-on{0%{transform:perspective(240px) rotateX(-9deg)}55%{transform:perspective(240px) rotateX(9deg)}100%{transform:none}}
@keyframes cm-rock-off{0%{transform:perspective(240px) rotateX(9deg)}55%{transform:perspective(240px) rotateX(-9deg)}100%{transform:none}}
.c-rk.c-rock-on{animation:cm-rock-on 150ms var(--settle)}.c-rk.c-rock-off{animation:cm-rock-off 150ms var(--settle)}
.c-rk.c-mini{width:52px;height:48px;min-height:0;border-radius:9px;--pd-sym:12px;--pd-sw:4;--pd-ew:2px;--pd-band:3px}
/* faders: a flat groove, the fill in the lamp's colour (cream for volume), a flat cap with an ink rim */
.c-vf{position:relative;border-radius:10px;background:var(--cgroove);border:1px solid var(--cln);cursor:ns-resize;touch-action:none;min-height:96px;--vn:0}
.c-vf::before,.c-hf::before{content:"";position:absolute;inset:-4px}
.c-vf .c-fl{position:absolute;left:3px;right:3px;bottom:3px;height:calc((100% - 6px) * var(--vn));border-radius:7px;background:var(--lc,var(--ccream));opacity:0;transition:opacity 200ms}
.c-vf.c-lit .c-fl{opacity:1}
.c-vf.c-pale .c-fl{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cink) 28%,transparent)}
.c-vf .c-cp{position:absolute;left:-1px;right:-1px;height:18px;bottom:calc((100% - 18px) * var(--vn));border-radius:6px;background:var(--ccap);border:1.5px solid var(--cink);display:grid;place-items:center;font-style:normal}
.c-vf .c-cp b{font:600 12px var(--cmono);color:#19202e;opacity:0}
.c-vf[data-drag] .c-cp b,.c-kio .c-vf .c-cp b{opacity:1}
.c-vf.c-dis{cursor:default;background:transparent;border:1.5px dashed var(--cln)}.c-vf.c-dis .c-cp,.c-vf.c-dis .c-fl{display:none}
.c-hf{position:relative;height:48px;border-radius:12px;background:var(--cgroove);border:1px solid var(--cln);cursor:ew-resize;touch-action:none;--vn:0;min-width:0}
.c-hf .c-fl{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px) * var(--vn));border-radius:9px;background:var(--lc,var(--ccream));opacity:0}
.c-hf.c-lit .c-fl{opacity:1}
.c-hf .c-cp{position:absolute;top:-1px;bottom:-1px;width:46px;left:calc((100% - 46px) * var(--vn));border-radius:10px;background:var(--ccap);border:1.5px solid var(--cink);display:grid;place-items:center;font-style:normal}
.c-hf .c-cp b{font:600 14px var(--cmono);color:#19202e}
.c-hf.c-quiet .c-cp b{opacity:0}.c-hf.c-quiet[data-drag] .c-cp b{opacity:1}
.c-hf.c-big{height:60px}.c-hf.c-big .c-cp{width:62px}.c-hf.c-big .c-cp b{font-size:17px}
.c-hf.c-sm{height:44px}.c-hf.c-sm .c-cp{width:44px}
.c-hf.c-dis{cursor:default;background:transparent;border:1.5px dashed var(--cln)}.c-hf.c-dis .c-cp,.c-hf.c-dis .c-fl{display:none}
.c-vrow{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center}
.c-vsteps{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:8px}
.c-vsteps .c-k{padding:0}
/* the small switch in Calm (core .jsw): the house tokens */
.jsw:focus-visible{outline:2px solid var(--cink);outline-offset:3px}
.c-swrow{display:flex;justify-content:space-between;align-items:center;gap:10px;align-self:end;min-height:44px}
.c-sc{grid-template-rows:auto 1fr}
/* air purifier: a tiny appliance in the house paper */
.c-appl{padding:12px 14px 14px;display:grid;gap:12px}
.c-grille{height:16px;border-radius:4px;background:radial-gradient(circle,var(--cdot) 1.9px,transparent 2.4px) 0 0/9px 8px}
.c-appl .c-afc{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center}
.c-appl .c-afc.c-nro{grid-template-columns:minmax(0,1fr) auto}
.c-appl .c-ro{display:grid;gap:4px;justify-items:start}
.c-appl .c-u{font:500 12px var(--cmono);letter-spacing:.12em;color:var(--cdim)}
.c-appl .c-an{min-width:0;cursor:pointer}
.c-aname{font:500 17px var(--body);display:block}
.c-asub{font-size:14px;color:var(--cdim);display:block}
.c-seg7{display:inline-block;background:var(--cseg);border-radius:6px;padding:6px 8px}
.c-seg7 svg{display:block;height:24px;width:auto}
.c-seg7 .c-sg{fill:var(--csegg)}.c-seg7 .c-sg.c-on{fill:var(--ccream)}
.c-akeys{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:6px}
.c-akeys .c-k{font:500 14px var(--cmono);padding:8px 4px}
/* dehumidifier (jam-humidifier): the purifier's parts + the tank / fault bands and the target steps */
.c-hum.c-tank{border-color:var(--calert);box-shadow:inset 0 0 0 1px var(--calert)}
.c-hum .c-asub.c-al{color:var(--calink)}
.c-hum .c-asub,.c-hum .c-akeys .c-k{font-size:15px}
.c-hband{display:flex;align-items:center;gap:10px;min-height:48px;padding:10px 14px;border-radius:12px;background:var(--calert);color:#1c0804;font:600 15px/1.25 var(--body);overflow-wrap:anywhere}
.c-hband svg{flex:none;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.c-hband.c-hflt{min-height:36px;padding:7px 12px;background:var(--cor);color:#1a1206;font:500 13px/1.25 var(--body)}
.c-htc{grid-template-columns:56px minmax(0,1fr) 56px}
.c-htc .c-k{min-height:52px}
.c-htc .c-htv{flex-direction:column;gap:7px;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;min-width:0;padding:8px 12px}
.c-htv .c-hv{font:500 15px var(--cmono);white-space:nowrap;font-variant-numeric:tabular-nums}
.c-hgr{display:block;width:100%;height:4px;border-radius:2px;background:var(--cgroove);box-shadow:inset 0 0 0 1px var(--cln);overflow:hidden}
.c-hgf{display:block;height:100%;background:var(--cink)}
.c-hum.c-acc .c-hgf{background:var(--acc)}
.c-htc.c-cont .c-hgf{visibility:hidden}
.c-htc.c-cont .c-k:not(:disabled),.c-htc.c-cont .c-hv{color:var(--cdim)}
.c-htv[aria-disabled=true]{cursor:default;background:transparent;border-style:dashed;color:var(--cdim)}
.c-hrow{display:grid;gap:6px;min-width:0}
.c-hum.c-acc .c-akeys .c-k[aria-pressed=true]{box-shadow:inset 0 -3px 0 var(--acc)}
.c-hum[data-st=off] .c-k:not(:disabled),.c-hum[data-st=off] .c-hv{color:var(--cdim)}
.c-hum[data-st=off] .c-k[aria-pressed=true]{color:var(--cink);border-color:var(--cdim)}
.c-hum[data-st=off] .c-hgf{background:var(--cdim)}
.c-hum .c-k:disabled{background:transparent;border-style:dashed}
/* plug power (1.5.0): jam-tile opens the plug pop-up from its body (no pointer cursor: the name button is the named control); jam-humidifier's watts are a link-like button (44px hit) */
.c-plw{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;color:var(--cink);cursor:pointer;position:relative;font-variant-numeric:tabular-nums;
  text-decoration:underline;text-decoration-color:var(--cdim);text-underline-offset:3px;border-radius:4px}
.c-plw::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:44px;transform:translate(-50%,-50%)}
/* the plug pop-up: hero (live watts + the 2-minute strip), the history chart with its range keys, the energy tiles */
.c-plh{padding:14px 16px 12px;display:grid;gap:6px;justify-items:start}
.c-plv{font:300 56px/1 var(--body);letter-spacing:-.01em;white-space:nowrap;color:var(--cink)}
.c-plh[data-st=none] .c-plv{font:500 24px/1.2 var(--body);letter-spacing:0;white-space:normal}
.c-pln{font:400 15px/1.35 var(--body);color:var(--cdim)}
.c-pln[hidden],.c-pll[hidden],.c-plavg[hidden],.c-pltip[hidden]{display:none}
.c-pll{display:grid;gap:2px;width:100%;margin-top:4px}
.c-plsk{height:44px;width:100%;min-width:0}
.c-plsk svg,.c-plch svg{display:block;overflow:visible}
.c-plhist{padding:12px 16px;display:grid;gap:8px}
.c-plhd{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap}
.c-plseg{display:grid;grid-template-columns:repeat(3,auto);gap:6px}
.c-plseg .c-k{min-width:56px;padding:8px 12px;font-size:15px}
.c-plch{position:relative;height:150px;min-width:0;touch-action:pan-y;cursor:crosshair;user-select:none;-webkit-user-select:none}
.c-plnd{display:grid;place-items:center;height:100%;font:400 15px/1.3 var(--body);color:var(--cdim);text-align:center}
.c-plar{fill:color-mix(in srgb,var(--cink) 10%,transparent);stroke:none}
.c-plln{fill:none;stroke:var(--cink);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.c-plgd{stroke:var(--chair);stroke-width:1}
.c-plgl{font:500 12px var(--cmono);fill:var(--cdim)}
.c-pldot{fill:var(--cink);stroke:var(--cpl);stroke-width:2}
.c-plx{stroke:var(--cdim);stroke-width:1;stroke-dasharray:3 3}
.c-pltip{position:absolute;top:-6px;transform:translateX(-50%);pointer-events:none;background:var(--cpl);border:1px solid var(--cln);border-radius:10px;padding:4px 9px;
  font:500 13px/1.2 var(--cmono);white-space:nowrap;color:var(--cink)}
.c-plax{display:flex;justify-content:space-between;gap:12px;font:500 12px var(--cmono);letter-spacing:.08em;text-transform:uppercase;color:var(--cdim)}
.c-plmm{display:flex;flex-wrap:wrap;gap:4px 18px;font:500 15px/1.3 var(--cmono);color:var(--cink);border-top:1px solid var(--chair);padding-top:8px}
.c-plmm .c-lab{margin-right:6px}
.c-plst{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px}
.c-plt{background:var(--cpl);border:1px solid var(--cln);border-radius:12px;padding:10px 12px;display:grid;gap:4px;min-width:0}
.c-pltv{font:400 17px/1.2 var(--body);white-space:nowrap;color:var(--cink)}
.c-plavg{margin:0;font:400 15px/1.35 var(--body);color:var(--cdim)}
/* scenes: pills (a 4-up grid in a narrow column) */
.c-scn{display:flex;gap:8px;flex-wrap:wrap}
.c-scn .c-k{border-radius:999px;padding:8px 16px}
@container (max-width:420px){.c-scn{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.c-scn .c-k{border-radius:12px;padding:6px 4px;font-size:14px;line-height:1.1}}
/* The scenes row's query container is the jam-scenes host only (0.11.0-calm.2): a bare :host also matched every Calm-styled
   root's host, the body-attached pop-up / kiosk sheet holder and screensaver layer included, and Safari / WKWebView up to
   18.x (the iPad kiosk, iPadOS 17) still gives a query container layout containment, so the holder (0px tall, at the end
   of <body>) became the containing block of the fixed .pop: every pop-up opened below the screen. */
:host(jam-scenes){container-type:inline-size}
/* house strip */
.c-hs{padding:14px 16px;display:grid;gap:12px}
.c-hs .c-tp{display:flex;justify-content:space-between;gap:12px;align-items:flex-end}
.c-hs .c-big{font:300 40px/1 var(--body);letter-spacing:-.01em;color:var(--cink);cursor:pointer}
.c-hs .c-big small{font-size:18px;color:var(--cdim);margin-left:2px;letter-spacing:0}
.c-hs .c-rt{text-align:right}
.c-hs .c-rt .c-big{font-size:30px}
.c-hs .c-rt .c-big .c-w{font-size:18px;letter-spacing:0}
.c-hs .c-dr{display:flex;gap:10px;align-items:center;border-top:1px solid var(--chair);padding-top:12px;min-height:44px}
.c-hs .c-dr .c-w{cursor:pointer;align-self:stretch;display:flex;align-items:center}
.c-hs .c-dr .c-w{flex:1;min-width:0;font:500 15px var(--body)}
.c-dw{font:500 12px var(--cmono);letter-spacing:.12em;text-transform:uppercase;color:var(--cdim);margin-left:6px}
.c-dw.c-warn{color:var(--cwink)}.c-dw.c-alert{color:var(--calink)}
.c-ppl{display:flex;gap:14px;flex-wrap:wrap;font-size:14px}
.c-ppl span{display:inline-flex;gap:6px;align-items:center}
.c-ptag{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:4px;background:var(--c);color:#fff;font:600 12px var(--cmono);font-style:normal}
.c-ppl .c-away{color:var(--cdim)}
.c-ppl .c-away .c-ptag{background:transparent;color:var(--cdim);box-shadow:inset 0 0 0 1.5px var(--cdim)}
/* the strip's two halves (1.1.0): each one button, label + number; the › says it opens */
.c-hs .c-half{appearance:none;border:0;background:none;padding:2px 0;margin:0;color:var(--cink);font:inherit;cursor:pointer;display:grid;gap:4px;align-content:end;
  justify-items:start;text-align:left;min-height:44px;min-width:0;border-radius:10px}
.c-hs .c-half.c-rt{justify-items:end;text-align:right}
.c-hs .c-half .c-big{cursor:inherit}
.c-hs .c-half > .c-lab::after{content:" ›";letter-spacing:0}
.c-hs .c-half:hover > .c-lab{color:var(--cink)}
/* the kiosk's facts line: its inside part and its weather part are buttons */
.c-fb{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer;position:relative;text-align:left;border-radius:6px}
.c-fb::after{content:"";position:absolute;left:0;right:0;top:50%;height:max(100%,48px);transform:translateY(-50%)}
.c-fb:hover{color:var(--cink)}
/* the inside / outside pop-ups (1.1.0): readouts, the rooms with their sparklines, the house graphs; now, details, next days */
.pop.c-cmp.c-clim:not(.c-kio) .sheet,.pop.c-cmp.c-wxp:not(.c-kio) .sheet{max-width:520px}
.c-rds{display:flex;flex-wrap:wrap;gap:6px 26px;padding:12px 16px}
.c-rd{appearance:none;border:0;background:none;padding:4px 0;margin:0;color:var(--cink);cursor:pointer;display:grid;gap:5px;align-content:start;justify-items:start;text-align:left;
  min-height:44px;min-width:0;border-radius:10px;font:inherit}
div.c-rd{cursor:default}
.c-rv{font:300 34px/1 var(--body);letter-spacing:-.01em;white-space:nowrap}
.c-rd.c-word .c-rv{font:500 20px/1.2 var(--body);letter-spacing:0;padding-top:7px;white-space:normal}
.c-rs{font-size:14px;line-height:1.3;color:var(--cdim)}
.c-rms{padding:4px 0;display:grid}
.c-rm{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:0 14px}
.c-rms.c-nohum .c-rm{grid-template-columns:minmax(0,1fr) auto}
.c-rm{appearance:none;border:0;background:none;margin:0;color:var(--cink);text-align:left;min-height:50px;cursor:pointer;font:inherit;width:100%;border-radius:10px}
.c-rm + .c-rm{border-top:1px solid var(--chair);border-radius:0}
.c-rmn{font:500 16px/1.2 var(--body);overflow-wrap:break-word;min-width:0}
.c-rmc{display:flex;align-items:center;justify-content:flex-end;gap:6px;min-width:0}
.c-rmv{font:400 17px/1 var(--body);min-width:40px;text-align:right;white-space:nowrap}
.c-spkl{display:block;width:56px;height:26px;flex:none;overflow:visible}
.c-spkl path{fill:none;stroke:var(--cink);stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.c-spkl .c-spn{stroke:var(--cln);stroke-dasharray:2 4}
.c-spkl circle{fill:var(--cink)}
.c-gph > jam-graph{display:block}
.c-wxn{padding:14px 16px;display:grid;gap:14px}
.c-wxt{display:flex;gap:14px;align-items:center}
.c-wxt .gl{display:block;width:56px;height:56px;flex:none;color:var(--cink);overflow:visible}
.c-wxw{display:grid;gap:3px;min-width:0}
.c-wxb{font:300 40px/1 var(--body);letter-spacing:-.01em}
.c-wxc{font:500 17px/1.2 var(--body)}
.c-wxs{font-size:14px;color:var(--cdim)}
.c-wxd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0;border-top:1px solid var(--chair);padding-top:12px}
.c-wxi{display:grid;gap:4px;min-width:0;align-content:start}
.c-wxi dd{margin:0;font:400 16px/1.25 var(--body);overflow-wrap:anywhere}
.c-wxf{padding:2px 0;display:grid}
.c-fd{display:grid;grid-template-columns:50px 30px 36px minmax(0,1fr) 36px;column-gap:8px;row-gap:2px;align-items:center;padding:9px 14px}
.c-fd + .c-fd{border-top:1px solid var(--chair)}
.c-fdn{font:500 15px/1.2 var(--body)}
.c-fd .gl{display:block;width:30px;height:30px;color:var(--cink);overflow:visible}
.c-flo,.c-fhi{font:400 15px/1 var(--body);white-space:nowrap}
.c-flo{text-align:right;color:var(--cdim)}
.c-fbar{position:relative;height:6px;border-radius:3px;background:var(--cgroove);box-shadow:inset 0 0 0 1px var(--cln)}
.c-fbar i{position:absolute;top:0;bottom:0;border-radius:3px;background:var(--cink);min-width:6px}
.c-fnow{position:absolute;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:var(--cpl);box-shadow:0 0 0 2px var(--cink)}
.c-fds{grid-column:2/-1;font-size:14px;line-height:1.3;color:var(--cdim)}
.c-fd.c-today .c-fdn{font-weight:600}
.c-attr{font-size:12px;color:var(--cdim);padding:0 2px}
.pop.c-kio .c-rv{font-size:44px}.pop.c-kio .c-rd.c-word .c-rv{font-size:24px}.pop.c-kio .c-rs{font-size:16px}
.pop.c-kio .c-wxd{grid-template-columns:repeat(2,minmax(0,1fr))}
.pop.c-kio .c-rm{gap:10px}.pop.c-kio .c-rmc .c-spkl{width:44px}
@media (max-height:640px){ /* the Echo Show's 601px: the inside pop-up stays one screen */
  .pop.c-cmp.c-kio.c-clim .sheet > .face,.pop.c-cmp.c-kio.c-wxp .sheet > .face{--p-t:16px;--p-b:16px;gap:12px}
  .pop.c-kio .c-rds{padding:8px 14px;gap:2px 20px}.pop.c-kio .c-rv{font-size:38px}.pop.c-kio .c-rd.c-word .c-rv{font-size:22px;padding-top:4px}
  .pop.c-kio .c-rm{min-height:44px}.pop.c-kio .c-wxn{gap:10px;padding:12px 14px}.pop.c-kio .c-fd{padding:6px 14px}
}
.pop.c-kio .c-rmn{font-size:18px}.pop.c-kio .c-rmv{font-size:19px;min-width:48px}.pop.c-kio .c-rm{min-height:52px}
.pop.c-kio .c-wxb{font-size:52px}.pop.c-kio .c-wxc{font-size:21px}.pop.c-kio .c-wxs{font-size:16px}.pop.c-kio .c-wxi dd{font-size:18px}
.pop.c-kio .c-fd{grid-template-columns:62px 34px 44px minmax(0,1fr) 44px;padding:8px 16px}.pop.c-kio .c-fd .gl{width:34px;height:34px}
.pop.c-kio .c-fdn,.pop.c-kio .c-flo,.pop.c-kio .c-fhi{font-size:18px}.pop.c-kio .c-fds{font-size:15px}.pop.c-kio .c-attr{font-size:15px}
/* room head */
.c-rh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:6px 2px 0} /* padding, not margin: a margin collapsed out of the card (0.11.0-calm.4) */
.c-rh .c-rt{font:500 26px/1.1 var(--body)}
.c-rh .c-rc{font:500 13px var(--cmono);letter-spacing:.06em;color:var(--cdim)}
/* media cards */
.c-mc{padding:14px;display:grid;gap:12px;align-content:start}
.c-mtitle{font:500 21px/1.2 var(--body);display:block;overflow-wrap:anywhere}
.c-mtitle.c-xl{font-size:28px}
.c-msub{font:500 13px var(--cmono);letter-spacing:.06em;color:var(--cdim);display:block;margin-top:3px;overflow-wrap:anywhere}
.c-prog{height:3px;border-radius:2px;background:var(--chair);position:relative;overflow:hidden}
.c-prog i{position:absolute;inset:0 auto 0 0;background:var(--cink)}
.c-k3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.c-k2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.c-gr{width:64px;height:64px;border-radius:12px;background:var(--ckey);border:1px solid var(--cln);display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:10px;place-items:center;flex:none}
.c-gr i{width:7px;height:7px;border-radius:50%;background:var(--cdot)}
.c-gr i.c-on{background:var(--ccream);box-shadow:0 0 0 1.5px var(--cwin)}
.c-np{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center}
.c-pcrow{padding:10px 12px 10px 14px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center}
.c-sum{display:grid;gap:12px}
.c-sumh{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.c-sumh > span{display:grid;min-width:0}
/* lists */
.c-lst{display:grid}
.c-lr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 12px;min-height:60px}
.c-lr+.c-lr{border-top:1px solid var(--chair)}
.c-lr .c-nm{font:500 16px var(--body);display:block}
.c-lr .c-wd{font:500 12px var(--cmono);letter-spacing:.12em;text-transform:uppercase;color:var(--cdim);display:block;margin-top:2px}
.c-blk{display:grid;gap:8px}
.c-bh{display:flex;justify-content:space-between;align-items:center;gap:8px}
/* source tiles: the colour is a printed band; the one on screen presses in and says so */
.c-src{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.c-srt{appearance:none;cursor:pointer;border-radius:12px;background:var(--cpl);border:1px solid var(--cln);min-height:78px;padding:0 10px 9px;display:grid;align-content:space-between;justify-items:start;text-align:left;overflow:hidden;color:var(--cink)}
.c-srt .c-tab{display:block;height:6px;width:calc(100% + 20px);margin:0 -10px;background:var(--c)}
.c-srt .c-nm{font:500 15px/1.15 var(--body)}
.c-srt .c-on{font:500 12px var(--cmono);letter-spacing:.1em;text-transform:uppercase;color:var(--cdim)}
.c-srt[aria-pressed=true]{background:var(--ckey2);border-color:var(--cink)}
.c-srt[aria-pressed=true] .c-on{color:var(--cink)}
/* light pop-up parts */
/* the Presets block (Isaac's review 2026-12-01): the whites in one row of compact 44px keys (a swatch dot, the name, the
   kelvin in Plex Mono 12px, one line; a longer config list wraps only where a key would drop under 128px), then your colours */
.c-prs{gap:10px}
.c-wh{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,128px),1fr));gap:8px}
.c-wh .c-k{justify-content:flex-start;gap:10px;height:44px;min-height:44px;padding:0 12px;min-width:0;white-space:nowrap}
.c-wh .c-k .c-wsw{display:block;flex:none;width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px var(--cln)}
.c-wh .c-k .kl{min-width:0;overflow:hidden;text-overflow:ellipsis}
.c-wh .c-k small{flex:none;margin-left:auto;font:400 12px var(--cmono);color:var(--cdim)}
.c-tvc{display:inline-flex;align-items:center;gap:10px}
/* stepless colour sliders: a line with the name and its value (Plex Mono, right), then the full-width track; the track is the
   colour itself (inset in the groove), the cap a tall narrow ink-rimmed thumb that leaves the colour visible; the chip on the
   block's label row shows the result */
.c-tones{display:grid;gap:6px}
.c-tl{display:flex;justify-content:space-between;align-items:baseline;gap:10px;min-width:0}
.c-tl + .c-hf + .c-tl{margin-top:8px}
.c-tl .c-tv{font:500 15px/1 var(--cmono);color:var(--cink);letter-spacing:.02em;white-space:nowrap}
.c-hf.c-tone{height:44px;cursor:ew-resize}
.c-hf.c-tone .c-fl{width:auto;right:3px;opacity:1;background:var(--trk,var(--cgroove))}
.c-hf.c-tone .c-cp{width:18px;top:-5px;bottom:-5px;left:calc((100% - 18px) * var(--vn));border-radius:7px;box-shadow:inset 0 0 0 2px var(--ccap)}
.c-hf.c-tone .c-cp b{display:none}
.c-tchip{display:block;width:40px;height:20px;border-radius:6px;background:var(--c,var(--cgroove));border:1px solid var(--cln);flex:none}
/* your colours: the swatch keys share the row with Save this (44-76px each), so the Presets block stays two rows on a phone
   and in a kiosk pop-up's column (the Echo's 601px) */
.c-yc{display:flex;gap:6px;flex-wrap:wrap}
.c-yc .c-k{flex:1 1 44px;min-width:44px;max-width:76px;padding:8px 6px}
.c-yc .c-k[data-key=save]{flex:none;max-width:none;padding:8px 12px}
.c-chips3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.c-chips3 .c-k{padding:8px 6px;font-size:14px}
.c-swin{width:30px;height:16px;border-radius:4px;background:var(--c);border:1px solid var(--cln);display:block}
.c-mem{display:grid;grid-template-columns:minmax(0,92px) minmax(0,1fr) auto;gap:10px;align-items:center;font-size:15px}
/* WLED (2026-12-01): the strip preview = 44 LED dots on a rounded bar (each dot one flat colour: the gradient is data), the
   three stops, the compact stop picker, Blend, the palette list and the effect grid (2-3 columns, about 6 rows, then it
   scrolls inside its block), Favourites, Speed / Intensity side by side, the Single colour disclosure. A moving effect
   shimmers the dots (a slow brightness wave, not a simulation); none with reduced motion. */
.c-wlg,.c-wan{gap:10px}
/* the bar is the strip itself (a drawn object, like the remote): dark by day too, so the LEDs' own colours read */
.c-wls{display:grid;grid-template-columns:repeat(44,minmax(0,1fr));gap:2px;align-items:center;padding:7px 12px;border-radius:999px;background:#0b0f16;border:1px solid var(--cln)}
.c-wls i{display:block;width:100%;aspect-ratio:1;border-radius:50%;background:var(--c)}
.c-wls.c-woff i{opacity:.45}
@keyframes c-wl-sh{0%,100%{opacity:1}50%{opacity:.5}}
.c-wls.c-wmv i{animation:c-wl-sh 2.6s ease-in-out infinite;animation-delay:calc(var(--i) * -110ms)}
@media (prefers-reduced-motion:reduce){.c-wls.c-wmv i{animation:none}}
/* 1.7.0 live strip: the real LEDs, flat, no shimmer or transition; an LED that is off = the empty ring (as a member chip's
   off dot); the LIVE kicker beside the Gradient label keeps its space while hidden */
.c-wls.c-wlv i{animation:none;transition:none}
.c-wls i.c-wl0{background:transparent;box-sizing:border-box;border:1px solid var(--cdim)}
.c-wlh{justify-content:flex-start}.c-wlh > .c-wlive{visibility:hidden;flex:none}.c-wlh > .c-wlive.c-wlon{visibility:visible}
.c-wlh > .c-wrun{margin-left:auto}
.c-wst{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.c-wst .c-k{justify-content:flex-start;gap:8px;padding:0 10px;min-width:0;white-space:nowrap}
.c-wst .c-wsc{display:block;flex:none;width:20px;height:20px;border-radius:6px;background:var(--c);border:1px solid var(--cln)}
.c-wst .c-k[aria-expanded=true]{background:var(--ckey2);border-color:var(--cink)}
.c-wst .kl,.c-wbl .kl,.c-wpl .kl,.c-wfx .kl,.c-wfv .kl,.c-wdis .kl{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.c-wpk{display:grid;gap:6px;padding:10px 12px 12px;border:1px solid var(--cink);border-radius:12px}
.c-wpk .c-wsws{margin-top:6px}
.c-wbl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.c-wbl .c-k,.c-wpl .c-k,.c-wfx .c-k,.c-wfv .c-k{min-width:0;padding:8px 10px}
.c-wbh{min-height:44px}
.c-wmore{flex:none;padding:8px 12px}
.c-wmore[aria-expanded=true]{background:var(--ckey2);border-color:var(--cink)}
.c-wpl,.c-wfx{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:6px;align-content:start;overflow-y:auto;overscroll-behavior:contain;padding:2px}
.c-wpl{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));max-height:200px}
.c-wfx{max-height:calc(6 * 44px + 5 * 6px + 4px)}
.c-wfx .c-k,.c-wpl .c-k{height:44px}
.c-wfx .c-k[hidden]{display:none}
.c-wfv{display:flex;flex-wrap:wrap;gap:6px}
.c-wfv .c-k{flex:0 1 auto}
.c-wq{appearance:none;display:block;width:100%;height:44px;border-radius:12px;border:1px solid var(--cln);background:var(--ckey);color:var(--cink);font:500 15px var(--body);padding:0 14px;margin:0}
.c-wq::placeholder{color:var(--cdim);opacity:1}
.c-wq:focus-visible{outline:2px solid var(--cink);outline-offset:2px}
.c-wsp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.c-wsl{display:grid;gap:6px;min-width:0}
.c-wnote{font-size:13px;line-height:1.35}
.c-wgh{min-width:0}.c-wrun{flex:0 1 auto;min-width:0;font-size:13px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-wcus{flex:1 1 0;min-width:0;font-size:13px;line-height:1.3;text-align:right;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.c-wnote[hidden]{display:none}
.c-wone{gap:12px}
.c-wdis{justify-content:space-between;width:100%;padding:8px 14px}
.c-wdis .c-chev{font:400 20px/1 var(--body);color:var(--cdim)}
.c-wdis[aria-expanded=true]{background:var(--ckey2);border-color:var(--cink)}
/* group member chips (2026-12-01): which members the controls change; selected = the pressed key + an accent outline, unselected
   quiet (no fill, dim name); the dot is the member's colour (a hollow ring off, dashed offline); at the right edge the member's
   own paddle (Isaac's review 2026-12-01: the cards' I / O rocker, its tones from .c-rk, shrunk to a 44px square in the chip) */
.c-msl{display:flex;flex-wrap:wrap;gap:10px;padding:2px}
.c-mch{display:inline-flex;align-items:stretch;min-height:50px;max-width:100%;min-width:0;border:1px solid var(--cln);border-radius:12px;background:transparent;color:var(--cdim)}
.c-mch.c-msel{background:var(--ckey2);border-color:var(--cink);color:var(--cink);box-shadow:0 0 0 2px var(--macc,var(--cink))}
.c-mpk{appearance:none;border:0;background:none;cursor:pointer;display:inline-flex;align-items:center;gap:10px;min-height:48px;min-width:0;padding:0 10px 0 14px;font:500 15px/1.15 var(--body);text-align:left;border-radius:11px 0 0 11px}
.c-rk.c-chp{flex:none;align-self:center;width:44px;height:44px;min-height:0;margin:0 2px 0 0;border-radius:9px;--pd-sym:11px;--pd-sw:4;--pd-ew:2px;--pd-band:3px}
.c-mnm{overflow-wrap:anywhere;min-width:0}
.c-mdt{display:block;flex:none;width:14px;height:14px;border-radius:50%;background:var(--c,var(--ccream));box-shadow:inset 0 0 0 1px var(--cln)}
.c-mdt.c-moff{background:transparent;box-shadow:none;border:2px solid var(--cdim)}
.c-mdt.c-mdead{background:transparent;box-shadow:none;border:2px dashed var(--cdim)}
.c-mhint{align-self:center;padding:0 4px;font:500 15px/1.2 var(--body);color:var(--cink)}
.c-nosel{opacity:.4;pointer-events:none}
.c-ofl{padding:16px;display:grid;gap:12px;justify-items:start;border-style:dashed;background:transparent}
.c-conf{padding:16px;display:grid;gap:14px}
.c-kalloff{display:grid;gap:10px;align-content:center;padding:16px;height:100%}
.c-gh{border-top:1px solid var(--cln);padding-top:10px;margin-top:4px}
.c-conf .c-big{font-size:17px}
/* the remote (round 5, kept exactly: soft plastic, the red IR window at the top) */
.c-remote{position:relative;width:264px;margin:10px auto 4px;border-radius:46px 46px 66px 66px;padding:34px 18px 24px;display:grid;gap:14px;
  background:linear-gradient(180deg,#ece9e3,#d3cfc8);box-shadow:inset 0 3px 2px #ffffffb3,inset 0 -6px 10px #00000026,0 14px 26px #00000040;color:#2a2926}
[data-n] .c-remote{background:linear-gradient(180deg,#43413d,#2d2b28);box-shadow:inset 0 3px 2px #ffffff1f,inset 0 -6px 10px #00000080,0 14px 26px #000000a0;color:#e4dfd5}
.c-remote .c-ind{--cwn:#dcd7cd;--cwin:#151413;--cwrim:#0000003d}
[data-n] .c-remote .c-ind{--cwn:#151413;--cwin:#151413}
.c-irlens{position:absolute;top:-5px;left:50%;width:44px;height:12px;margin-left:-22px;border-radius:8px 8px 4px 4px;background:#3a0d0a;box-shadow:inset 0 2px 2px #000,0 1px 0 #ffffff40;overflow:hidden}
.c-irlens::after{content:"";position:absolute;inset:2px 3px;border-radius:5px 5px 2px 2px;background:#ff3b2e;opacity:0;transition:opacity 220ms ease-out}
.c-irlens.c-tx::after{opacity:1;transition:none}
.c-engr{font:600 12px var(--cmono);letter-spacing:.2em;text-transform:uppercase;color:#00000094}
[data-n] .c-engr{color:#ffffff8a}
.c-rg{display:flex;justify-content:space-between;align-items:center}
.c-rkey{appearance:none;border:0;cursor:pointer;border-radius:12px;background:#33322f;color:#ece8df;box-shadow:inset 0 1px 0 #ffffff1f,0 2px 0 #000000a0;display:grid;place-items:center;gap:2px;
  min-height:48px;padding:6px 4px;font:600 12px var(--cmono);letter-spacing:.06em;text-transform:uppercase;transition:transform 80ms}
/* inside a pop-up body, .pop .body button {font-family:inherit;color:inherit} outranked these (the Day remote's labels and arrows
   came out dark on the dark keys, in Jost): the mockup forces them, so they carry .body too (0.11.0-calm.3) */
.pop .body .c-rkey,.c-cm .c-rkey{color:#ece8df;font-family:var(--cmono)}
.pop .body .c-rk3.c-inp .c-rkey{font-family:var(--body)}
[data-n] .c-rkey{background:#55534e}
.c-rkey:active{transform:translateY(2px)}
.c-rkey .c-ic{width:17px;height:17px}
.c-rkey.c-round{width:46px;height:46px;border-radius:50%;padding:0;min-height:0}
.c-rkey.c-round .c-ic{stroke:#8f8b82;transition:stroke 300ms}
.c-rkey.c-round[data-on=true] .c-ic{stroke:var(--cok)}
.c-rkey[aria-pressed=true]{transform:translateY(2px);box-shadow:inset 0 1px 3px #000}
.c-rk4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
.c-rk3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.c-rk3.c-inp .c-rkey{justify-items:start;padding:8px 9px 7px;text-transform:none;letter-spacing:0;font:500 13px var(--body)}
.c-dpad{position:relative;width:184px;height:184px;margin:0 auto;border-radius:50%;background:#33322f;box-shadow:inset 0 1px 0 #ffffff1f,0 3px 0 #000000a0}
[data-n] .c-dpad{background:#55534e}
.c-dz{appearance:none;border:0;cursor:pointer;position:absolute;width:56px;height:56px;background:transparent;display:grid;place-items:center;color:#ece8df;border-radius:50%;padding:0}
.pop .body .c-dz,.c-cm .c-dz{color:#ece8df}
.c-dz .c-ic{width:16px;height:16px}
.c-dz.c-u{top:0;left:64px}.c-dz.c-d{bottom:0;left:64px}.c-dz.c-l{left:0;top:64px}.c-dz.c-r{right:0;top:64px}
.c-dz:active{background:#00000040}
.c-okk{appearance:none;border:0;cursor:pointer;position:absolute;left:52px;top:52px;width:80px;height:80px;border-radius:50%;background:var(--cor);color:#1d1c1a;font:600 16px var(--body);letter-spacing:.12em;
  box-shadow:0 0 0 6px #00000040,0 3px 0 color-mix(in srgb,var(--cor) 62%,#000)}
.pop .body .c-okk{color:#1d1c1a}
.c-seam{height:0;border-top:1px solid #0000002e;border-bottom:1px solid #ffffff80;margin:2px -18px}
[data-n] .c-seam{border-top-color:#00000080;border-bottom-color:#ffffff1f}
/* ---------- pop-ups (openSheet): the house ground, a hairline, 22px corners; eyebrow + title + keys + Close × ---------- */
.pop .veil{background:#0a0d14;opacity:.6}
.pop .sheet{max-width:440px}
.pop .sheet > .face{--p-t:16px;--p-r:16px;--p-b:26px;--p-l:16px;background:var(--cgd);border:1px solid var(--cln);border-radius:22px;box-shadow:none;gap:16px;color:var(--cink)}
.pop .head{align-items:flex-start;gap:12px}
.pop .t{gap:2px}
.pop .t .kick{font:500 12px var(--cmono);letter-spacing:.16em;text-transform:uppercase;color:var(--cdim)}
.pop .t h2{font:500 24px/1.15 var(--body);text-transform:none;letter-spacing:0;color:var(--cink);margin-top:2px}
.pop .acts{gap:8px;align-items:center}
.pop .acts > .key{height:auto}
.pop .acts .c-k{min-height:44px}
.pop .close > .face{--p-t:8px;--p-b:8px;--p-l:14px;--p-r:14px;min-height:44px;display:flex;align-items:center;background:var(--ckey);border:1px solid var(--cln);border-radius:12px;
  font:500 15px/1.15 var(--body);letter-spacing:0;text-transform:none;color:var(--cink)}
.pop .close::after{content:none}
.pop .body{gap:16px;padding:2px;--jam-slab:var(--slab);--jam-slab2:var(--slab2)}
.pop .rule{display:none}
@media (max-width:600px){.pop .sheet{max-width:none}.pop .sheet > .face{border-radius:22px 22px 0 0;border-width:1px 0 0;max-height:90vh}}
/* the phone remote (1.1.0, Isaac: "Can the popup for the TV remote be taller? The bottom of the remote is getting cut off"):
   a taller bottom sheet, up to 24px under the top edge (and the notch), so the whole 647px remote shows on a phone; where
   even that is short (375 x 667) the body scrolls (never clipped, never squished) */
@media (max-width:600px){.pop.c-cmp.c-rem:not(.c-kio) .sheet > .face{max-height:calc(100vh - 24px - env(safe-area-inset-top,0px));max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px))}}
@keyframes calm-rise{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
@keyframes calm-fade{from{opacity:0}to{opacity:1}}
@keyframes calm-fade-out{from{opacity:1}to{opacity:0}}
@keyframes calm-press{from{transform:translateY(1px)}to{transform:translateY(1px)}}
@keyframes calm-settle{from{transform:scale(.98)}to{transform:none}}
@keyframes calm-nudge{0%,100%{transform:none}50%{transform:translateX(3px)}}
/* pop-up motion (1.1.0, Isaac: "I'm missing the animations of the popups"; the 0.11 rise was 24px on the settle curve and
   read as a cut, and closing had none). Open: a centred pop-up (desktop, kiosk) fades in rising 14px from 96.5 %, a phone's
   bottom sheet rises 72px and fades in, a kiosk sheet (full screen) fades in rising 10px; the veil fades to its .6.
   Close (core .closing, the layer stays sheetLeaveMs()): the same moves reversed, shorter, on the leave curve. The calm tier
   (.jam-calm, JamCards.motion = "calm") fades only; reduced motion: none (core). Placement never depends on it: the open
   fill is backwards (the end state is the element's own), the leave holds its end only while the layer is removed. */
@keyframes cm-in-c{from{opacity:0;transform:translateY(14px) scale(.965)}55%{opacity:1}to{opacity:1;transform:none}}
@keyframes cm-out-c{from{opacity:1;transform:none}to{opacity:0;transform:translateY(10px) scale(.975)}}
@keyframes cm-in-b{from{opacity:0;transform:translateY(72px)}40%{opacity:1}to{opacity:1;transform:none}}
@keyframes cm-out-b{from{opacity:1;transform:none}to{opacity:0;transform:translateY(64px)}}
@keyframes cm-in-f{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes cm-veil-in{from{opacity:0}to{opacity:.6}}
@keyframes cm-veil-out{from{opacity:.6}to{opacity:0}}
.pop.opening .wipe{animation:cm-in-c calc(240ms * var(--jam-motion,1)) cubic-bezier(.2,.8,.2,1) backwards}
.pop.opening .veil{animation:cm-veil-in calc(200ms * var(--jam-motion,1)) ease-out backwards}
.pop.closing .wipe{animation:cm-out-c calc(170ms * var(--jam-motion,1)) cubic-bezier(.4,0,1,1) forwards}
.pop.closing .veil{animation:cm-veil-out calc(180ms * var(--jam-motion,1)) cubic-bezier(.4,0,1,1) forwards}
.pop.full.opening .wipe{animation-name:cm-in-f;animation-duration:calc(220ms * var(--jam-motion,1))}
.pop.full.closing .wipe{animation-name:calm-fade-out}
@media (max-width:600px){
  .pop:not(.full):not(.c-kio):not(.jam-calm).opening .wipe{animation-name:cm-in-b;animation-duration:calc(260ms * var(--jam-motion,1))}
  .pop:not(.full):not(.c-kio):not(.jam-calm).closing .wipe{animation-name:cm-out-b;animation-duration:calc(180ms * var(--jam-motion,1))}
}
.pop.jam-calm.opening .wipe{animation:calm-fade calc(160ms * var(--jam-motion,1)) ease-out backwards}
.pop.jam-calm.closing .wipe{animation:calm-fade-out calc(130ms * var(--jam-motion,1)) ease-in forwards}
.pop.jam-calm.opening .veil{animation-duration:calc(160ms * var(--jam-motion,1))}.pop.jam-calm.closing .veil{animation-duration:calc(130ms * var(--jam-motion,1))}
@media (prefers-reduced-motion:reduce){.pop.opening .veil{animation:none!important}}
/* kiosk pop-ups: centred, wider, two columns for the light */
.pop.c-cmp.c-kio .sheet{max-width:760px}
.pop.c-cmp.c-kio .sheet > .face{--p-t:22px;--p-r:24px;--p-b:24px;--p-l:24px;border-radius:22px;border-width:1px;max-height:calc(100vh - 40px)}
.pop.c-cmp.c-kio.c-conf .sheet{max-width:620px}
.pop.c-cmp.c-kio .stage{align-items:center}
.pop.c-kio .c-lab{font-size:15px}.pop.c-kio .c-k{font-size:18px;min-height:52px}.pop.c-kio .c-note{font-size:16px}
.pop.c-kio .c-hf .c-cp b{font-size:16px}.pop.c-kio .c-wh .c-k{font-size:17px;height:52px;min-height:52px}.pop.c-kio .c-wh .c-k small{font-size:15px}.pop.c-kio .c-wh .c-k .c-wsw{width:14px;height:14px}
.pop.c-kio .c-tl .c-tv{font-size:17px}.pop.c-kio .c-tchip{width:48px;height:24px}
.pop.c-kio .c-mem{font-size:17px}.pop.c-kio .c-mpk{font-size:17px}.pop.c-kio .c-mch{min-height:56px}.pop.c-kio .c-rk.c-chp{width:50px;height:50px;--pd-sym:14px}.pop.c-kio .c-rk.c-mini{width:64px;height:60px}
.c-kp2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px;align-items:start}
.c-kp2 > div{display:grid;gap:16px;align-content:start}
/* WLED kiosk pop-up (2026-12-01): two columns that fill the face (961x601 without scrolling): Presets, Brightness, Gradient
   left; Animation (its effect grid takes the height left and scrolls inside) and Single colour right; 44px
   keys with 16px words so it fits the Echo */
@media (min-width:601px){
  .pop.c-cmp.c-kio.c-wled .sheet{max-width:820px}
  .pop.c-cmp.c-kio.c-wled .sheet > .face{--p-t:18px;--p-b:18px;height:calc(100vh - 24px);max-height:calc(100vh - 24px);gap:10px}
  .pop.c-kio.c-wled .body{display:flex;flex-direction:column;overflow:hidden}
  .c-kp2.c-wkp{flex:1 1 auto;min-height:0;align-items:stretch;gap:22px}
  .c-kp2.c-wkp > div{display:flex;flex-direction:column;gap:12px;min-height:0}
  .c-wkp .c-wan,.c-wkp .c-wlg{min-height:0}
  .c-wkp .c-wan{flex:1 1 auto;display:flex;flex-direction:column}
  .c-wkp .c-wfx{flex:1 1 0;min-height:94px;max-height:none}
  .c-wkp .c-wpl{flex:1 1 0;min-height:94px;max-height:none}
  .c-wkp .c-wlg:has(.c-wpl){flex:1 1 auto;display:flex;flex-direction:column}
  .c-wkp .c-wfv{flex-wrap:nowrap;overflow-x:auto;overscroll-behavior:contain}
  .c-wkp .c-wfv .c-k{flex:none}
  .c-wkp .c-wpr{display:flex;gap:6px;overflow-x:auto;overscroll-behavior:contain;padding-bottom:2px}
  .c-wkp .c-wpr > *{display:flex;flex:none;gap:6px;flex-wrap:nowrap}
  .c-wkp .c-wpr .c-k{flex:none;max-width:none}
  .c-wkp .c-wpr .c-wh .c-k{width:auto}
  .c-wkp .c-wst .c-wsc{width:16px;height:16px}
}
.pop.c-kio .c-wkp .c-k{font-size:16px;min-height:44px}
.pop.c-kio .c-wkp .c-wh .c-k{height:44px;min-height:44px;font-size:16px}
.pop.c-kio .c-wkp .c-hf.c-big{height:52px}
.pop.c-kio .c-wq{font-size:16px}.pop.c-kio .c-wnote{font-size:15px}
.pop.c-kio .c-wrun{line-height:20px}.pop.c-kio .c-wcus{font-size:15px}
/* a kiosk light pop-up at phone width (a kiosk dashboard opened on a phone): one column, the body scrolls (two 160px columns
   squeezed the whites, the members and the colour sliders' tracks to slivers) */
@media (max-width:600px){.c-kp2{grid-template-columns:minmax(0,1fr);gap:16px}}
/* the light pop-up on a phone (2026-12-02, .c-lpop, never a kiosk): fits every phone (360x720 up) without scrolling its body.
   A 36px track for Brightness (.c-thin: a 52px cap with the number at 15px), Temperature and the colour sliders; the
   fader's ::before (5px over and under the padding box) keeps the hit area 44px tall. 12px between blocks; the whites and your colours share one wrapping row
   (44px colour squares, Save beside them); Hue / Saturation put the name and the value beside the track; the member chips and
   the "In this group" rows 44px. WLED: Brightness, the Colour | Animation switch, then the tab; the face keeps one
   height and the effect grid / palette list take what is left (each scrolls inside itself). */
.c-hf.c-thin{height:36px;border-radius:10px}
.c-hf.c-thin .c-fl{border-radius:7px}
.c-hf.c-thin .c-cp{width:52px;left:calc((100% - 52px) * var(--vn));border-radius:9px}
.c-hf.c-thin .c-cp b{font-size:15px}
.c-hf.c-thin::before,.pop.c-lpop:not(.c-kio) .c-hf.c-tone::before{inset:-5px 0}
.pop.c-lpop:not(.c-kio) .body{gap:12px;padding:2px 2px 4px}
.pop.c-lpop:not(.c-kio) .c-wlg,.pop.c-lpop:not(.c-kio) .c-wan{gap:8px}
.pop.c-lpop:not(.c-kio) .c-prs{gap:8px}
.c-prow{display:flex;flex-wrap:wrap;gap:6px}
.c-prow > .c-wh{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 auto;min-width:0;max-width:100%}
.c-prow > .c-wh .c-k{flex:1 1 128px}
.c-prow > .c-yc{flex:0 1 auto;gap:6px}
.c-prow > .c-yc .c-k{flex:none;width:44px;height:44px;min-height:44px;max-width:none;padding:0}
.c-prow > .c-yc .c-swin{width:30px;height:30px;border-radius:7px}
.c-prow > .c-yc .c-k[data-key=save]{width:auto;padding:0 12px}
.pop.c-lpop:not(.c-kio) .c-chips3{display:flex;flex-wrap:wrap;gap:6px}
.pop.c-lpop:not(.c-kio) .c-chips3 .c-k{flex:1 1 auto;height:44px}
.pop.c-lpop:not(.c-kio) .c-tones{gap:4px}
.pop.c-lpop:not(.c-kio) .c-tl{align-items:center}.pop.c-lpop:not(.c-kio) .c-tl .c-lab{line-height:16px}
.pop.c-lpop:not(.c-kio) .c-hf.c-tone{height:36px}
.pop.c-lpop:not(.c-kio) .c-tchip{height:16px}
.pop.c-lpop:not(.c-kio) .c-tones.c-hsr{grid-template-columns:minmax(0,96px) minmax(0,1fr);gap:8px 12px;align-items:center}
.pop.c-lpop:not(.c-kio) .c-hsr .c-tl{flex-direction:column;align-items:flex-start;gap:4px;margin:0}
.pop.c-lpop:not(.c-kio) .c-mch{min-height:46px}
.pop.c-lpop:not(.c-kio) .c-mpk{min-height:44px}
.pop.c-lpop:not(.c-kio) .c-rk.c-mini{height:44px}
.c-wtabs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.c-wtabs .c-k{height:44px;min-height:44px;border-radius:12px 0 0 12px}
.c-wtabs .c-k + .c-k{border-radius:0 12px 12px 0;margin-left:-1px}
.c-wtabs .c-k[aria-pressed=true]{z-index:1}
.pop.c-lpop.c-wled:not(.c-kio) .sheet > .face{height:min(820px,calc(100vh - 40px))}
.pop.c-lpop.c-wled:not(.c-kio) .body{display:flex;flex-direction:column}
.pop.c-lpop.c-wled:not(.c-kio) .body > *{flex:none}
.pop.c-lpop.c-wled:not(.c-kio) .body > .c-wan,.pop.c-lpop.c-wled:not(.c-kio) .body > .c-wlg:has(> .c-wpl){flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
.pop.c-lpop.c-wled:not(.c-kio) .c-wan > *,.pop.c-lpop.c-wled:not(.c-kio) .c-wlg > *{flex:none}
.pop.c-lpop.c-wled:not(.c-kio) .c-wan > .c-wfx,.pop.c-lpop.c-wled:not(.c-kio) .c-wlg > .c-wpl{flex:1 1 0;min-height:50px;max-height:none}
@media (max-width:600px){
  .pop.c-lpop:not(.c-kio) .sheet > .face{--p-t:12px;--p-b:14px;gap:10px;max-height:calc(100vh - 12px);max-height:calc(100dvh - 12px - env(safe-area-inset-top,0px))}
  .pop.c-lpop.c-wled:not(.c-kio) .sheet > .face{height:calc(100vh - 12px);height:calc(100dvh - 12px - env(safe-area-inset-top,0px))}
  /* a stop's picker stands in for Blend while it is open (as on the kiosk), so the Colour tab still fits */
  .pop.c-lpop:not(.c-kio) .c-wlg:has(> .c-wpk) > .c-wbh,.pop.c-lpop:not(.c-kio) .c-wlg:has(> .c-wpk) > .c-wbl{display:none}
}
/* 1.9.1, the user's rule: every light pop-up and the plug pop-up show whole, without scrolling, on every phone (320x568
   up), a tablet and a laptop. A stop's picker stands in for Blend at every width (1.9.2; 1.9.1 hid the Presets instead,
   so closing the picker dropped the WLED preset keys right where its hue strip had been and a tap meant for the hue
   picked a preset): nothing above the stops moves when it opens or closes; a WLED light without a preset select still
   lets its Presets (only the colour row, which the picker repeats) step aside; a pop-up may use the laptop's height; below 720px high everything tightens: gaps, the strip
   preview, the picker, "Save this" = its + key (the name stays its aria-label), WLED's Presets keep the WLED presets (the
   colour row is in each stop's picker and Single colour), the effect grid is one row that scrolls sideways with an edge
   fade; the plug's numbers, live line and chart get shorter. Text stays >= 12px, targets >= 44px. */
.pop.c-lpop:not(.c-kio) .body:has(.c-wpk) > .c-prs:not(:has(> .c-chips3)),.pop.c-lpop:not(.c-kio) .c-wlg:has(> .c-wpk) > .c-wbh,.pop.c-lpop:not(.c-kio) .c-wlg:has(> .c-wpk) > .c-wbl{display:none}
@media (min-width:601px){.pop.c-lpop:not(.c-kio) .sheet > .face,.pop.c-plg:not(.c-kio) .sheet > .face{max-height:calc(100vh - 40px)}}
@media (min-width:601px) and (max-height:900px){.pop.c-plg:not(.c-kio) .c-plch{height:120px}}
@media (max-width:600px){
  .pop.c-plg:not(.c-kio) .sheet > .face{--p-t:12px;--p-b:14px;gap:10px;max-height:calc(100vh - 12px);max-height:calc(100dvh - 12px - env(safe-area-inset-top,0px))}
  .pop.c-plg:not(.c-kio) .body{gap:10px}
  .pop.c-plg:not(.c-kio) .c-plch{height:96px}
  /* Power now: the label and the number on the left, the live line beside them */
  .pop.c-plg:not(.c-kio) .c-plh{grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-items:end;padding:12px 14px 10px}
  .pop.c-plg:not(.c-kio) .c-plh > .c-lab{grid-column:1;grid-row:1}
  .pop.c-plg:not(.c-kio) .c-plh > .c-plv{grid-column:1;grid-row:2;font-size:48px}
  .pop.c-plg:not(.c-kio) .c-plh > .c-pll{grid-column:2;grid-row:1 / span 2;margin:0;align-self:end}
  .pop.c-plg:not(.c-kio) .c-plh > .c-pln{grid-column:1 / -1}
  .pop.c-plg:not(.c-kio) .c-plh .c-pll .c-lab{white-space:normal}
  .pop.c-plg:not(.c-kio) .c-plsk{height:32px}
  .pop.c-plg:not(.c-kio) .c-plt{padding:8px 10px}
}
@media (max-width:340px){.pop.c-plg:not(.c-kio) .c-plmm{font-size:13px;gap:2px 10px}}
@media (max-height:719px){
  .pop.c-lpop:not(.c-kio) .sheet > .face,.pop.c-plg:not(.c-kio) .sheet > .face{--p-t:10px;--p-b:10px;gap:8px}
  .pop.c-lpop:not(.c-kio) .body{gap:6px}
  .pop.c-plg:not(.c-kio) .body{gap:8px}
  /* Brightness: its label beside the track; Colour: Hue and Saturation say it (the heading row goes) */
  .pop.c-lpop:not(.c-kio) .c-blk:has(> .c-lab:first-child + .c-hf:last-child){grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:12px}
  .pop.c-lpop:not(.c-kio) .c-blk:not(.c-wone):has(> .c-tones.c-hsr) > .c-bh{display:none}
  .pop.c-lpop:not(.c-kio) .c-blk{gap:4px}
  .pop.c-lpop:not(.c-kio) .c-prs{gap:6px}
  .pop.c-lpop:not(.c-kio) .c-msl{gap:6px}
  .pop.c-lpop:not(.c-kio) .c-tones.c-hsr{gap:4px 12px}
  .pop.c-lpop:not(.c-kio) .c-prow > .c-yc .c-k[data-key=save]{width:44px;padding:0}
  .pop.c-lpop:not(.c-kio) .c-prow > .c-yc .c-k[data-key=save] .kl{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .pop.c-lpop.c-wled:not(.c-kio) .c-prs > .c-prow{display:none}
  .pop.c-lpop.c-wled:not(.c-kio) .c-wls{padding:5px 10px}
  .pop.c-lpop.c-wled:not(.c-kio) .c-wpk{padding:6px 10px 6px;gap:4px}
  .pop.c-lpop.c-wled:not(.c-kio) .c-wpk .c-wsws{margin-top:2px}
  .pop.c-lpop.c-wled:not(.c-kio) .c-wan > .c-wfx{flex:none;grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:128px;grid-template-rows:44px;
    overflow-x:auto;overflow-y:hidden;min-height:0;max-height:none;scroll-padding-inline:2px;
    -webkit-mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent)}
  .pop.c-plg:not(.c-kio) .c-plh{padding:10px 14px 8px;gap:2px 14px}
  .pop.c-plg:not(.c-kio) .c-plh > .c-plv{font-size:40px}
  .pop.c-plg:not(.c-kio) .c-plsk{height:24px}
  .pop.c-plg:not(.c-kio) .c-plhist{padding:10px 14px;gap:6px}
  .pop.c-plg:not(.c-kio) .c-plch{height:72px}
  .pop.c-plg:not(.c-kio) .c-plmm{padding-top:6px;gap:2px 12px}
  .pop.c-plg:not(.c-kio) .c-plst{gap:6px}
  .pop.c-plg:not(.c-kio) .c-plt{padding:6px 10px;gap:2px}
}
.pop.c-cmp.c-kio.c-rem .sheet{max-width:600px}
.pop.c-kio .t .kick{font-size:15px}.pop.c-kio .t h2{font-size:30px;line-height:1.1}
.pop.c-kio .close > .face{min-height:52px;font-size:18px;--p-l:18px;--p-r:18px}.pop.c-kio .acts .c-k{min-height:52px;font-size:18px}
.pop.c-kio.c-rem .sheet > .face{display:grid;grid-template-columns:minmax(0,1fr) 264px;grid-template-rows:minmax(0,1fr);column-gap:24px;align-items:start}
.pop.c-kio.c-rem .head{grid-column:1;grid-row:1;flex-direction:column;align-items:stretch;gap:14px}
.pop.c-kio.c-rem .acts{flex-direction:column;align-items:stretch;gap:12px}
.pop.c-kio.c-rem .acts > *{width:100%}
.pop.c-kio.c-rem .close > .face{justify-content:center}
.pop.c-kio.c-rem .body{grid-column:2;grid-row:1;overflow:visible;padding:0}
.pop.c-kio.c-rem .c-remote{margin:6px 0 0}
.pop.c-cmp.c-rem .body{justify-items:center}
/* compact remote (remoteFit): the same object with 44px keys, a 156px d-pad and tighter rows, for pop-ups too short for it */
.pop.c-rcmp .c-remote{padding:24px 16px 14px;gap:6px;border-radius:40px 40px 56px 56px}
.pop.c-rcmp .c-rkey{min-height:44px;padding:3px 4px}
.pop.c-rcmp .c-rkey.c-round{width:44px;height:44px;min-height:0;padding:0}
.pop.c-rcmp .c-rk3.c-inp .c-rkey{padding:5px 8px 4px;line-height:1.05}
.pop.c-rcmp .c-dpad{width:156px;height:156px}
.pop.c-rcmp .c-dz{width:48px;height:48px}
.pop.c-rcmp .c-dz.c-u,.pop.c-rcmp .c-dz.c-d{left:54px}.pop.c-rcmp .c-dz.c-l,.pop.c-rcmp .c-dz.c-r{top:54px}
.pop.c-rcmp .c-okk{width:64px;height:64px;left:46px;top:46px}
.pop.c-rcmp .c-seam{margin:1px -16px}
.pop.c-kio.c-rcmp .sheet > .face{--p-t:16px;--p-b:16px}
/* a kiosk remote in a narrow window (<= 600px): the head above the full-size remote, the body scrolls, as the phone pop-up */
@media (max-width:600px){
  .pop.c-kio.c-rem .sheet > .face{display:flex;flex-direction:column;align-items:stretch}
  .pop.c-kio.c-rem .head{flex-direction:column;align-items:stretch;gap:12px}
  .pop.c-kio.c-rem .acts{flex-direction:row;align-items:center;gap:8px}
  .pop.c-kio.c-rem .acts > *{width:auto}
  .pop.c-kio.c-rem .head > .c-note{display:none}
  .pop.c-kio.c-rem .body{overflow:auto}
  .pop.c-kio.c-rem .c-remote{margin:6px auto 4px}
}
/* ---------- kiosk home: the walnut rule, room + door, a big clock, three keys ---------- */
.c-khome{position:relative;height:var(--kh,600px);min-height:420px;background:var(--cgd);color:var(--cink);overflow:hidden;font-size:18px;container-type:size}
.c-khome::before{content:"";position:absolute;left:var(--kpl,44px);right:var(--kpr,44px);top:0;height:3px;background:var(--cwal);z-index:1}
.c-kh{position:absolute;inset:0;padding:var(--kpt,40px) var(--kpr,44px) var(--kpb,40px) var(--kpl,44px);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:20px}
.c-echo .c-kh{gap:12px}
.c-ktop{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}
.c-kplace{font:500 18px var(--cmono);letter-spacing:.16em;text-transform:uppercase;color:var(--cdim);padding-top:10px}
.c-kdoor{appearance:none;border:0;background:none;cursor:pointer;display:flex;gap:14px;align-items:center;text-align:right;padding:4px 0;min-height:56px;color:var(--cink)}
.c-kdoor .c-kdt{display:grid;justify-items:end}
.c-kdoor .c-nm{font:500 22px var(--body)}
.c-kdoor .c-wd{font:500 18px var(--cmono);letter-spacing:.1em;text-transform:uppercase;color:var(--cdim)}
.c-kdoor .c-wd.c-warn{color:var(--cwink)}.c-kdoor .c-wd.c-alert{color:var(--calink)}
.c-kdoor .c-ind.c-led{width:18px;height:18px}.c-kdoor .c-ind.c-led::after{inset:2.5px}
.c-klock{display:flex;gap:16px;align-items:center}
.c-klock .c-k{min-height:60px;padding:8px 26px;font-size:22px;border-radius:14px}
.c-klock .c-k .c-ic{width:22px;height:22px}
.c-clk{align-self:end;display:grid;gap:10px}
.c-clk .c-clt{font:300 200px/.8 var(--body);letter-spacing:-.03em;display:flex;align-items:flex-start;gap:10px}
.c-clk .c-clt small{font:400 28px var(--cmono);letter-spacing:.1em;color:var(--cdim);margin-top:8px}
.c-clk .c-d{font:400 30px/1.2 var(--body);margin-top:16px}
.c-clk .c-f{font:400 22px var(--body);color:var(--cdim)}
.c-echo .c-clk .c-clt{font-size:150px}.c-echo .c-clk .c-d{font-size:26px;margin-top:10px}.c-echo .c-clk{gap:6px}
.c-dock{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:16px;height:150px}
.c-echo .c-dock{height:122px;gap:14px}
.c-kt{position:relative;background:var(--cpl);border:1px solid var(--cln);border-radius:18px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:0 18px 0 0;min-width:0}
.c-kt .c-open{appearance:none;border:0;background:none;cursor:pointer;height:100%;display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center;padding:0 0 0 22px;text-align:left;min-width:0;color:var(--cink)}
.c-kt .c-open .c-lg,.c-kt .c-open .c-og{width:42px;height:42px}
.c-kt .c-open > span{min-width:0}
.c-kt .c-nm{font:500 26px/1.1 var(--body);display:block}
.c-kt .c-wd{font:400 18px/1.25 var(--body);color:var(--cdim);display:block;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.c-kt .c-k{min-height:60px;padding:8px 18px;font-size:20px;border-radius:14px}
.c-kt .c-k .c-ic{width:20px;height:20px}
.c-echo .c-kt .c-nm{font-size:24px}
/* the kiosk home in a narrow window (a kiosk dashboard opened on a phone, 1.0.0): the clock scales with the width, the keys
   stack, so nothing runs off the side (.c-khome is the size container) */
@container (max-width:640px){
  .c-clk .c-clt,.c-echo .c-clk .c-clt{font-size:min(150px,32cqw)}
  .c-clk .c-clt small{font-size:18px;margin-top:4px}
  .c-clk .c-d,.c-echo .c-clk .c-d{font-size:22px;margin-top:10px}
  .c-clk .c-f{font-size:17px}
  .c-dock,.c-echo .c-dock{grid-template-columns:minmax(0,1fr);height:auto;gap:10px}
  .c-kt{min-height:76px}
  .c-kt .c-nm,.c-echo .c-kt .c-nm{font-size:22px}
  .c-kt .c-open .c-lg,.c-kt .c-open .c-og{width:34px;height:34px}
  .c-kplace{font-size:15px}
  .c-kdoor{gap:10px}.c-kdoor .c-nm{font-size:18px}.c-kdoor .c-wd{font-size:15px}
}
/* kiosk sheets (jamCardSheet full screen): the ground, the head (eyebrow, 30px title, Close ×), nothing scrolls */
.pop.full .sheet > .face{--p-t:24px;--p-r:28px;--p-b:26px;--p-l:28px;background:var(--cgd);border:0;border-radius:0;gap:16px}
.pop.full .head{align-items:flex-start}
.pop.full .t .kick{font-size:15px;letter-spacing:.16em}
.pop.full .t h2{font:500 30px/1.1 var(--body);color:var(--cink)}
.pop.full .acts > .key{min-height:52px}
.pop.full .close > .face{min-height:52px;font-size:18px;--p-l:18px;--p-r:18px}
.pop.full .body{gap:14px;overflow:auto}
@media (max-height:640px){.pop.full .sheet > .face{--p-t:18px;--p-r:22px;--p-b:20px;--p-l:22px;gap:12px}.pop.full .body{gap:12px}}
/* kiosk-size cards (size: kiosk, inside the kiosk sheets) */
.c-kio .c-lab{font-size:15px}.c-kio .c-k{font-size:18px;min-height:52px}.c-kio .c-note{font-size:16px}
.c-kio .c-pn .c-nm{font-size:22px}.c-kio .c-pn .c-wd{font-size:15px}
.c-kio .c-pn .c-lg,.c-kio .c-pn .c-og{width:40px;height:40px}
/* the kiosk rocker and fader keep a capped height (1.1.1, Isaac on the Echo / iPad Lights sheets: "looks a little silly with
   the giant paddles", "The living room one looks silly too"): --kpb = 34 % of the screen, 160-200px (200px on the Echo and the
   iPad, 150px at phone width), the card sizes to its content (it no longer stretches them to the sheet's height); a switched device's card gets a
   wall plate of the same height with its switch in the middle, so a row of cards lines up without an empty slab */
.c-kio{--kpb:clamp(160px,34vh,200px)}
@media (max-width:600px){.c-kio{--kpb:150px}} /* a kiosk sheet in a phone window: one column of compact cards, as before */
.c-lc.c-kio{grid-template-rows:auto auto;align-content:space-between} /* a card stretched by a taller neighbour (a name on two lines) keeps its rocker at the row's foot, in line */
.c-lc.c-kio .c-pb{grid-template-columns:minmax(0,190px) 72px;min-height:0;height:var(--kpb)}
.c-lc.c-kio.c-sc{grid-template-rows:auto auto}
.c-kio .c-swp{height:var(--kpb);display:grid;place-content:center;justify-items:center;gap:14px;border-radius:12px;background:var(--ckey);border:1px solid var(--cln)}
.c-kio[data-st=off] .c-swp{background:transparent}
.c-kio[data-st=offline] .c-swp{background:transparent;border-style:dashed}
.c-lc.c-kio .c-pb.c-solo{grid-template-columns:1fr}
.c-lc.c-kio .c-rk,.c-lc.c-kio .c-vf{min-height:0}
.c-lc.c-kio .c-rk{--pd-sym:34px;--pd-sw:3.2;--pd-ew:4px;--pd-band:8px}
.c-kio .c-vf .c-cp{height:30px;bottom:calc((100% - 30px) * var(--vn))}.c-kio .c-vf .c-cp b{font-size:16px}
.c-kio .c-ofx .c-note{font-size:16px}
.c-hum.c-kio .c-hband{font-size:18px;min-height:56px}.c-hum.c-kio .c-hband.c-hflt{font-size:15px;min-height:44px}.c-hum.c-kio .c-htc{grid-template-columns:68px minmax(0,1fr) 68px}.c-hum.c-kio .c-htc .c-k{min-height:64px}.c-hum.c-kio .c-htv .c-hv{font-size:17px}
.c-appl.c-kio .c-k,.c-kio .c-akeys .c-k{font-size:17px}.c-appl.c-kio .c-asub{font-size:16px}.c-appl.c-kio .c-aname{font-size:21px}.c-appl.c-kio .c-u{font-size:15px}
.c-scn.c-kio .c-k{min-height:52px;padding:8px 22px}
.c-kio .c-mtitle{font-size:30px}.c-kio .c-msub{font-size:16px}
.c-kio .c-srt{min-height:88px}.c-kio .c-srt .c-nm{font-size:18px}.c-kio .c-srt .c-on{font-size:15px}
@media (max-height:640px){.c-kio .c-srt{min-height:76px}} /* seven sources still fit the Echo Show's TV sheet (0.11.0-calm.4) */
.c-kio .c-src{grid-template-columns:repeat(2,minmax(0,1fr))}
.c-kio .c-lr .c-nm{font-size:20px}.c-kio .c-lr .c-wd{font-size:15px}.c-kio .c-lr{min-height:72px}
.c-kio .c-gr{width:96px;height:96px;padding:16px;gap:8px}.c-kio .c-gr i{width:10px;height:10px}
.c-kio .c-hf .c-cp b{font-size:16px}
.c-ktv,.c-kspk{height:100%}
.c-kmed{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;min-height:0;height:100%}
/* a kiosk player card at phone width (a kiosk sheet in a phone window): natural height, one column (0.11.0-calm.4) */
@media (max-width:600px){.c-ktv,.c-kspk,.c-kmed{height:auto}.c-kmed{grid-template-columns:minmax(0,1fr)}:host(jam-tv),:host(jam-speaker){height:auto;min-height:0}}
:host([data-cm-row]){height:auto;min-height:auto}
.c-kcol{padding:18px;display:grid;gap:14px;align-content:start;min-height:0}
/* ---------- kiosk music (2026-11-18): the Music sheet with the other room, the home's music column, the Library ----------
   Nothing under 18px; nothing scrolls (iPad 1024x768, Echo Show 961x601) */
.c-kart{display:block;width:96px;height:96px;border-radius:12px;overflow:hidden;flex:none;border:1px solid var(--cln);background:var(--ckey)}
.c-kart img{display:block;width:100%;height:100%;object-fit:cover}
.c-kart.c-sm{width:72px;height:72px;border-radius:10px}
.c-gr.c-sm{width:72px;height:72px;padding:12px;gap:6px}.c-gr.c-sm i{width:8px;height:8px}
/* the Music sheet with rooms (music6): one grid, three bands (cover | what plays; Library + Speakers | transport; volume
   across), one gap --g between every key, row and column; --kh = band 2's height, --vh = the volume row's, --cv = the cover
   (as large as the screen's height leaves: 100vh - the sheet head - the card's paddings - bands 2 + 3 - two gaps - 4px of
   slack for the sheet body's own offsets; align-content:end puts any slack above band 1, so the alignments hold) */
.c-kmp3{height:100%}
.c-kmp{--g:18px;--kh:76px;--vh:64px;--cv:clamp(160px,calc(100vh - 357px),46vw);height:100%;box-sizing:border-box;padding:24px;display:grid;gap:var(--g);
  grid-template-columns:var(--cv) minmax(0,1fr);grid-template-rows:auto var(--kh) var(--vh);grid-template-areas:"cov inf" "nav tra" "vol vol";align-content:end}
.c-kart.c-kmpcov,.c-gr.c-kmpcov{grid-area:cov;width:var(--cv);height:var(--cv);border-radius:18px;box-sizing:border-box}
.c-gr.c-kmpcov{padding:calc(var(--cv) * .14);gap:calc(var(--cv) * .065)}.c-gr.c-kmpcov i{width:calc(var(--cv) * .07);height:calc(var(--cv) * .07)}
.c-kmpi{grid-area:inf;display:flex;flex-direction:column;gap:12px;min-width:0}
.c-kmpi > .c-lab{font-size:18px;line-height:1;letter-spacing:.12em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-kmpi > .c-mtitle{font:500 54px/1.06 var(--body);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px}
.c-kmpi > .c-msub{font:400 22px/1.2 var(--body);color:var(--cdim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-kmpt{display:grid;gap:10px;margin-top:auto}
.c-kmpt .c-prog{height:6px;border-radius:3px}
.c-kmpb{display:flex;justify-content:space-between;font:500 18px/1 var(--cmono);color:var(--cdim)}
.c-kmpa.c-kmpn{grid-area:nav;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--g);min-width:0}
/* a half-width key: the glyph + the word on line 1, the one-line subtitle under both at the key's full inner width */
.c-kmpn .c-k.c-klib{min-height:0;height:var(--kh);box-sizing:border-box;padding:0 18px;display:grid;grid-template-columns:auto minmax(0,1fr);
  align-content:center;align-items:center;justify-items:start;column-gap:10px;row-gap:4px;border-radius:16px;min-width:0}
.c-kmpn .c-k.c-klib > .c-ic{width:24px;height:24px}
.c-kmpn .c-kmsub{display:contents}
.c-kmpn .c-kmsub .c-nm{font-size:24px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.c-kmpn .c-kmsub .c-wd{grid-column:1 / -1;max-width:100%}
.c-kmpn .c-k.c-klib.c-or .c-wd{color:inherit;opacity:.8}
.c-k3.c-kmpk{grid-area:tra;gap:var(--g);grid-template-columns:minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr)}
.c-kmpk .c-k{min-height:0;height:var(--kh);font-size:22px;border-radius:16px}.c-kmpk .c-k .c-ic{width:24px;height:24px}
.c-kmpv{grid-area:vol;display:flex;gap:var(--g);align-items:stretch;min-width:0}
.c-kmpv > .c-hf{flex:1;min-width:0;height:auto}
.c-kmpv .c-k{width:76px;min-height:0;flex:none;padding:0;border-radius:14px}.c-kmpv .c-k .c-ic{width:22px;height:22px}
.c-kmpv .c-k[aria-pressed=true]{color:var(--cor)}
.c-kmpv .c-hf .c-cp b{font-size:18px}
@media (max-height:640px){ /* the Echo Show (961x601) */
  .c-kmp{--g:12px;--kh:58px;--vh:52px;--cv:clamp(160px,calc(100vh - 289px),46vw);padding:18px}
  .c-kart.c-kmpcov,.c-gr.c-kmpcov{border-radius:14px}
  .c-kmpn .c-k.c-klib{padding:0 10px;column-gap:8px;row-gap:2px}.c-kmpn .c-k.c-klib > .c-ic{width:20px;height:20px}
  .c-kmpn .c-kmsub .c-nm{font-size:20px}
  .c-kmpi{gap:8px}.c-kmpi > .c-mtitle{font-size:34px;-webkit-line-clamp:1}.c-kmpi > .c-msub{font-size:20px}
  .c-kmpt{gap:8px}
  .c-kmpv .c-k{width:60px}
}
@media (max-width:600px){ /* a phone window: one column */
  .c-kmp{--cv:min(100%,320px);height:auto;grid-template-columns:minmax(0,1fr);grid-template-rows:auto;grid-template-areas:"cov" "inf" "nav" "tra" "vol"}
  .c-kmpv{height:var(--vh)}
}
/* the Speakers sheet (music5): one column per zone; zones that play together share a violet band and "Together with …".
   music6: one rhythm in every column: each row has a fixed height (name, state word, the Together slot, cover + title,
   Play / Pause, volume, the hairline + PLAY THIS IN, the switch rows) and the five groups are spread evenly
   (space-between), so every row lines up across the columns; the Together slot reads "On its own" (dim, a hollow dot)
   when a zone is not together; an idle zone's Play is outlined (quiet, still tappable), an OFF zone's volume is dimmed */
.pop.c-kmsk .body{overflow:hidden;display:block}
.c-kmzs{height:100%;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:16px;color:var(--cink);font-family:var(--body)}
.c-cw.c-kmz{display:flex;flex-direction:column;justify-content:space-between;gap:12px;min-height:0;box-sizing:border-box;padding:22px 20px 14px;border-radius:18px}
.c-kmz > *{flex:none}
.c-kmzh{display:grid;gap:6px;min-width:0}
.c-cw.c-kmz[data-together=true]{border-color:var(--violet);box-shadow:inset 0 6px 0 var(--violet)}
.c-kmzn{font:500 30px/33px var(--body);height:33px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-lab.c-kmzw{font-size:15px;line-height:18px;height:18px;letter-spacing:.14em}
.c-kmzt{display:flex;align-items:center;gap:8px;height:24px;font:500 18px/24px var(--body);color:var(--cdim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-kmzt::before{content:"";flex:none;box-sizing:border-box;width:10px;height:10px;border-radius:50%;border:1.5px solid var(--cdim)}
.c-kmz[data-together=true] .c-kmzt{color:var(--cink)}
.c-kmz[data-together=true] .c-kmzt::before{border:0;background:var(--violet)}
.c-kmzm{display:flex;align-items:center;gap:16px;min-width:0;height:88px}
.c-kmzm .c-kart.c-sm,.c-kmzm .c-gr.c-sm{width:88px;height:88px;border-radius:12px}.c-kmzm .c-gr.c-sm{padding:14px;gap:7px}.c-kmzm .c-gr.c-sm i{width:9px;height:9px}
.c-kmzx{display:grid;gap:4px;min-width:0}
.c-kmzx .c-nm{font:500 22px/1.2 var(--body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-kmzx .c-wd{font:400 18px/1.2 var(--body);color:var(--cdim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-kmzx .c-wd:empty{display:none}
.c-k.c-kmzk{min-height:0;height:68px;font-size:21px;border-radius:14px}.c-k.c-kmzk .c-ic{width:20px;height:20px}
.c-kmz[data-st=off] .c-k.c-kmzk{background:transparent;border:1.5px solid var(--cln)}
.c-kmzv{display:flex;align-items:center;gap:8px;height:56px}
.c-kmzv > .c-hf{flex:1;min-width:0;height:56px}.c-kmzv .c-hf .c-cp b{font-size:16px}
.c-kmz[data-st=off] .c-kmzv .c-hf .c-fl{opacity:.35}
.c-kmz[data-st=off] .c-kmzv .c-hf .c-cp{border-color:var(--cdim)}
.c-k.c-kmzs1{width:56px;min-height:56px;padding:0;flex:none;border-radius:12px}.c-k.c-kmzs1 .c-ic{width:20px;height:20px}
.c-kmzl{display:flex;flex-direction:column;border-top:1px solid var(--chair);padding-top:14px}
.c-kmzl > .c-lab{font-size:15px;line-height:18px;height:18px;letter-spacing:.14em;margin-bottom:4px}
.c-kmzr{display:flex;align-items:center;justify-content:space-between;gap:12px;height:64px;min-width:0;box-sizing:border-box}
.c-kmzr + .c-kmzr{border-top:1px solid var(--chair)}
.c-kmzr[data-tap]{cursor:pointer}
.c-kmzr > .c-nm{font:500 21px/1.2 var(--body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
@media (max-height:640px){ /* the Echo Show */
  .c-kmzs{gap:12px}
  .c-cw.c-kmz{gap:9px;padding:16px 16px 8px;border-radius:16px}.c-kmzh{gap:4px}
  .c-kmzn{font-size:24px;line-height:28px;height:28px}
  .c-kmzt{font-size:16px;line-height:20px;height:20px}
  .c-kmzm{gap:12px;height:56px}.c-kmzm .c-kart.c-sm,.c-kmzm .c-gr.c-sm{width:56px;height:56px}.c-kmzm .c-gr.c-sm{padding:9px;gap:4px}.c-kmzm .c-gr.c-sm i{width:6px;height:6px}
  .c-kmzx .c-nm{font-size:19px}.c-kmzx .c-wd{font-size:16px}
  .c-k.c-kmzk{height:52px;font-size:18px}
  .c-k.c-kmzs1{width:48px;min-height:48px}.c-kmzv{gap:6px;height:48px}.c-kmzv > .c-hf{height:48px}
  .c-kmzl{padding-top:8px}
  .c-kmzr{height:52px}.c-kmzr > .c-nm{font-size:19px}
}
.c-k.c-klib{justify-content:flex-start;gap:18px;padding:12px 22px;min-height:88px;text-align:left;border-radius:16px}
.c-k.c-klib > .c-ic{width:32px;height:32px;stroke-width:1.6}
.c-kmsub{display:grid;gap:4px;min-width:0}
.c-kmsub .c-nm{font:500 26px/1.1 var(--body)}
.c-kmsub .c-wd{font:400 18px/1.2 var(--body);color:var(--cdim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-k.c-kall{min-height:64px}
/* the kiosk home: the other room top left, in the door indicator's weight; Library + Pause all as text keys under the clock */
.c-kmtop{display:grid;gap:8px;min-width:0}
.c-kmon{display:flex;align-items:center;gap:6px;min-width:0;max-width:min(560px,62%);color:var(--cink)}
.c-kmtop .c-kmon{max-width:none}
.c-kmont{appearance:none;border:0;background:none;cursor:pointer;display:flex;gap:14px;align-items:center;text-align:left;padding:4px 0;min-height:56px;min-width:0;color:inherit;font:inherit}
.c-kmont .c-kdt{display:grid;min-width:0}
.c-kmont .c-wd{font:500 18px var(--cmono);letter-spacing:.1em;text-transform:uppercase;color:var(--cdim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-kmont .c-nm{font:500 22px var(--body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-kmont .c-kart.c-xs,.c-kmont .c-gr.c-xs{width:48px;height:48px;border-radius:8px;flex:none}
.c-kmont .c-ind.c-led{width:18px;height:18px;flex:none}.c-kmont .c-ind.c-led::after{inset:2.5px}
.c-k.c-kmonk{background:none;border-color:transparent;box-shadow:none;min-height:56px;padding:4px 12px;gap:10px;font:500 20px var(--body);color:var(--cink);flex:none}
.c-k.c-kmonk .c-ic{width:18px;height:18px}
.c-k.c-kmonk:active{background:var(--ckey)}
.c-kmrow{display:flex;gap:4px;margin:2px 0 0 -12px}
.c-echo .c-kmont .c-nm{font-size:20px}.c-echo .c-kmont .c-kart.c-xs,.c-echo .c-kmont .c-gr.c-xs{width:44px;height:44px}
.c-echo .c-kmrow .c-k.c-kmonk{min-height:48px}
/* the Library sheet */
.pop.c-kml .body{overflow:hidden;display:block}
.pop.c-kml .acts > .c-k{min-height:52px;font-size:18px;max-width:380px;border-radius:14px;padding:8px 18px}
.pop.c-kml .acts > .c-k .kl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.c-kmroot{position:relative;height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);gap:14px;color:var(--cink);font-family:var(--body)}
.c-kmtabs{display:flex;gap:8px;min-width:0}
.c-kmtab{appearance:none;border:1px solid var(--cln);background:var(--ckey);color:var(--cink);border-radius:999px;min-height:56px;padding:0 22px;font:500 20px var(--body);cursor:pointer;white-space:nowrap}
.pop .body .c-kmtab[aria-selected=true]{background:var(--cink);color:var(--cgd);border-color:var(--cink)}
.c-k.c-kmgo.c-or:disabled{background:var(--ckey);border-color:var(--cln);color:var(--cdim)}
.c-kmmain{display:flex;flex-direction:column;gap:12px;min-height:0}
.c-kmq{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center}
.c-kmq .c-kmbar{min-height:0}
.c-kmfield{appearance:none;cursor:text;text-align:left;min-height:64px;border-radius:14px;border:2px solid var(--cink);background:var(--cpl);color:var(--cink);font:500 28px var(--body);padding:0 20px;display:flex;align-items:center;white-space:pre;overflow:hidden;min-width:0}
.c-kmph{color:var(--cdim);font-size:22px}
.c-kmcaret{display:inline-block;width:3px;height:32px;background:var(--cor);margin-left:2px;flex:none}
.c-kmgrid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));grid-auto-rows:96px;gap:10px;align-content:start;overflow:hidden}
.c-kmt{display:grid;grid-template-columns:minmax(0,1fr) 60px;background:var(--cpl);border:1px solid var(--cln);border-radius:14px;overflow:hidden;min-width:0}
.c-kmt.c-kmhit{animation:c-kmhit calc(700ms * var(--jam-motion,1)) ease-out}
@keyframes c-kmhit{from{box-shadow:inset 0 0 0 3px var(--cor)}to{box-shadow:inset 0 0 0 3px transparent}}
.c-kmtp{appearance:none;border:0;background:none;display:grid;grid-template-columns:72px minmax(0,1fr);gap:14px;align-items:center;padding:0 0 0 11px;text-align:left;cursor:pointer;color:var(--cink);min-width:0;-webkit-touch-callout:none;user-select:none}
.c-kmtx{min-width:0;display:grid;gap:3px}
.c-kmtx .c-nm{font:500 21px/1.15 var(--body);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.c-kmtx .c-wd{font:400 18px/1.2 var(--body);color:var(--cdim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-k.c-kmmore{border:0;border-left:1px solid var(--cln);border-radius:0;background:transparent;min-height:0;height:100%;padding:0}
.c-k.c-kmmore .c-ic{width:24px;height:24px}
.c-kmbar{display:flex;align-items:center;gap:10px;justify-content:flex-end;min-height:56px}
.c-kmbar:empty{display:none}
.c-kmcount{font:500 18px var(--cmono);color:var(--cdim);margin-right:6px;white-space:nowrap}
.c-k.c-kmpg{width:76px;min-height:56px}.c-k.c-kmpg .c-ic{width:22px;height:22px}
.c-kmq .c-k.c-kmpg{min-height:64px}
.c-kmkb{display:grid;gap:8px;--kbh:60px}
.c-kmkr{display:flex;gap:8px;justify-content:center}
.c-k.c-kmkey{flex:1 1 0;min-height:var(--kbh);max-width:96px;padding:0;font:500 26px var(--body);border-radius:12px}
.c-k.c-kmwide{flex:1.5 1 0;max-width:150px;font-size:20px}
.c-k.c-kmspace{flex:5 1 0;max-width:none;font-size:20px}
.c-k.c-kmgo{flex:2 1 0;max-width:230px;font-size:20px}
.c-k.c-kmgo .c-ic{width:20px;height:20px}
.c-kmmsg{grid-column:1/-1;display:grid;gap:10px;align-content:start;justify-items:start;padding:6px 4px}
.c-kmmsg .c-mtitle{font-size:26px}.c-kmmsg .c-note{font-size:18px;line-height:1.35;max-width:640px}
.c-kmmsg .c-k{font-size:20px;min-height:56px}
.c-kmmenu{position:absolute;inset:-6px;z-index:3;display:grid;place-items:center;background:rgba(10,12,18,.5)}
.c-kmmbox{width:min(520px,94%);padding:20px;display:grid;gap:12px}
.c-kmmh{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center;margin-bottom:4px}
.c-kmmh > span{min-width:0;display:grid;gap:3px}
.c-kmmh .c-mtitle{font-size:24px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.c-kmmh .c-msub{font-size:18px}
.c-kmmbox .c-k{min-height:60px;font-size:20px;justify-content:flex-start;padding:8px 20px}
.c-kmmbox .c-k .c-ic{width:20px;height:20px}
.c-kmtoast{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);z-index:4;max-width:90%;background:var(--cink);color:var(--cgd);font:500 20px var(--body);padding:14px 22px;border-radius:14px;opacity:0;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity calc(200ms * var(--jam-motion,1))}
.c-kmtoast.c-on{opacity:1}
@media (max-height:640px){
  .c-kmroot{gap:10px}.c-kmmain{gap:10px}
  .c-kmtab{min-height:50px;font-size:19px;padding:0 18px}
  .c-kmfield{min-height:54px;font-size:24px}.c-kmq .c-k.c-kmpg{min-height:54px}
  .c-kmkb{--kbh:48px;gap:6px}.c-kmkr{gap:6px}
  .c-kmus2 .c-kcol{gap:10px;padding:14px}
  .c-kmus2 .c-gr,.c-kmus2 .c-kart{width:80px;height:80px}.c-kmus2 .c-gr{padding:12px;gap:6px}
  .c-kmus2 .c-k{min-height:54px}.c-kmus2 .c-k.c-klib{min-height:76px}.c-kmus2 .c-k.c-kall{min-height:56px}
  .c-kmus2 .c-mtitle{font-size:24px}.c-kroom .c-mtitle{font-size:22px}
  .c-kmus2 .c-kart.c-sm,.c-kmus2 .c-gr.c-sm{width:64px;height:64px}
}
.c-kcol > .c-sum{border:0;padding:0;background:none}
.c-kio .c-sum .c-mtitle.c-xl{font-size:28px}
`;

  /* =====================================================================================================================
     The Hi-Fi skin (Jam Cards 1.0.0): every card Hi-Fi does not draw itself (above) keeps its own DOM and gets the house
     language through these rules over the stable class hooks: Plex Mono labels, Jost words in mixed case, flat keys with a
     hairline (pressed = deeper paper + ink edge, never an accent fill), groove-and-fill strips like the faders, a hairline
     instead of the accent rules and tone stripes, no orange unless a card asks for it (the default accent is the ink), the
     red alert key with dark text, offline as a dashed outline, art in its own colours. Card-specific rules are scoped by
     :host(<tag>) so they never reach another card's root (every Hi-Fi-styled root adopts this sheet).
     ===================================================================================================================== */
  const SKIN_CSS = `
:host{--hacc:var(--fg);--hacc-fg:var(--slab)}
.host{--acc:var(--jam-accent,var(--hacc));--acc-fg:var(--hacc-fg)}
.label{font:500 12px/1.25 var(--cmono);letter-spacing:.14em;text-transform:uppercase;color:var(--cdim)}
.disp{letter-spacing:0;text-wrap:pretty}
.rule{background:var(--cln)!important;height:1px}
.stripe{border-left-color:var(--cln)}
.s-on,.s-calm{border-left-color:var(--cln)}
.s-alert{border-left-color:var(--calert)}
.tmk{width:8px;height:8px;border-radius:50%}
.tmk.t-offline{box-shadow:inset 0 0 0 1.5px var(--cdim)}
.t-on{--tc:var(--cink)}
.face.unavail{background:transparent;border:1.5px dashed var(--cdim)}
/* keys: the house key; on = pressed paper with an ink edge; alert = solid red with dark text */
.key > .face{background:var(--ckey);color:var(--cink);border:1px solid var(--cln);border-radius:12px;font:500 15px/1.15 var(--body);letter-spacing:0;text-transform:none}
.key:not(:disabled):hover > .face{border-color:var(--cdim)}
.key.on > .face{background:var(--ckey2);color:var(--cink);border-color:var(--cink)}
.key.alert > .face{background:var(--calert);border-color:var(--calert);color:#1c0804}
.key:disabled > .face{color:var(--cdim);background:transparent;border-style:dashed}
.chip{font:500 12px/1 var(--cmono);letter-spacing:.08em;text-transform:uppercase;background:var(--chip-bg,var(--ckey));border:1px solid var(--cln);border-radius:999px;padding:6px 10px}
:host(jam-alerts) .chip.cnt{background:var(--calert);border-color:var(--calert);color:#1c0804}
button.chip{border:0}
button.chip::before{border:1px solid var(--cln);border-radius:999px}
.ol > .face{background:var(--ckey);border:1px solid var(--cln)}
.ol > .face::before{display:none}
.ol.on > .face{background:var(--ckey2);color:var(--cink);border-color:var(--cink)}
/* strips: the fader groove, the fill in the card's colour (the ink by default), no cut end */
.strip{background:var(--cgroove);border:1px solid var(--cln);border-radius:10px;inset:3px 0;overflow:hidden}
.fill{border-radius:9px 0 0 9px;clip-path:none;background:var(--acc)}
.track:focus-visible{outline:2px solid var(--cink);outline-offset:3px}
/* empty art (motif empty / idleArt): the grille of dots, centred */
.c-hfe{margin:auto}
/* ---------- per card ---------- */
:host(jam-tile) .val,:host(jam-hero) .disp,:host(jam-slider) .v,:host(jam-gauge) .big{font-weight:400}
:host(jam-tile) .name{font:500 12px/1.25 var(--cmono);letter-spacing:.14em;text-transform:uppercase;color:var(--cdim)}
:host(jam-tile) .val{font-size:22px;line-height:1.2}
:host(jam-hero) .chip{background:var(--ckey);color:var(--cink)}
:host(jam-media) .art > .face{background:var(--ckey);border:1px solid var(--cln);border-radius:12px;align-items:center}
:host(jam-media) .art.paused > .face{background:var(--ckey)}
:host(jam-media) .art img{filter:none;mix-blend-mode:normal}
:host(jam-media) .title{font-weight:500;font-size:clamp(19px,15px + 2cqi,26px);line-height:1.2}
:host(jam-media) .sub{font:500 13px/1.35 var(--cmono);letter-spacing:.04em}
:host(jam-media) .vol .v,:host(jam-slider) .v{font:400 22px/1 var(--body)}
:host(jam-media) .mini .one > .face{font:500 16px/1 var(--body)}
:host(jam-remote) .title{font-weight:500;font-size:19px;line-height:1.2}
:host(jam-remote) .sec > .face{border-left:1px solid var(--cln)}
:host(jam-remote) .sec .gh .label{color:var(--cdim)}
:host(jam-remote) .sec .gh .pw.on > .face{background:var(--ckey);border-color:var(--cln)}
:host(jam-remote) .sec .gh .pw.on .gl{color:var(--cokg)}
:host(jam-remote) .row .key > .face{min-height:48px}
:host(jam-remote) .row.tr .key > .face,:host(jam-remote) .row .key.ico > .face{font:500 12px/1.1 var(--cmono);letter-spacing:.06em;text-transform:uppercase}
/* the d-pad: one round pad in the key colour, flat arrows, the orange OK (the remote's one action, as Hi-Fi's own remote) */
:host(jam-remote) .pad{position:relative;width:184px;height:184px;margin:6px auto 10px;padding:0;gap:0;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));
  border-radius:50%;background:var(--ckey);border:1px solid var(--cln)}
:host(jam-remote) .pad > .paper{min-width:0;min-height:0;aspect-ratio:auto;--clip:none}
:host(jam-remote) .pad > .paper > .face{background:transparent;clip-path:none;border:0;border-radius:50%}
:host(jam-remote) .pad > .paper:not(:disabled):hover > .face{background:var(--ckey2)}
:host(jam-remote) .pad .tri{width:14px;height:14px;background:var(--cink)}
:host(jam-remote) .pad .ok{z-index:1}
:host(jam-remote) .pad .ok > .face{width:84px;height:84px;margin:-11px;border-radius:50%;background:var(--cor);color:#1a1206;font:600 16px/1 var(--body);letter-spacing:.12em;text-transform:uppercase}
:host(jam-remote) .pad .ok:not(:disabled):hover > .face{background:var(--cor)}
:host(jam-choice) .key > .face,:host(jam-media) .chips .key > .face{font-size:14px}
:host(jam-gauge) .big{font-size:40px;line-height:1}
:host(jam-gauge) .u{font:500 13px var(--cmono);letter-spacing:.08em}
:host(jam-weather) .gl{overflow:visible}
:host(jam-weather) .col > .face{background:var(--ckey);border:1px solid var(--cln);border-radius:12px}
:host(jam-weather) .col.today > .face{background:var(--ckey2);color:var(--cink);border-color:var(--cink)}
:host(jam-weather) .col.today .label,:host(jam-weather) .col.today .lo{color:var(--cdim)}
:host(jam-weather) .col.today .span::before{background:var(--cln)}:host(jam-weather) .col.today .bar,:host(jam-weather) .bar{background:var(--cink);border-radius:4px}
:host(jam-weather) .temp{font-weight:300}:host(jam-weather) .hi,:host(jam-weather) .lo{font-weight:400}
:host(jam-weather) .date,:host(jam-weather) .time .per{font-family:var(--cmono);font-weight:500}
:host(jam-hero) .chips .chip:not(.hot){--chip-bg:var(--ckey);color:var(--cink)}
:host(jam-hero) .chips .chip.hot:not([data-tone]){--chip-bg:var(--ckey2);color:var(--cink)}
:host(jam-hero) .chips .chip.hot:not([data-tone])::before{border-color:var(--cink)}
:host(jam-gauge) .bar .big{font-size:28px}
:host(jam-button) .kf{background:var(--cpl);border:1px solid var(--cln);border-radius:16px}
:host(jam-button) .kf.on{background:var(--ckey2);color:var(--cink);border-color:var(--cink)}
:host(jam-button) .sq{background:var(--ckey);color:var(--cink);border:1px solid var(--cln);border-radius:8px;clip-path:none}
:host(jam-button) .on .sq{background:var(--cpl);color:var(--cink)}
:host(jam-button) .lbl{font-weight:500;letter-spacing:0}
:host(jam-button) .on .st{color:var(--cdim)}
:host(jam-button) .st{font:500 12px/1.2 var(--cmono);letter-spacing:.12em}
:host(jam-popup) .rule{display:none}
/* jam-graph (1.1.0, the dataviz rules): thin round lines, a hairline grid, labels in Plex Mono in the text tokens, round
   series marks; in a kiosk pop-up (data-kio) the text keeps the kiosk's 15px floor */
:host(jam-graph){--jam-graph-ax:12px}
:host(jam-graph[data-kio]){--jam-graph-ax:15px}
:host(jam-graph[data-kio]) .label,:host(jam-graph[data-kio]) .tip{font-size:15px}
:host(jam-graph) .ax{font-family:var(--cmono);font-weight:500;fill:var(--cdim)}
:host(jam-graph) .rule{stroke:var(--chair)}
:host(jam-graph) .ln{stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
:host(jam-graph) .xh{stroke:var(--cdim)}
:host(jam-graph) .mk{stroke:var(--cpl);rx:4px}
:host(jam-graph) .sq{border-radius:50%}
:host(jam-graph) .tip{background:var(--cpl);border:1px solid var(--cln);border-radius:10px;font-family:var(--body)}
/* the range options (round 7): the compact value top right in Jost light, the high / low and guide labels in Plex Mono on
   the paper, dashed overlays with round dashes, the forecast footer under a hairline */
:host(jam-graph) .cur.val{font-family:var(--body);font-weight:300;font-size:26px;letter-spacing:0}
:host(jam-graph) .cur.val small{font:400 15px/1 var(--body);letter-spacing:0;color:var(--cdim)}
:host(jam-graph) .rlb,:host(jam-graph) .gl{font:500 12px/1 var(--cmono);color:var(--cdim);background:var(--cpl)}
:host(jam-graph[data-kio]) .rlb,:host(jam-graph[data-kio]) .gl{font-size:15px}
:host(jam-graph) .rl{stroke:var(--cdim)}
:host(jam-graph) .ln.ov{stroke-dasharray:4 6}
:host(jam-graph) .sq.dash{border-radius:0}
:host(jam-graph) .ft{border-top-color:var(--chair)}
:host(jam-graph) .ft .fv{font:400 15px/1.3 var(--body)}
/* the screensaver (its overlay layer): a calm night clock on the navy, no shapes; the photos time chip on the ink */
.ov{--acc:var(--jam-accent,var(--ink-fg));--acc-fg:var(--ink)}
.ov .kick{font:500 max(15px,2.5vh)/1.2 var(--cmono);letter-spacing:.16em;text-transform:uppercase;color:var(--sdim)}
.ov .time{font:300 calc(30vh * var(--num-scale))/.8 var(--body);letter-spacing:-.03em}
.ov .time small,.ov .tchip small{font:400 .13em/1 var(--cmono);letter-spacing:.1em;margin-left:.35em;color:var(--sdim)}
.ov .date{font:400 max(18px,4.2vh)/1.2 var(--body);letter-spacing:0;text-transform:none}
.ov .word{font:400 max(18px,3.6vh)/1.2 var(--body);text-transform:none;color:var(--sdim)}
.ov .temp{font:300 max(18px,3.6vh)/1.2 var(--body);color:var(--sdim)}
.ov .tchip{background:var(--ink);color:var(--sfg);border:1px solid var(--ink-dim);border-radius:16px;clip-path:none}
.ov .tchip .tt{font:300 calc(8vh * var(--num-scale))/.9 var(--body)}
.ov .tchip small{color:var(--sdim)}
.ov .tchip .cap{font:500 max(15px,2vh)/1.2 var(--cmono);letter-spacing:.14em;color:var(--sdim)}
.ov .np .th{background:var(--slab2);border-radius:12px;display:grid;place-items:center}
.ov .np .nb{font-weight:500;line-height:1.15;text-transform:none}
.ov .np .ns{font:500 max(15px,2.3vh)/1.2 var(--cmono);letter-spacing:.1em}
.ov .sdock .np{border-radius:16px;clip-path:none;border:1px solid var(--ink-dim)}
.ov .al .at{font:500 max(15px,2.3vh)/1.2 var(--cmono);letter-spacing:.14em}
.ov .al.loud{border-radius:16px;color:#1c0804}
.ov .al.loud .at{font:500 calc(4.4vh * var(--disp-scale))/1.1 var(--body);text-transform:none;color:#1c0804}
`;
  /* ---------- motifs: the drawings the cards ask a look for (core motif()) ---------- */
  /* empty / idleArt: art that is not there (a player without a cover, a graph still loading) is the grille of dots, quiet. */
  const dotGrille = () => { const g = ce("div", "gr hfe"); g.setAttribute("aria-hidden", "true"); for (let i = 0; i < 16; i++) g.append(ce("i")); return g; };
  /* wxGlyph: line glyphs in the house stroke (1.5px at 30px, round caps), the cloud in ink, sun / rain / bolt in their hues. */
  const WX = {sun: '<circle cx="24" cy="24" r="8"/><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11.3 11.3l3.5 3.5M33.2 33.2l3.5 3.5M11.3 36.7l3.5-3.5M33.2 14.8l3.5-3.5"/>',
    moon: '<path d="M33 30a13 13 0 0 1-15-19 13 13 0 1 0 15 19z"/>',
    cloud: '<path d="M14 36h20a8 8 0 0 0 1-16 11 11 0 0 0-21 2 7 7 0 0 0 0 14z"/>',
    cloudUp: '<path d="M14 30h20a8 8 0 0 0 1-16 11 11 0 0 0-21 2 7 7 0 0 0 0 14z"/>'};
  const WXG = {sunny: [["s", WX.sun]], "clear-night": [["p", WX.moon]], cloudy: [["p", WX.cloud]],
    partlycloudy: [["s", '<g transform="translate(-6 -7) scale(.7)">' + WX.sun + "</g>"], ["p", WX.cloud]],
    rainy: [["p", WX.cloudUp], ["r", '<path d="M17 35l-2 5M25 35l-2 5M33 35l-2 5"/>']],
    pouring: [["p", WX.cloudUp], ["r", '<path d="M14 35l-3 7M21 35l-3 7M28 35l-3 7M35 35l-3 7"/>']],
    lightning: [["p", WX.cloudUp], ["b", '<path d="M25 31l-5 7h6l-4 7"/>']],
    "lightning-rainy": [["p", WX.cloudUp], ["b", '<path d="M25 31l-5 7h6l-4 7"/>'], ["r", '<path d="M15 35l-2 5M35 35l-2 5"/>']],
    snowy: [["p", WX.cloudUp], ["p", '<path d="M16 37v.01M24 41v.01M32 37v.01"/>']],
    "snowy-rainy": [["p", WX.cloudUp], ["p", '<path d="M16 37v.01M32 41v.01"/>'], ["r", '<path d="M25 35l-2 5"/>']],
    hail: [["p", WX.cloudUp], ["p", '<path d="M16 38v.01M24 42v.01M32 38v.01"/>']],
    fog: [["p", '<path d="M8 16h30M12 23h30M6 30h30M13 37h22"/>']],
    windy: [["p", '<path d="M6 18h24a5 5 0 1 0-5-5M6 26h32a5 5 0 1 1-5 5M6 34h16"/>']],
    "windy-variant": [["p", WX.cloudUp], ["p", '<path d="M10 38h22M16 43h14"/>']],
    exceptional: [["b", '<path d="M24 7l19 34H5z"/><path d="M24 19v10M24 34v.01"/>']]};
  const WXN = {sunny: [["p", WX.moon]], partlycloudy: [["p", '<g transform="translate(-4 -6) scale(.7)">' + WX.moon + "</g>"], ["p", WX.cloud]]};
  const COL = {s: "var(--cor)", p: "currentColor", r: "var(--teal)", b: "var(--cwarn)"};
  function wxGlyph(cond, night) {
    const parts = (night && WXN[cond]) || WXG[cond] || [["p", '<rect x="13" y="13" width="22" height="22" rx="4"/>']];
    const sp = ce("span");
    sp.innerHTML = '<svg class="gl" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      parts.map(([k, d]) => `<g stroke="${COL[k]}">${d}</g>`).join("") + "</svg>"; // static markup, no entity data
    return sp.firstChild;
  }
  /* gauge: a thin arc instrument: the groove, the value in the band's colour (the ink without severity), a cap tick. */
  function gauge(level, band) {
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 200 108"); svg.setAttribute("aria-hidden", "true"); svg.style.maxWidth = "240px";
    const pt = (f, r) => { const a = Math.PI * (1 - f); return [100 + r * Math.cos(a), 100 - r * Math.sin(a)].map(v => v.toFixed(2)).join(" "); };
    const arc = (f0, f1, col, w) => { if (f1 - f0 < .001) return; const p = document.createElementNS(NS, "path");
      p.setAttribute("d", `M${pt(f0, 84)}A84 84 0 0 1 ${pt(f1, 84)}`); p.setAttribute("fill", "none"); p.setAttribute("stroke", col);
      p.setAttribute("stroke-width", w); p.setAttribute("stroke-linecap", "round"); svg.append(p); };
    arc(0, 1, "var(--cgroove)", 14);
    if (level != null) {
      arc(0, Math.max(.001, level), band && band.col !== "acc" ? `var(--${band.col})` : "var(--acc)", 14);
      const t = document.createElementNS(NS, "path"); t.setAttribute("d", `M${pt(level, 70)}L${pt(level, 98)}`);
      t.setAttribute("stroke", "var(--cink)"); t.setAttribute("stroke-width", "3"); t.setAttribute("stroke-linecap", "round"); svg.append(t);
    }
    return svg;
  }
  /* powerGlyph: the house power symbol (a 2px line, round caps). */
  function powerGlyph() {
    const sp = ce("span");
    sp.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v9M6.3 7.5a8 8 0 1 0 11.4 0"/></svg>';
    return sp.firstChild;
  }

  registerLook({
    id: "hifi",
    name: "Hi-Fi",
    fonts: [{family: "IBM Plex Mono", weight: "400", file: "IBMPlexMono-Regular-Latin1.woff2"},
      {family: "IBM Plex Mono", weight: "500", file: "IBMPlexMono-Medium-Latin1.woff2"},
      {family: "IBM Plex Mono", weight: "600", file: "IBMPlexMono-SemiBold-Latin1.woff2"},
      {family: "Jost", weight: "300", file: "jost-var-latin.woff2"}],
    css: CALM_CSS + SKIN_CSS + JF.css,
    motifs: {render: calmRender, flash: () => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 1 1"); s.setAttribute("aria-hidden", "true"); return s; },
      empty: dotGrille, idleArt: dotGrille, wxGlyph, gauge, powerGlyph, screensaver: () => [], plugPop},
  });
})();
