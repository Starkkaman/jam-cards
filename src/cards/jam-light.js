/* ---------- jam-light (v3, round 3): light card in the light's own colour + light pop-up ----------
   {type: custom:jam-light, entity (light.*), name?, icon?, accent? (fill when the light reports no colour),
    kicker? (pop-up kicker; default the entity's area), whites?: [{name, kelvin}, {name, kelvin}] (default Cozy 2200 /
    Clean 4000, clamped to the light's range; the per-user whites saved in the pop-up's Edit mode win), preset_entity?
    (select.*, e.g. WLED presets: replaces the whites with preview cards), timer_script? (accepted and ignored since 2026-12-02:
    the pop-up has no off-timer row any more), presets?: [{name, color_temp_kelvin | rgb_color, brightness_pct?}]
    (extra chips in the pop-up), show_brightness?, show_color_temp? (the whites), show_color? (hue strip + your colours),
    show_members? (default true), member_bands?: "full" (default) | "corner" (group cards), tap_action? (default: open the
    pop-up), hold_action? (default: open the pop-up), size?: "kiosk" (audit 2026-11-03, opt-in: a 150px card for kiosk
    sheets: 36px name, 18px sub line, 52px %, 64px power corner, 14px strip; nothing under 18px), switch?: "corner" (default)
    | "paddle" (2026-11-06, opt-in, Jam Design pass 7: the ON/OFF paddle instead of the power corner, see "Paddle" below)
    | "toggle" (2026-11-06, opt-in: the small channel-reveal switch, core jamSwitch, top-right instead of the corner; its
    accent is the plug / power kind, switch_accent? overrides), glyph? (Jam Calm: the lamp drawing on the name row —
    floor | table | strip | pendant | bulb | string | lantern; default from the name), automations? ([automation ids]: Jam
    Calm's light pop-up lists them with small switches), wled? (true: the WLED pop-up for a light HA does not list on the
    wled platform; false: never), wled_command? ("domain.service" that posts WLED's JSON state, default
    rest_command.wled_json), palette_entity? / speed_entity? / intensity_entity? (the WLED device's select / numbers;
    default: found on the light's device), segment_entity? (1.6.1, sensor.*: the strip's segment 0 read back, a REST sensor
    on WLED's /json/state with state = fx and attributes col, pal, fx, sx, ix, c1, o1, o2, o3; default: the sensor with an
    array col and numeric pal + fx whose friendly name starts with the light's, e.g. "TV light segment"; none = no readback),
    live? (1.7.0, default true: the WLED pop-up's strip preview mirrors the strip's LEDs through the Huey add-on; false =
    the still preview), live_addon? (the Huey add-on's slug; default: the started add-on whose slug ends in _huey)}
   Paddle (switch: paddle; Isaac 2026-11-06: "I prefer the binary on off symbols to the words", "It should just look like
   it's rocking between on and off"): the face stays the panel (no colour flood, no wash, no member bands: the sub line
   says "2 of 3 on"); on the right, one rocker <button class="paddle" aria-pressed>, the state and the power toggle, with
   the IEC 60417 symbols drawn as SVG: a bar (5007) on the top half, a circle (5008) on the bottom half, the same size and
   weight in every state. ON = the top (I) half pressed in, OFF = the bottom (O) half pressed in: the same object flipped.
   Pressed = the flatter tone, raised = the other tone with a thin shading edge at the pivot; flat tones from the look
   (see _paddle), the two halves >= 3.2:1 apart. The lamp's colour shows only as a thin band on the pressed I half while
   on. A real on/off change rocks the paddle once (transform, ~150 ms; none without motion). Offline = the same rocker,
   dashed rim, dim symbols, disabled. Words for assistive tech and hover: aria-label "<name> power, On|Off|Offline",
   title On|Off|Offline. Root classes pon / poff instead of on / off, so no look pack's lit-face rules apply; the host
   keeps data-state. The brightness number and strip stay while on (strip in the light's colour, on a --slab2 track);
   off, the number slot says "Off"; offline reads "Offline" there.
   Card (ROUND3 "Lights", 96px tall, grid rows auto): when on the face is the light's hue at full value (rgb_color scaled so
   the max channel is 255; kelvin -> rgb in color_temp mode; else the accent, resolved to rgb); text ink or paper, whichever
   contrasts more (textOn); when neither reaches 4.5:1 the name and the number sit on ink label plates. Name 24px display,
   sub line 10px, big % 26px. 10px brightness strip along the bottom: track = deep shade of the face, fill = mid shade
   (shade() in core). Power corner (core powerCorner, 46px top-right triangle) in the mid shade of the face (off: slab2).
   Group (attributes.entity_id): face = average of the members that are ON; sub "Group · N lights" (all on) or "K of N on";
   vertical member bands, one per member, off members slab2, separated by ink gaps (3px on the block's left edge, 2px
   between bands): member_bands "full" = full height of the right edge
   (16px per bulb, min 46px, max 40 % of the card) with the power corner in ink on top; "corner" = a 46px block under
   the power corner. Bands show while the group is on.
   Gestures (ROUND3 "Interaction rule"): tap = tap_action (default: the pop-up); corner = power (light.turn_on / turn_off);
   horizontal drag > 7px = dim (live preview, light.turn_on brightness_pct on release); vertical scroll passes through
   (touch-action: pan-y); hold 500 ms = hold_action (default: the pop-up). Keys: Enter/Space = tap (pop-up), P or
   Shift+Enter = power, ←/→ = ±10 %.
   Pop-up (openSheet in core): 72px brightness bar, whites or preset cards, hue strip (12 bands, hs_color [hue, 90]),
   "Your colours" (per HA user: frontend/get_user_data + set_user_data key jam_colors, max 12; in memory if that fails),
   group members (attributes.entity_id). No off-timer (2026-12-02: "Turn off in" 15/30/60 min left the pop-up; timer_script is ignored).
   Group member selection (2026-12-01, drawn by the Hi-Fi pop-up): _sel / _selIds / _selToggle / _target / _selStates /
   _selModes / _selPct: every member selected = calls to the group; a subset = one call with entity_id = the selected ids;
   none = no call. Colour temperature shows when a selected member's own supported_color_modes has color_temp (else the
   group's modes). Hi-Fi pop-up order (Isaac's review 2026-12-01): member chips (each with its own paddle = that member's
   turn_on / turn_off), one Presets block (LIGHT_WHITES = 2 compact white keys unless config `whites`, or the WLED presets;
   your colours), Brightness, Temperature, Colour, "In this group"; no power key in its header (the card keeps its power).
   WLED (2026-12-01): a light on the wled platform (hass.entities[eid].platform) or `wled: true` gets the WLED pop-up
   (Hi-Fi): _wled() = its sibling entities (palette select, speed / intensity numbers, preset select; by the light's
   device_id, config overrides) and the JSON command; _wlStops() / _wlSetStops() = the three gradient stops (colour 1 from
   the light, 2 and 3 as this browser last sent them: HA's WLED light only reports colour 1); _wlSend(col, pal) = one call
   of the command with {payload: JSON.stringify({seg: [{id: 0, col, pal, fx: 65, sx: 0, ix: 112, c1: 0, o1: false, o2: false,
   o3: false}]})}: 1.6.1, every gradient (a stop, a Blend key) also sets WLED's "Palette" effect (fx 65), one still spread,
   as col / pal show as a gradient only under it (an effect picked in Animation goes through the light, no fx here).
   Readback (1.6.1): _wlSegId() / _wlSeg() = the segment sensor (segment_entity or found by shape + name) and its col, pal,
   fx; with one, the stops and the preview show its col (what was just sent held by _wlHold: 1.9.2, until the sensor
   reports it or another change, never on a timer), the pressed Blend key its pal, a
   custom palette (pal >= 72, another app's) a quiet "Gradient set by another app — pick colours to take over", fx not 0 / 65 while on "Animation
   running: <the light's effect, else effect N>" in the Gradient heading; each send calls homeassistant.update_entity on it
   once ~500 ms after the burst. Without one: the stops this browser last sent (localStorage), as before.
   Frozen (1.6.2): an app that paints the LEDs one by one (Huey) leaves segment 0 frozen (frz true; col / fx no longer drive
   it): every JSON send carries frz: false; an effect, palette or preset picked in the pop-up (through HA) is followed by one
   {seg: [{id: 0, frz: false}]} when the readback's frz is true; while frozen the Colour tab shows the custom-gradient note.
   Edit key in the pop-up header (when it shows whites or your colours): each white gets a pencil (tap = edit: name field +
   kelvin slider within the light's range, saved per HA user via set_user_data key jam_whites = {entity_id: [{name,
   kelvin}, {name, kelvin}]}); each saved colour gets an × (tap = remove from jam_colors); the + is hidden; Done leaves.
   Motion (0.3.5): pressing prints the card (core .pressing); a real on/off change wipes the colour in (3 steps) or out (2).
   Changed in round 3: tap opens the pop-up (was toggle), the ⋯ corner became the power corner, M no longer opens the
   pop-up (Enter does), the card is 96px (was 84). Changed in v2 (0.3.0): the ON key, the strip row, the colour-temp chips
   and the fixed swatches left the card; show_color_temp = the two whites, show_color = hue strip + your colours. */
const COLOR_MODES = ["hs", "xy", "rgb", "rgbw", "rgbww"];
const LIGHT_WHITES = [{name: "Cozy", kelvin: 2200}, {name: "Clean", kelvin: 4000}];
const LIGHT_INK = [20, 18, 16];
/* Preset preview looks keyed by (lower-case) name: two stripe colours, or "rainbow". Others get a look from the name hash. */
const LIGHT_LOOKS = {
  "bright vibes": [[255, 90, 200], [90, 160, 255]], "halloween": [[255, 110, 0], [120, 40, 200]],
  "movie time": [[60, 20, 120], [20, 10, 40]], "rainbow": "rainbow", "spring": [[120, 220, 120], [255, 180, 220]],
  "standard": [[255, 190, 120], [255, 190, 120]], "vibes": [[140, 60, 255], [255, 60, 140]], "vibes (warm)": [[255, 120, 40], [200, 40, 90]],
  "normal": [[255, 190, 120], [255, 190, 120]],
};
/* Per-user saved colours and whites (shared by every jam-light on the page): null = not loaded yet.
   LIGHT_WHITES_SAVED = {entity_id: [{name, kelvin}, {name, kelvin}]} (user data key jam_whites). */
let LIGHT_COLORS = null, LIGHT_COLORS_LOAD = null, LIGHT_WHITES_SAVED = null;
/* Saved WLED looks ({entity_id: [look]}, user data jam_wled_looks) and palettes ([{name, col}], jam_wled_palettes).
   look = {name, col (3 x [r, g, b]), pal, fx (WLED id or null), run (animation name or null), sx, ix, bri, ps (the WLED
   preset id it was also saved as on the strip), pn (that preset's name)}. */
let WLED_LOOKS = null, WLED_MINE = null;
/* WLED gradient stops 2 and 3 as this browser last sent them, per light (HA's WLED light reports colour 1 only); kept in
   localStorage (jam-wled-stops), so they survive a reload on this device. The default: the strip's warm sunset. */
const WLED_STOPS_KEY = "jam-wled-stops", WLED_STOPS_DEFAULT = [[255, 175, 84], [255, 106, 0], [255, 0, 85]];
const WLED_CMD = "rest_command.wled_json";
/* Sent with every gradient (1.6.1): the "Palette" effect, one still spread of the palette across the strip. */
const WLED_STILL = {fx: 65, sx: 0, ix: 112, c1: 0, o1: false, o2: false, o3: false, frz: false}; // 1.6.2: frz false unfreezes a strip another app painted per LED
let WLED_STOPS = null;
function wledStops() {
  if (WLED_STOPS) return WLED_STOPS;
  try { const v = JSON.parse(window.localStorage.getItem(WLED_STOPS_KEY) || "{}"); WLED_STOPS = v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  catch (e) { WLED_STOPS = {}; }
  return WLED_STOPS;
}
/* 1.9.2: a segment reading as one string (colours, palette, effect, frozen), to tell a change since a send. */
const wledSegKey = seg => (seg ? JSON.stringify([seg.col, seg.pal, seg.fx, !!seg.frz]) : null);
const wledSentKey = (col, pal, fx) => JSON.stringify([col, pal ?? null, fx ?? null]); // what one send set: its colours (+ palette, effect)
const wledRgb = x => (Array.isArray(x) && x.length >= 3 && x.slice(0, 3).every(v => isFinite(v)) ? x.slice(0, 3).map(v => clampN(Math.round(Number(v)), 0, 255)) : null);
/* WLED live (1.7.0): the strip's real LEDs from the Huey add-on (0.2.0) through Home Assistant's ingress, the way HA's own
   ingress panels reach an add-on: supervisor/api over the HA websocket (admin only) finds the started add-on (slug ending
   in _huey, or named Huey; config live_addon = the slug) and its ingress_url, /ingress/session gives a session that goes in
   the ingress_session cookie (path /api/hassio_ingress/), then wss://<origin><ingress_url>api/live?entity_id=<light>
   streams {t: hello, n} / {t: frame, leds: "RRGGBB..."} (<= 10/s, change-only, keep-alive <= 5 s) / {t: off} /
   {t: error, code}. The discovery is cached per page for 10 min (a miss too); the session is re-validated every 5 min
   while a socket is wanted (a new one when that fails). Any failure (no Huey, not an admin, no supervisor) = no socket,
   the still preview, nothing shown or logged. */
const WLED_LIVE_TTL = 600000, WLED_ING_CHECK = 300000, WLED_LIVE_BACKOFF = [1000, 2000, 5000, 10000], WLED_LIVE_TRIES = 5, WLED_LIVE_STALE = 7000;
const WLED_HUEY = new Map(); // live_addon ("" = find it) -> {t, p: Promise<{slug, ingress} | null>}
const WLED_ING = {session: null, t: 0, p: null, timer: null, cards: new Set()};
const wledSup = (h, endpoint, method, data) => Promise.resolve().then(() => h.callWS(Object.assign({type: "supervisor/api", endpoint, method}, data ? {data} : {})));
function wledHuey(h, want) {
  const k = want || "", hit = WLED_HUEY.get(k);
  if (hit && Date.now() - hit.t < WLED_LIVE_TTL) return hit.p;
  const p = (async () => {
    let slug = want;
    if (!slug) {
      const r = await wledSup(h, "/addons", "get");
      const list = Array.isArray(r) ? r : r && Array.isArray(r.addons) ? r.addons : [];
      const a = list.find(x => x && x.state === "started" && (/(^|_)huey$/.test(String(x.slug || "")) || String(x.name || "").trim().toLowerCase() === "huey"));
      slug = a && String(a.slug);
    }
    if (!slug || !/^[a-z0-9_-]+$/i.test(slug)) return null;
    const info = await wledSup(h, `/addons/${slug}/info`, "get"), url = info && info.ingress_url;
    if (!info || (info.state && info.state !== "started") || typeof url !== "string" || !/^\/[^\s?#]*$/.test(url)) return null;
    return {slug, ingress: url.endsWith("/") ? url : url + "/"};
  })().catch(() => null);
  WLED_HUEY.set(k, {t: Date.now(), p});
  return p;
}
function wledCookie(s) {
  document.cookie = `ingress_session=${s}; path=/api/hassio_ingress/; SameSite=Strict` + (location.protocol === "https:" ? "; Secure" : "");
}
/* The ingress session (one per page): reused while younger than 5 min, else validated (check = always), else a new one. */
function wledIngress(h, check) {
  const I = WLED_ING;
  if (I.p) return I.p;
  if (I.session && !check && Date.now() - I.t < WLED_ING_CHECK) { wledCookie(I.session); return Promise.resolve(I.session); }
  I.p = (async () => {
    if (I.session) {
      if (await wledSup(h, "/ingress/validate_session", "post", {session: I.session}).then(() => true, () => false)) { I.t = Date.now(); return I.session; }
      I.session = null;
    }
    const r = await wledSup(h, "/ingress/session", "post"), s = r && r.session;
    if (typeof s !== "string" || !/^[\w-]+$/.test(s)) throw new Error("no ingress session");
    I.session = s; I.t = Date.now(); return s;
  })().then(s => { wledCookie(s); return s; }).finally(() => { I.p = null; });
  return I.p;
}
/* A card wants a socket (on) or not: every 5 min while one does, the session is validated (renewed when that fails). */
function wledIngressKeep(card, on) {
  const I = WLED_ING;
  if (on) I.cards.add(card); else I.cards.delete(card);
  if (I.cards.size && !I.timer) {
    I.timer = setInterval(() => {
      const one = [...I.cards].find(x => x._hass);
      if (!one) { clearInterval(I.timer); I.timer = null; return; }
      wledIngress(one._hass, true).catch(() => { /* the next opening tries again */ });
    }, WLED_ING_CHECK);
  } else if (!I.cards.size && I.timer) { clearInterval(I.timer); I.timer = null; }
}
const wledLiveUrl = (ingress, id) => `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}${ingress}api/live?entity_id=${encodeURIComponent(id)}`;
const LIGHT_PLATE = "var(--plate)", LIGHT_PLATE_FG = "var(--plate-fg)";
/* Local helpers. */
const rgbDist = (a, b) => (a && b ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : Infinity);
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function lightModes(s) { return (s && s.attributes.supported_color_modes) || []; }
function lightDims(s) {
  const m = lightModes(s);
  return m.length ? m.some(x => x !== "onoff") : !!(s && s.attributes.brightness != null);
}
function lightPct(s) { return s && s.state === "on" ? clampN(Math.round((s.attributes.brightness || 0) / 2.55), 0, 100) : 0; }
function hslRgb(h, s, l) {
  const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
const mixInk = (c, t) => c.map((v, i) => Math.round(v * (1 - t) + LIGHT_INK[i] * t));
function lightLook(name) {
  const l = LIGHT_LOOKS[String(name).trim().toLowerCase()];
  if (l) return l;
  const h = seed(name) % 360;
  return [hslRgb(h, .8, .56), hslRgb((h + 150) % 360, .7, .42)];
}
/* Flat preview of a preset: diagonal stripes (or rainbow bands) with a darker band under the name. */
function lightPreview(name) {
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), look = lightLook(name);
  svg.setAttribute("viewBox", "0 0 160 74"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true");
  const poly = (pts, c) => { const p = document.createElementNS(NS, "polygon"); p.setAttribute("points", pts); p.setAttribute("fill", rgbCss(c)); svg.append(p); };
  if (look === "rainbow") {
    for (let k = 0; k < 8; k++) {
      const c = hslRgb(k * 45, .8, .55), x = k * 20;
      poly(`${x},0 ${x + 20},0 ${x + 20},44 ${x},44`, c);
      poly(`${x},44 ${x + 20},44 ${x + 20},74 ${x},74`, mixInk(c, .62)); // .62: the green bands keep paper text >= 4.5:1 (0.3.9)
    }
    return svg;
  }
  const [a, b] = look;
  for (let k = 0; k <= 10; k++) {
    const x = k * 22, c = k % 2 ? b : a;
    poly(`${x - 30},74 ${x},0 ${x + 22},0 ${x - 8},74`, c);
    poly(`${(x - 17.84).toFixed(2)},44 ${(x + 4.16).toFixed(2)},44 ${x - 8},74 ${x - 30},74`, mixInk(c, .55));
  }
  return svg;
}
/* Small flat glyphs for the pop-up's Edit mode: "pencil" (edit a white) and "x" (remove a saved colour), currentColor. */
function lightGlyph(kind) {
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
  svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "gl " + kind);
  p.setAttribute("d", kind === "pencil" ? "M4 20v-4L15 5l4 4L8 20zM13 7l4 4" : "M5 5l14 14M19 5L5 19");
  p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", kind === "pencil" ? "2.5" : "3");
  p.setAttribute("stroke-linejoin", "miter"); p.setAttribute("stroke-linecap", "square");
  svg.append(p);
  return svg;
}
const LIGHT_SHEET_CSS = `
  .body{padding:6px}
  .lsheet .t .kick{color:var(--dim)}
  .sec{display:grid;gap:8px}
  .bwrap{position:relative;cursor:ew-resize;touch-action:none}
  .bigbar{position:relative;height:72px;background:var(--slab2);clip-path:var(--jam-shape-card,${cutPath("br", 14)})}
  .bigbar i{position:absolute;inset:0 auto 0 0;background:var(--lc);clip-path:var(--jam-shape-strip-end,polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%))}
  .bigbar b{position:absolute;right:18px;top:50%;transform:translateY(-50%);font:var(--disp-w) calc(2.2rem * var(--num-scale))/calc(1 * var(--disp-lead)) var(--num-font);color:var(--fg)}
  .bigbar.hi b{color:var(--lc-fg)}
  .bwrap[aria-disabled=true]{cursor:default}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  .wt > .face{--p-t:12px;--p-r:12px;--p-b:14px;--p-l:12px;text-align:left;display:grid;gap:4px}
  .wt b{display:block;font:var(--disp-w) calc(1.2rem * var(--disp-scale))/calc(.95 * var(--disp-lead)) var(--display);text-transform:var(--disp-case)}
  .wt small,.wp small{font:var(--lbl-w) max(12px,.6rem)/1 var(--body);letter-spacing:calc(.12em * var(--lbl-track))}
  .wt.on > .face{outline:3px solid var(--fg);outline-offset:-3px}
  .wp.on > .face::after{content:"";position:absolute;inset:0;border:3px solid var(--fg)}
  .wp > .face{padding:0;height:74px;background:var(--slab2);position:relative;overflow:hidden}
  .wp svg{position:absolute;inset:0;width:100%;height:100%;display:block}
  .wp b{position:absolute;left:8px;right:16px;bottom:8px;font:var(--disp-w) calc(1.05rem * var(--disp-scale))/calc(.9 * var(--disp-lead)) var(--display);text-transform:var(--disp-case);color:var(--plate-fg);text-align:left;overflow-wrap:anywhere}
  .chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:6px}
  .chips .key{min-width:0}
  .hwrap{position:relative;cursor:crosshair;touch-action:none}
  .hb{display:flex;height:64px;clip-path:var(--jam-shape-card,${cutPath("br", 12)})}
  .hb span{flex:1}
  .mk{position:absolute;top:-6px;bottom:-6px;width:10px;margin-left:-5px;background:var(--fg);outline:3px solid var(--ink);pointer-events:none}
  .sws{display:flex;flex-wrap:wrap;gap:6px}
  .sw{width:42px;min-width:0} .sw > .face{height:34px;padding:0}
  .sw.add > .face{background:transparent;outline:2px dashed var(--line);outline-offset:-2px;color:var(--dim);font:900 1.1rem/34px var(--body);text-align:center}
  .sw.add:disabled{cursor:default}
  .mem{display:grid;gap:6px;border-top:2px solid var(--line);padding-top:8px}
  .mrow{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;min-height:32px}
  .mrow .n{font:var(--disp-w) calc(1.05rem * var(--disp-scale))/calc(1 * var(--disp-lead)) var(--display);text-transform:var(--disp-case);overflow-wrap:anywhere;min-width:0}
  .mrow .chip{padding:8px 10px}
  .mtrack{position:relative;height:22px;touch-action:none;cursor:ew-resize}
  .mtrack .mb{position:absolute;left:0;right:0;top:6px;height:10px;background:var(--slab2)}
  .mtrack .mb i{position:absolute;inset:0 auto 0 0}
  .wt.ed > .face{padding-right:36px}
  .wt .gl{position:absolute;right:10px;top:10px;width:20px;height:20px}
  .sw.rm > .face{display:grid;place-items:center}
  .sw .gl{width:16px;height:16px}
  .wedit{display:grid;gap:6px;background:var(--slab2);padding:12px 14px 16px 12px;clip-path:var(--jam-shape-card,${cutPath("br", 14)})}
  .nin{font:var(--disp-w) calc(1.3rem * var(--disp-scale))/calc(1 * var(--disp-lead)) var(--display);text-transform:var(--disp-case);color:var(--fg);background:var(--slab);border:0;border-bottom:3px solid var(--fg);
    padding:10px 10px 8px;min-height:44px;width:100%;border-radius:0;outline:none}
  .nin:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  .kwrap{position:relative;cursor:ew-resize;touch-action:none}
  .kbar{position:relative;height:48px;background:var(--slab)}
  .kbar i{position:absolute;inset:0 auto 0 0;clip-path:var(--jam-shape-strip-end,polygon(0 0,100% 0,calc(100% - 10px) 100%,0 100%))}
  .kbar b{position:absolute;right:12px;top:50%;transform:translateY(-50%);font:var(--disp-w) calc(1.4rem * var(--num-scale))/calc(1 * var(--disp-lead)) var(--num-font);color:var(--fg);padding:3px 6px;background:var(--slab)}
  .bwrap:focus-visible,.hwrap:focus-visible,.mtrack:focus-visible,.kwrap:focus-visible{outline:3px solid var(--focus);outline-offset:2px}`;

class JamLight extends JamBase {
  validate(c) {
    if (!c.entity || !/^light\./.test(c.entity)) throw new Error("jam-light: entity must be a light");
    if (c.whites != null && !Array.isArray(c.whites)) throw new Error("jam-light: whites must be a list of {name, kelvin}");
    if (c.preset_entity != null && !/^(input_)?select\./.test(c.preset_entity)) throw new Error("jam-light: preset_entity must be a select");
    if (c.member_bands != null && c.member_bands !== "full" && c.member_bands !== "corner") throw new Error('jam-light: member_bands must be "full" or "corner"');
    if (c.switch != null && !["corner", "paddle", "toggle"].includes(c.switch)) throw new Error('jam-light: switch must be "corner", "paddle" or "toggle"');
    if (c.wled != null && typeof c.wled !== "boolean") throw new Error("jam-light: wled must be true or false");
    if (c.wled_command != null && !/^[a-z0-9_]+\.[a-z0-9_]+$/.test(c.wled_command)) throw new Error("jam-light: wled_command must be a service like rest_command.wled_json");
    if (c.palette_entity != null && !/^(input_)?select\./.test(c.palette_entity)) throw new Error("jam-light: palette_entity must be a select");
    for (const k of ["speed_entity", "intensity_entity"]) if (c[k] != null && !/^(input_)?number\./.test(c[k])) throw new Error(`jam-light: ${k} must be a number`);
    if (c.segment_entity != null && !/^sensor\.[a-z0-9_]+$/.test(c.segment_entity)) throw new Error("jam-light: segment_entity must be a sensor");
    for (const k of ["wled_effects", "wled_palettes"]) if (c[k] != null && !(Array.isArray(c[k]) && c[k].every(x => typeof x === "string"))) throw new Error(`jam-light: ${k} must be a list of names`);
    if (c.live != null && typeof c.live !== "boolean") throw new Error("jam-light: live must be true or false");
    if (c.live_addon != null && !/^[a-z0-9_-]+$/i.test(String(c.live_addon))) throw new Error("jam-light: live_addon must be an add-on slug like abc123_huey");
  }
  watched() {
    const c = this._config, s = stateObj(this._hass, c.entity);
    const kids = s && Array.isArray(s.attributes.entity_id) ? s.attributes.entity_id : [];
    const w = this._wled();
    return [c.entity, ...kids, c.preset_entity, ...(w ? [w.palette, w.speed, w.intensity, w.preset, this._wlSegId()] : [])].filter(Boolean);
  }
  /* WLED (2026-12-01): null, or {palette, speed, intensity, preset (entity ids or null), cmd: [domain, service], hasCmd}.
     A light on the wled platform (the entity registry) or `wled: true`; `wled: false` turns it off. The siblings are the
     light's device's entities (WLED's translation keys color_palette / speed / intensity / preset, else the entity id's
     ending), config palette_entity / speed_entity / intensity_entity win. */
  _wled() {
    const c = this._config, h = this._hass, ents = (h && h.entities) || {}, e = ents[c.entity];
    if (c.wled === false || !(c.wled === true || (e && e.platform === "wled"))) return null;
    // the device's siblings, looked up once per registry (watched() asks on every hass update)
    let sib = this._wlSib;
    if (!sib || sib.ents !== ents || sib.id !== c.entity) {
      const dev = e && e.device_id, list = dev ? Object.values(ents).filter(x => x && x.device_id === dev && x.entity_id !== c.entity) : [];
      const find = (dom, key) => {
        const own = list.filter(x => String(x.entity_id).startsWith(dom + "."));
        const hit = own.find(x => x.translation_key === key) || own.find(x => !/segment/.test(x.entity_id) && x.entity_id.endsWith("_" + key));
        return hit ? hit.entity_id : null;
      };
      sib = this._wlSib = {ents, id: c.entity, palette: find("select", "color_palette"), speed: find("number", "speed"), intensity: find("number", "intensity"), preset: find("select", "preset")};
    }
    const cmd = String(c.wled_command || WLED_CMD).split("."), svc = h && h.services && h.services[cmd[0]];
    return {palette: c.palette_entity || sib.palette, speed: c.speed_entity || sib.speed, intensity: c.intensity_entity || sib.intensity,
      preset: c.preset_entity || sib.preset, cmd, hasCmd: !!(svc && svc[cmd[1]])};
  }
  /* WLED readback (1.6.1): the sensor that reports the strip's segment 0 (a REST sensor on WLED's /json/state: state = fx,
     attributes col, pal, fx, sx, ix, ...). Config segment_entity, else the sensor whose attributes have an array col and
     numeric pal and fx and whose friendly name starts with the light's ("TV light segment" for "TV light"); else null.
     The lookup scans hass.states once, then again only when the found sensor is gone or, found none, every 10 s. */
  _wlSegId() {
    const c = this._config, h = this._hass, st = (h && h.states) || {};
    if (c.segment_entity) return c.segment_entity;
    const k = this._wlSegK;
    if (k && k.id === c.entity && (k.seg ? !!st[k.seg] : Date.now() - k.t < 10000)) return k.seg;
    const s = st[c.entity], name = String((s && s.attributes.friendly_name) || "").trim().toLowerCase();
    let seg = null;
    if (name) {
      const num = v => v !== null && v !== "" && typeof v !== "boolean" && isFinite(Number(v));
      const fn = id => String(st[id].attributes.friendly_name || "").trim().toLowerCase();
      const hits = Object.keys(st).filter(id => {
        const a = id.startsWith("sensor.") && st[id] && st[id].attributes;
        return !!a && Array.isArray(a.col) && num(a.pal) && num(a.fx) && fn(id).startsWith(name);
      }).sort();
      seg = hits.find(id => fn(id) === name + " segment") || hits[0] || null;
    }
    this._wlSegK = {id: c.entity, seg, t: Date.now()};
    return seg;
  }
  /* The segment as its sensor reports it: {id, col (3 x [r, g, b]) or null, pal, fx, sx, ix} (numbers), frz (1.6.2: true =
     frozen, another app painted the LEDs one by one; col / fx no longer drive them), or null (no sensor, offline, or not
     that shape). */
  _wlSeg() {
    const id = this._wled() ? this._wlSegId() : null, s = id && stateObj(this._hass, id);
    if (!s || ["unavailable", "unknown"].includes(s.state)) return null;
    const a = s.attributes || {}, n = v => (v !== null && v !== "" && typeof v !== "boolean" && isFinite(Number(v)) ? Number(v) : null);
    const col = Array.isArray(a.col) ? a.col.slice(0, 3).map(wledRgb) : [];
    const fx = n(a.fx) ?? n(s.state), pal = n(a.pal);
    if (fx == null || pal == null) return null;
    return {id, col: col.length === 3 && col.every(Boolean) ? col : null, pal, fx, sx: n(a.sx), ix: n(a.ix), frz: a.frz === true || a.frz === "true" || a.frz === 1};
  }
  /* 1.9.2: what was last sent (stops, palette, the still effect) holds until the segment sensor reports those colours or a
     change that is not ours (another app, a preset: its reading differs from the one at the send and from every colour set
     this hold sent); never on a timer. The REST sensor polls every ~10 s: 1.9.1's 6 s hold ended first, a refill showed
     the old stops again and the next pick sent them back to the strip. No readback: held (it is all we know). */
  _wlHold() {
    const hd = this._wlHeld;
    if (!hd) return null;
    const seg = this._wlSeg();
    if (!seg) return hd;
    const got = wledSentKey(seg.col, hd.pal != null ? seg.pal : null, hd.fx != null ? seg.fx : null); // same colours, still animating = not yet
    if (got === wledSentKey(hd.col, hd.pal, hd.fx) || (wledSegKey(seg) !== hd.base && !hd.seen.has(got))) { this._wlHeld = null; return null; } // reported / changed by another
    return hd;
  }
  /* The three gradient stops: what was just sent (held, see _wlHold), else the segment sensor's col (the strip's real
     colours), else colour 1 = the light's own colour while it is on (else the one last sent), 2 and 3 = the ones this
     browser last sent (else the default). */
  _wlStops() {
    const c = this._config, s = stateObj(this._hass, c.entity), kept = wledStops()[c.entity], hd = this._wlHold();
    if (hd) return hd.col.map(x => x.slice()); // what was just sent, until the strip reports it
    const seg = this._wlSeg();
    if (seg && seg.col) return seg.col.map(x => x.slice());
    const st = (Array.isArray(kept) ? kept : []).map(wledRgb), one = s && s.state === "on" ? wledRgb(s.attributes.rgb_color) : null;
    return [one || st[0] || WLED_STOPS_DEFAULT[0], st[1] || WLED_STOPS_DEFAULT[1], st[2] || WLED_STOPS_DEFAULT[2]].map(x => x.slice());
  }
  _wlSetStops(col, pal, fx) {
    const all = wledStops(), prev = this._wlHold(); // still held: the same burst keeps the reading it started from
    all[this._config.entity] = col.map(x => wledRgb(x) || [0, 0, 0]);
    const p = Number.isInteger(pal) ? pal : null, seen = prev ? prev.seen : new Set();
    const f = Number.isInteger(fx) ? fx : null; // null = the send left the effect alone (an animation was running)
    seen.add(wledSentKey(all[this._config.entity], p, f));
    this._wlHeld = {col: all[this._config.entity], pal: p, fx: f, t: Date.now(), base: prev ? prev.base : wledSegKey(this._wlSeg()), seen};
    try { window.localStorage.setItem(WLED_STOPS_KEY, JSON.stringify(all)); } catch (e) { /* kept in memory */ }
  }
  /* One WLED JSON state call through the HA command: segment 0's three colours and palette (index in WLED's list), on the
     still "Palette" effect (fx 65, WLED's id since 0.10: only it shows col + pal as a gradient) spread once across the
     strip: sx 0, ix 112, c1 0, o1 / o2 / o3 false (WLED 16's Shift, Size, Rotation and Animate options; older WLED ignores
     c1 / o1-o3). With a segment sensor: homeassistant.update_entity on it ~500 ms after the last send of a burst. */
  /* 1.10.0: is an animation on the strip? An effect picked here in the last 2.5 s wins (unless a still gradient was sent
     after it), else the segment's fx (as the "Animation running" line reads it), else (no sensor) the light's effect.
     A frozen segment is not animating. */
  _wlAnimating() {
    const still = n => ["solid", "palette"].includes(String(n).toLowerCase());
    const pick = this._wlFx, held = this._wlHeld;
    if (pick && Date.now() - pick.t < 2500 && !(held && held.fx != null && held.t >= pick.t)) return !still(pick.name);
    if (held && held.fx != null && Date.now() - held.t < 2500) return false; // just sent the still gradient
    const seg = this._wlSeg();
    if (seg) return !seg.frz && seg.fx !== 0 && seg.fx !== WLED_STILL.fx;
    const s = stateObj(this._hass, this._config.entity), eff = s && s.state === "on" ? s.attributes.effect : null;
    return !!eff && !still(eff);
  }
  /* 1.10.0: while an animation runs, a colour pick recolours it (colours + a palette that uses them, the effect, speed and
     intensity left alone); still = true (the "Still gradient" key) or no animation: the still Palette effect. */
  _wlSend(col, pal, still) {
    const w = this._wled();
    if (!w || !w.hasCmd) return null;
    const seg = {id: 0, col: col.map(x => wledRgb(x) || [0, 0, 0])};
    if (Number.isInteger(pal) && pal >= 0) seg.pal = pal;
    if (!still && this._wlAnimating()) seg.frz = false;
    else Object.assign(seg, WLED_STILL);
    this._wlSetStops(seg.col, seg.pal, seg.fx); // held until the strip reports it: the pop-up shows what was sent
    this._wlRead();
    return this._call(w.cmd[0], w.cmd[1], {payload: JSON.stringify({seg: [seg]})});
  }
  /* 1.6.2: after an effect / palette / preset picked in the pop-up (those go through HA): when the readback says segment 0
     is frozen (frz true), one {seg: [{id: 0, frz: false}]} through the same JSON command, so the pick shows on the strip. */
  _wlUnfreeze() {
    const w = this._wled(), seg = w && w.hasCmd ? this._wlSeg() : null;
    this._wlRead(); // 1.10.0: a preset may start an animation; the next colour pick must see it
    if (!seg || !seg.frz) return null;
    return this._call(w.cmd[0], w.cmd[1], {payload: JSON.stringify({seg: [{id: 0, frz: false}]})});
  }
  /* homeassistant.update_entity on the segment sensor ~500 ms after the last send of a burst. */
  _wlRead() {
    const sid = this._wlSegId();
    if (sid) {
      clearTimeout(this._wlUpd);
      this._wlUpd = setTimeout(() => {
        this._wlUpd = null;
        const h = this._hass;
        if (h && typeof h.callService === "function") Promise.resolve().then(() => h.callService("homeassistant", "update_entity", {entity_id: sid})).catch(() => { /* the sensor's own poll catches up */ });
      }, 500);
    }
  }
  /* WLED live (1.7.0, see wledHuey): the pop-up asks for the socket (want = the WLED pop-up is open with its strip preview
     and the light is on) on each fill, and drops it on close / off; the card drops it on disconnect. Config live: false =
     never; a non-admin user (hass.user.is_admin false) never asks the supervisor. One socket per opening: on a close it
     reconnects after 1, 2, 5, 10, 10 s (5 tries, then the still preview until the next opening); an error not_wled /
     unknown_entity ends it at once, unreachable (the strip is down) only clears the frame (the socket stays open, frames
     resume). The LED count is each frame's own (leds.length / 6: a resized segment sends no new hello).
     _wlL = {tries, ws, hex (the last frame, "RRGGBB..." or null), n, ...}. A frame repaints through _wlLiveDraw (set by the look's strip preview), at once or, with reduced motion, at most once a second; no frame
     for 7 s (keep-alive <= 5 s) or {t: off} = the still preview again. */
  _wlLiveSync(want) {
    const c = this._config, h = this._hass;
    want = !!want && !!c && c.live !== false && typeof WebSocket === "function" && !!h && typeof h.callWS === "function" && !(h.user && h.user.is_admin === false);
    if (want && !this._wlL) {
      const L = this._wlL = {tries: 0, ws: null, hex: null, n: 0, pd: 0};
      wledIngressKeep(this, true);
      this._wlLiveGo(L);
    } else if (!want && this._wlL) this._wlLiveStop();
  }
  /* The last live frame ("RRGGBB" per LED) while frames arrive, else null. */
  _wlLiveLeds() { const L = this._wlL; return L && L.hex ? L.hex : null; }
  async _wlLiveGo(L) {
    const h = this._hass, c = this._config;
    let addon = null, ok = false;
    try { addon = await wledHuey(h, c.live_addon); if (addon) ok = !!(await wledIngress(h)); } catch (e) { ok = false; }
    if (this._wlL !== L) return; // closed meanwhile
    if (!addon || !ok) { L.done = true; return; } // no Huey / not allowed: the still preview, quietly
    let ws;
    try { ws = new WebSocket(wledLiveUrl(addon.ingress, c.entity)); } catch (e) { this._wlLiveRetry(L); return; }
    L.ws = ws; L.opened = false; L.fatal = false;
    ws.onopen = () => { L.opened = true; };
    ws.onmessage = ev => { if (this._wlL === L && L.ws === ws) this._wlLiveMsg(L, ev.data); };
    ws.onerror = () => { /* onclose follows */ };
    ws.onclose = () => {
      if (this._wlL !== L || L.ws !== ws) return;
      L.ws = null;
      if (!L.opened) WLED_ING.t = 0; // never opened: perhaps the session lapsed, validate it before the next try
      this._wlLiveClear(L);
      if (L.fatal) L.done = true; else this._wlLiveRetry(L);
    };
  }
  _wlLiveRetry(L) {
    if (this._wlL !== L || L.tries >= WLED_LIVE_TRIES) { L.done = true; return; }
    const ms = WLED_LIVE_BACKOFF[Math.min(L.tries, WLED_LIVE_BACKOFF.length - 1)];
    L.tries++;
    L.rt = setTimeout(() => { L.rt = null; if (this._wlL === L) this._wlLiveGo(L); }, ms);
  }
  _wlLiveMsg(L, data) {
    let m = null;
    try { m = JSON.parse(data); } catch (e) { return; }
    if (!m || typeof m !== "object") return;
    if (m.t === "hello") L.n = Math.max(0, Math.round(Number(m.n)) || 0);
    else if (m.t === "frame") {
      const x = typeof m.leds === "string" ? m.leds : "";
      if (x.length < 6 || !/^[0-9a-fA-F]+$/.test(x)) return;
      L.hex = x.slice(0, x.length - (x.length % 6)).toUpperCase();
      clearTimeout(L.st); L.st = setTimeout(() => { if (this._wlL === L) this._wlLiveClear(L); }, WLED_LIVE_STALE);
      this._wlLivePaint(L);
    } else if (m.t === "off") this._wlLiveClear(L);
    else if (m.t === "error") {
      // unreachable (the strip is down): no live data yet, the socket stays open and frames resume when it is back;
      // not_wled / unknown_entity: closed for good (this opening)
      this._wlLiveClear(L);
      if (m.code !== "not_wled" && m.code !== "unknown_entity") return;
      L.fatal = true;
      const ws = L.ws;
      if (ws && ws.readyState === 1) try { ws.close(); } catch (e) { /* closed already */ }
    }
  }
  /* Paint the last frame: at once, or with reduced motion at most once a second (the latest frame then). */
  _wlLivePaint(L) {
    if (L.pt) return;
    const wait = motionOn() ? 0 : L.pd + 1000 - Date.now();
    if (wait > 0) { L.pt = setTimeout(() => { L.pt = null; if (this._wlL === L) this._wlLivePaint(L); }, wait); return; }
    L.pd = Date.now();
    if (this._wlLiveDraw) this._wlLiveDraw();
  }
  /* No live frame (off, stale, closed): the still preview again. */
  _wlLiveClear(L) {
    clearTimeout(L.st); clearTimeout(L.pt); L.st = L.pt = null;
    if (L.hex == null) return;
    L.hex = null;
    if (this._wlLiveDraw) this._wlLiveDraw();
  }
  _wlLiveStop() {
    const L = this._wlL;
    if (!L) return;
    this._wlL = null;
    wledIngressKeep(this, false);
    clearTimeout(L.st); clearTimeout(L.pt); clearTimeout(L.rt);
    const ws = L.ws;
    L.ws = null;
    if (ws) {
      ws.onmessage = ws.onclose = null;
      // closing a socket still connecting logs an error in Chromium: let it open, then close it
      if (ws.readyState === 0) ws.onopen = () => { try { ws.close(); } catch (e) { /* gone */ } };
      else try { ws.close(); } catch (e) { /* closed already */ }
    }
    if (L.hex != null && this._wlLiveDraw) this._wlLiveDraw();
  }
  /* Detached mid-press or mid-drag (view switch): no pointerup will come, so drop the press (hold timer, drag flags);
     otherwise every later render would wait for a drag end. The deferred render runs on re-attach. */
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._sheet) this._sheet.close({silent: true});
    this._wlLiveSync(false); // 1.7.0: the live strip socket closes with the card
    clearTimeout(this._holdT); this._holdT = null;
    for (const n of this.shadowRoot.querySelectorAll(".pressing")) n.classList.remove("pressing");
    if (this._drag || this._sdrag) { this._drag = this._sdrag = false; this._pending = true; }
  }
  /* A face in the accent token can only be shaded once the card is in the page (resolveRgb): render again on attach. */
  connectedCallback() {
    super.connectedCallback();
    if (this._pending || this._accWait) { this._pending = false; this._render(false); }
  }
  _name() { return this._config.name || friendly(this._hass, this._config.entity); }
  _memberIds(s) { const ids = s && s.attributes.entity_id; return Array.isArray(ids) ? ids : []; }
  /* Group member selection (pop-up, 2026-12-01): which members the brightness, whites / kelvin and colour controls act on.
     _sel = null (every member) or a Set of member ids; the pop-up resets it to null each time it opens (never saved). */
  _selReset() { this._sel = null; }
  _selIds(s) { const ids = this._memberIds(s); return this._sel ? ids.filter(id => this._sel.has(id)) : ids.slice(); }
  _selToggle(id, s) {
    const ids = this._memberIds(s), cur = new Set(this._selIds(s));
    if (cur.has(id)) cur.delete(id); else cur.add(id);
    this._sel = ids.every(x => cur.has(x)) ? null : cur;
  }
  /* Service target: the light itself (a single light, or a group with every member selected), the selected member ids
     (a list, one call) for a subset, null with nothing selected. */
  _target(s) {
    const ids = this._memberIds(s);
    if (!ids.length) return this._config.entity;
    const sel = this._selIds(s);
    if (!sel.length) return null;
    return sel.length === ids.length ? this._config.entity : sel;
  }
  /* The states the pop-up reads its values from: the selected members hass knows (a group), else the light itself. */
  _selStates(s) {
    if (!this._memberIds(s).length) return s ? [s] : [];
    const got = this._selIds(s).map(id => stateObj(this._hass, id)).filter(Boolean);
    return got.length ? got : this._sel ? [] : [s];
  }
  /* Colour modes of the selection: the selected members' own supported_color_modes where hass has them (a group may report
     modes its members do not have), else the group's. Nothing selected: every member's (the dimmed controls stay put). */
  _selModes(s) {
    const ids = this._memberIds(s);
    if (!ids.length) return lightModes(s);
    const sel = this._selIds(s);
    const known = (sel.length ? sel : ids).map(id => lightModes(stateObj(this._hass, id))).filter(m => m.length);
    return known.length ? [...new Set([].concat(...known))] : lightModes(s);
  }
  /* Brightness of the selection: the average of the selected members that are on (0 when none is). */
  _selPct(s) {
    const on = this._selStates(s).filter(m => m && m.state === "on");
    return on.length ? Math.round(on.reduce((t, m) => t + lightPct(m), 0) / on.length) : 0;
  }
  /* Sub line. card: "K of N on" while only some members are on; else "Group · N lights" (1.9.1: lights, as the pop-up says). */
  _sub(s, card) {
    const ids = this._memberIds(s);
    if (ids.length) {
      const k = ids.filter(id => { const m = stateObj(this._hass, id); return m && m.state === "on"; }).length;
      if (card && s.state === "on" && k > 0 && k < ids.length) return `${k} of ${ids.length} on`;
      return `Group · ${ids.length} ${ids.length === 1 ? "light" : "lights"}`;
    }
    return this._config.preset_entity || this._wled() ? "WLED" : "";
  }
  _area() {
    const h = this._hass, e = h && h.entities && h.entities[this._config.entity];
    let a = e && e.area_id;
    if (!a && e && e.device_id && h.devices && h.devices[e.device_id]) a = h.devices[e.device_id].area_id;
    return a && h.areas && h.areas[a] ? h.areas[a].name : "";
  }
  /* Fill colour [css, text css] for a light state: its hue at full value (fullRgb: WLED's brightness-scaled rgb_color
     [51,20,0] paints [255,100,0]); ink/paper text chosen on that scaled colour. The accent when it is on without a colour. */
  _paint(s) {
    const rgb = fullRgb(lightRgb(s));
    return rgb ? [rgbCss(rgb), inkOn(rgb, textColors(this._body))] : ["var(--acc)", "var(--acc-fg)"];
  }
  /* Card face [r,g,b] of an ON light, or null when it only has the accent token and that cannot be resolved yet.
     Group: the average of the members that are on (each at full value); members without a colour count as the group's
     own colour. */
  _faceRgb(s) {
    const own = fullRgb(lightRgb(s)), ids = this._memberIds(s);
    if (ids.length) {
      const cols = [];
      for (const id of ids) {
        const m = stateObj(this._hass, id);
        if (m && m.state === "on") { const c = fullRgb(lightRgb(m)) || own; if (c) cols.push(c); }
      }
      if (cols.length) return [0, 1, 2].map(i => Math.round(cols.reduce((t, c) => t + c[i], 0) / cols.length));
    }
    if (own) return own;
    return resolveRgb(this._body, "var(--acc)");
  }
  css() { return POWER_CSS + `
    .lc{height:100%;min-height:96px;-webkit-user-select:none;user-select:none}
    .lc > .face{--p-t:0px;--p-r:0px;--p-b:0px;--p-l:0px;overflow:hidden}
    .lc.on > .face{background:var(--lc);color:var(--lc-fg)}
    .lc.dead > .face{color:var(--dim)}
    .tap{position:relative;height:100%;min-height:96px;padding:12px calc(var(--bw,46px) + 8px) 18px 14px;display:flex;flex-direction:column;
      justify-content:space-between;gap:4px;touch-action:pan-y;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent}
    .lc.dead .tap{cursor:default}
    .top{display:grid;gap:5px;justify-items:start;min-width:0}
    .nm{display:flex;align-items:center;gap:6px;font:var(--disp-w) calc(24px * var(--disp-scale))/calc(1 * var(--disp-lead)) var(--display);text-transform:var(--disp-case);overflow-wrap:anywhere;margin:0;max-width:100%}
    .nm ha-icon{--mdc-icon-size:20px;flex:none}
    .sub{font:var(--lbl-w) 12px/1 var(--body);letter-spacing:calc(.14em * var(--lbl-track));text-transform:var(--lbl-case);color:var(--dim)}
    .lc.on .sub{color:inherit}
    .pct{font:var(--disp-w) calc(26px * var(--num-scale))/calc(1 * var(--disp-lead)) var(--num-font);align-self:flex-start}
    .pct small{font-size:calc(15px * var(--num-scale));text-transform:var(--disp-case)}
    .lc.dead .pct small{color:var(--alert-text)}
    /* Contrast fallback (ROUND3): neither ink nor paper reaches 4.5:1 on the face -> ink label plates. */
    .lc.on.plate .top{margin:-12px 0 0 -14px;padding:10px 18px 10px 14px;background:${LIGHT_PLATE};color:${LIGHT_PLATE_FG};
      clip-path:var(--jam-shape-plate,polygon(0 0,100% 0,calc(100% - 12px) 100%,0 100%))}
    .lc.on.plate .pct{margin-left:-8px;padding:4px 8px;background:${LIGHT_PLATE};color:${LIGHT_PLATE_FG}}
    .bs{position:absolute;left:0;right:0;bottom:0;height:10px;background:var(--lc-deep,rgba(0,0,0,.3));pointer-events:none}
    .bs i{position:absolute;inset:0 auto 0 0;background:var(--lc-mid,currentColor);clip-path:var(--jam-shape-strip-end,polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%))}
    .lc:not(.on) .bs{display:none}
    /* Ink gaps (3px on the left edge, 2px between bands) keep a band readable when its colour equals the face. */
    .bands{position:absolute;right:0;top:0;bottom:10px;width:var(--bw);display:flex;gap:2px;padding-left:3px;background:var(--ink);pointer-events:none}
    .bands.corner{top:46px}
    .bands i{flex:1;display:block}
    .lc:not(.on) .bands{display:none}
    .tap:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}
    /* size: kiosk (opt-in): a big block for kiosk sheets, nothing under 18px. */
    .lc.kiosk,.lc.kiosk .tap{min-height:150px}
    .lc.kiosk .tap{padding:18px calc(var(--bw,64px) + 14px) 26px 20px}
    .lc.kiosk .nm{font-size:max(18px,calc(36px * var(--disp-scale)));gap:10px}
    .lc.kiosk .nm ha-icon{--mdc-icon-size:30px}
    .lc.kiosk .sub{font-size:18px}
    .lc.kiosk .pct{font-size:max(18px,calc(52px * var(--num-scale)))}
    .lc.kiosk .pct small{font-size:max(18px,calc(26px * var(--num-scale)))}
    .lc.kiosk .bs{height:14px}
    .lc.kiosk .bands{bottom:14px}
    /* switch: paddle (opt-in). Layout rules are .lc.pdl-scoped so they win over a pack's .lc rules (tap padding, strip
       position, Braun's toggle gap). --pdw = paddle width, --pdi = its inset from the face edge. */
    .lc.pdl{--pdw:64px;--pdi:8px}
    .lc.pdl .tap{padding-right:calc(var(--pdw) + var(--pdi) * 2)}
    .lc.pdl .top::before{content:none}
    .lc.pdl .bs{right:calc(var(--pdw) + var(--pdi) * 2)}
    .lc.pdl.pon .bs{display:block;background:var(--slab2)}
    .lc.pdl.pon .bs i{background:var(--lc)}
    /* The rocker: one object in two positions. Flat tones set per mode by render: --pd-up (raised half, catches light),
       --pd-in (pressed half, flatter: >= 3.2:1 against --pd-up), --pd-edge (the raised half's thin shading edge at the
       pivot), --pd-rim. Symbols are --fg on both halves in every state. ON = the I half pressed, OFF = the O half
       pressed: the same geometry flipped. The only colour difference: a thin band of the lamp's colour on the pressed I half. */
    .paddle{position:absolute;top:var(--pdi);right:var(--pdi);bottom:var(--pdi);width:var(--pdw);z-index:2;box-sizing:border-box;display:grid;
      grid-template-rows:1fr 1fr;overflow:hidden;background:var(--pd-up,var(--slab));border:1.5px solid var(--pd-rim,var(--line));
      border-radius:var(--jam-radius-poster,0px);--pd-sym:18px;--pd-sw:4;--pd-ew:3px;--pd-band:3px;transform-origin:50% 50%}
    .paddle i{position:relative;display:flex;align-items:center;justify-content:center;font-style:normal;min-width:0;
      background:var(--pd-up,var(--slab));color:var(--fg)}
    .paddle .pd-off{border-top:1px solid var(--pd-rim,var(--line))}
    /* the IEC symbols: 24-unit viewBox, stroke in those units (4 = 3px at 18px), flat ends; same size and weight in every state */
    .paddle svg{display:block;flex:none;width:var(--pd-sym);height:var(--pd-sym);overflow:visible}
    .paddle svg *{fill:none;stroke:currentColor;stroke-width:var(--pd-sw);stroke-linecap:butt}
    /* pressed half: the flatter tone */
    .paddle[aria-pressed=true] .pd-on,.paddle[aria-pressed=false] .pd-off{background:var(--pd-in,var(--slab2))}
    /* raised half: a thin shading edge on its pivot side */
    .paddle[aria-pressed=true] .pd-off{box-shadow:inset 0 var(--pd-ew) 0 var(--pd-edge,var(--line))}
    .paddle[aria-pressed=false] .pd-on{box-shadow:inset 0 calc(var(--pd-ew) * -1) 0 var(--pd-edge,var(--line))}
    /* on: the lamp's colour as a thin band along the pressed I half's outer edge */
    .paddle[aria-pressed=true] .pd-on{box-shadow:inset 0 var(--pd-band) 0 var(--lc)}
    .paddle:disabled{cursor:default;background:transparent;border:1.5px dashed var(--dim)}
    .paddle:disabled i{background:transparent;color:var(--dim)}
    .paddle:disabled .pd-off{border-top:1px dashed var(--dim)}
    .paddle:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
    /* a real on/off change rocks the paddle once (transform only, ~150 ms): towards the newly pressed half, then flat */
    @keyframes jam-pd-rock-on{0%{transform:perspective(240px) rotateX(-9deg)}55%{transform:perspective(240px) rotateX(9deg)}100%{transform:none}}
    @keyframes jam-pd-rock-off{0%{transform:perspective(240px) rotateX(9deg)}55%{transform:perspective(240px) rotateX(-9deg)}100%{transform:none}}
    .paddle.rock-on{animation:jam-pd-rock-on calc(150ms * var(--dur,1)) var(--jam-ease-3,steps(3,end))}
    .paddle.rock-off{animation:jam-pd-rock-off calc(150ms * var(--dur,1)) var(--jam-ease-3,steps(3,end))}
    /* switch: toggle (opt-in): the small switch top-right, the name and number keep clear of it. */
    .lc.tgl .tap{padding-right:72px}
    .lc.tgl > .face > .jsw{position:absolute;top:12px;right:12px;z-index:2}
    .lc.kiosk.tgl .tap{padding-right:100px}
    .lc.kiosk.tgl > .face > .jsw{top:18px;right:18px;--w:66px;--h:40px;--p:4px}
    .lc.kiosk.pdl{--pdw:96px;--pdi:12px}
    .lc.kiosk .paddle{--pd-sym:34px;--pd-sw:3.2;--pd-ew:4px;--pd-band:5px} /* kiosk: a 34px symbol, ~4.5px stroke (read at 3 m) */
    @supports selector(:has(a)){
      .tap:focus-visible{outline:none}
      .lc:has(.tap:focus-visible){outline:3px solid var(--focus);outline-offset:2px}
    }`; }
  _render(force) {
    // A hass update mid-drag would rebuild the card/sheet under the pointer; render once the drag ends instead.
    if ((this._drag || this._sdrag) && !force) { this._pending = true; return; }
    super._render(force);
  }
  _endDrag() {
    this._drag = false; this._sdrag = false;
    if (this._pending) { this._pending = false; this._render(false); }
  }
  _call(domain, service, data) { jamCall(this, this._hass, domain, service, data); }
  _setPct(id, v) {
    if (v > 0) this._call("light", "turn_on", {entity_id: id, brightness_pct: v});
    else this._call("light", "turn_off", {entity_id: id});
  }

  /* ---------- card ---------- */
  render(b) {
    const c = this._config, h = this._hass, s = stateObj(h, c.entity);
    const dead = !s || UNAVAILABLE.has(s.state), on = !!s && s.state === "on", pct = lightPct(s), name = this._name();
    // switch: paddle (opt-in): root classes pon / poff, so the looks' lit-face rules (.lc.on) never paint the face.
    const pdl = c.switch === "paddle", [ON, OFF] = pdl ? ["pon", "poff"] : ["on", "off"];
    const {root, face} = this.paper(c.entity, {cls: "lc " + (dead ? "dead" : on ? ON : OFF) + (c.size === "kiosk" ? " kiosk" : "") + (pdl ? " pdl" : ""), face: dead ? "unavail" : ""});
    b.append(root); // in the page first, so an accent face can be resolved to rgb
    jamState(this, dead ? "offline" : on ? "on" : "off");
    // Face colour: computed for the off state too, so a drag preview from off shows the light's colour.
    const rgb = dead ? null : this._faceRgb(s);
    this._accWait = !dead && !rgb;
    let fill = "var(--acc)", corner = null;
    const tc = textColors(b); // the look's dark / light text (R4)
    if (rgb) {
      const t = textOn(rgb, tc);
      fill = rgbCss(rgb);
      root.style.setProperty("--lc", fill); root.style.setProperty("--lc-fg", t.fg);
      root.style.setProperty("--lc-mid", rgbCss(shade(rgb, 1))); root.style.setProperty("--lc-deep", rgbCss(shade(rgb, 2)));
      if (t.plate && !pdl) root.classList.add("plate");
      // Look hook (R10): the light's colour as text on the plain card face when it reads (>= 4.5:1), else the text colour.
      // Poster never reads it; a look whose on-face stays the card face (Olympia) colours the big number with it.
      let slab = null; try { slab = parseRgb(getComputedStyle(b).getPropertyValue("--slab").trim()); } catch (e) { /* not in a page */ }
      root.style.setProperty("--lc-num", slab && contrastRatio(rgb, slab) >= 4.5 ? fill : "var(--fg)");
      corner = rgb;
    } else { root.style.setProperty("--lc", "var(--acc)"); root.style.setProperty("--lc-fg", "var(--acc-fg)"); }
    // Wash (0.3.5): on a real on/off change (not the first render, not a plain update) the colour wipes in across the
    // card in 3 steps (a slab cover retreats to the right), or wipes out in 2 (the old colour retreats to the left).
    const was = this._prevOn, wasFill = this._prevFill;
    this._prevOn = dead ? null : on; this._prevFill = fill;
    const rock = pdl && was != null && !dead && was !== on && motionOn(); // the paddle rocks once on a real change
    if (was != null && !dead && was !== on && motionOn() && !pdl) { // the paddle face never changes colour: no wash
      const w = el("div", "jam-wash " + (on ? "in" : "out"));
      w.setAttribute("aria-hidden", "true"); w.style.background = on ? "var(--slab)" : wasFill;
      face.append(w);
    }
    const tap = el("div", "tap"), top = el("div", "top"), nm = el("h3", "nm");
    const ic = icon(c.icon); if (ic) nm.append(ic);
    nm.append(document.createTextNode(name));
    top.append(nm);
    const sub = this._sub(s, true); if (sub) top.append(el("div", "sub", sub));
    const num = el("div", "pct num");
    const bs = el("div", "bs"), bi = el("i"); bs.append(bi); bs.setAttribute("aria-hidden", "true");
    let pad = null; // the paddle (switch: paddle), created below; show() keeps its state in step with a drag preview
    const show = (v, isOn) => {
      num.textContent = "";
      if (pad && !dead) this._padState(pad, isOn ? "On" : "Off");
      if (dead) num.append(el("small", null, s ? OFFLINE : "Missing"));
      else if (isOn) num.append(document.createTextNode(String(v)), el("small", null, "%"));
      else num.append(el("small", null, "Off"));
      bi.style.width = (isOn ? v : 0) + "%"; bi.style.setProperty("--lv", (isOn ? v : 0) / 100); // level 0..1 (R10 look hook)
      tap.setAttribute("aria-label", `${name}: ${dead ? "offline" : isOn ? v + "%" : "off"}`);
    };
    if (pdl) pad = this._paddle(b, root, {name, dead});
    show(pct, on);
    tap.append(top, num);
    tap.tabIndex = dead ? -1 : 0; tap.setAttribute("role", "button");
    tap.setAttribute("aria-haspopup", "dialog");
    if (dead) tap.setAttribute("aria-disabled", "true");
    face.append(tap, bs);
    // Group member bands (ROUND3): one vertical band per member, off members slab2.
    const ids = this._memberIds(s), full = (c.member_bands || "full") === "full";
    if (ids.length && !dead && !pdl) {
      const bands = el("div", "bands " + (full ? "full" : "corner")); bands.setAttribute("aria-hidden", "true");
      for (const id of ids) {
        const m = stateObj(h, id), mo = !!m && m.state === "on", mc = mo ? fullRgb(lightRgb(m)) || rgb : null;
        const bd = el("i"); bd.style.background = mc ? rgbCss(mc) : "var(--slab2)"; bands.append(bd);
      }
      face.append(bands);
      if (on) root.style.setProperty("--bw", full ? `max(46px, min(${16 * ids.length}px, 40%))` : "46px");
    }
    let [pbg, pfg] = cornerColors(on ? corner : null, null, tc);
    if (on && ids.length && full) { pbg = "var(--ink)"; pfg = "var(--ink-fg)"; } // V2: ink corner on top of the bands
    // switch: toggle (2026-11-06, opt-in): the small channel-reveal switch (core jamSwitch) top-right instead of the corner.
    if (c.switch === "toggle") {
      root.classList.add("tgl");
      face.append(jamSwitch({on, label: `${name} power`, kind: "plug", accent: c.switch_accent, offline: dead, onToggle: () => this._power()}));
    } else face.append(pad || powerCorner({name, on, disabled: dead, bg: pbg, fg: pfg, onClick: () => this._power(), ctx: this}));
    if (rock && pad) oneShot(pad, on ? "rock-on" : "rock-off");
    if (!dead) this._gestures(tap, root, {on, pct, show, dims: lightDims(s), cls: [ON, OFF]});
    if (this._sheet && this._sheet.isOpen()) this._fillSheet();
  }
  /* The ON/OFF rocker (switch: paddle): a real <button aria-pressed>, the power toggle. Tones from the look: base = the
     card face (--slab), lift = --fg mixed into it until it stands >= 3.2:1 off the face (the least mix that does, so the
     --fg symbols keep the most contrast on it). Light mode: raised = base, pressed = lift (darker); dark mode: raised =
     lift (lighter), pressed = base. Edge = halfway; rim = lift. */
  _paddle(b, root, {name, dead}) {
    const cs = getComputedStyle(b), rgbOf = n => parseRgb(cs.getPropertyValue(n).trim()) || resolveRgb(b, `var(${n})`);
    const slab = rgbOf("--slab"), fg = rgbOf("--fg"), md = jamMode(b), day = md ? md === "day" : !!slab && luminance(slab) > .35;
    root.dataset.pd = day ? "day" : "night";
    if (slab && fg) {
      const mix = (x, y, t) => x.map((v, i) => Math.round(v * t + y[i] * (1 - t)));
      let t = .3, lift = mix(fg, slab, t);
      while (contrastRatio(lift, slab) < 3.2 && t < .85) { t += .05; lift = mix(fg, slab, t); }
      const up = day ? slab : lift, inn = day ? lift : slab, set = (k, c) => root.style.setProperty(k, rgbCss(c));
      set("--pd-up", up); set("--pd-in", inn); set("--pd-edge", mix(up, inn, .5)); set("--pd-rim", lift);
    }
    const pad = el("button", "paddle"); pad.type = "button";
    pad.dataset.key = "power"; pad.disabled = !!dead; pad.dataset.name = name;
    // IEC 60417 symbols as SVG: 5007 "On" = a vertical bar, 5008 "Off" = a hollow circle (no font glyphs, no words).
    const NS = "http://www.w3.org/2000/svg", sym = (tag, attrs) => {
      const svg = document.createElementNS(NS, "svg"), e = document.createElementNS(NS, tag);
      svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      svg.append(e); return svg;
    };
    const a = el("i", "pd-on"), o = el("i", "pd-off");
    a.append(sym("line", {x1: 12, y1: 2, x2: 12, y2: 22})); o.append(sym("circle", {cx: 12, cy: 12, r: 9}));
    a.setAttribute("aria-hidden", "true"); o.setAttribute("aria-hidden", "true");
    pad.append(a, o);
    if (dead) this._padState(pad, "Offline");
    pad.addEventListener("click", e => { e.stopPropagation(); this._power(); });
    pad.addEventListener("pointerdown", e => e.stopPropagation()); // never the card's own gestures (print, hold, drag)
    return pad;
  }
  /* The paddle's state in words (no visible words on it): aria-pressed, aria-label "<name> power, On|Off|Offline", title. */
  _padState(pad, word) {
    if (word !== "Offline") pad.setAttribute("aria-pressed", word === "On" ? "true" : "false");
    pad.setAttribute("aria-label", `${pad.dataset.name} power, ${word}`); pad.title = word;
  }
  _tap() {
    if (this._config.tap_action) runAction(this, this._hass, this._config.tap_action, this._config.entity);
    else this._openSheet();
  }
  _hold() {
    if (this._config.hold_action) runAction(this, this._hass, this._config.hold_action, this._config.entity);
    else this._openSheet();
  }
  _power() {
    const s = stateObj(this._hass, this._config.entity);
    if (!s || UNAVAILABLE.has(s.state)) return;
    this._call("light", s.state === "on" ? "turn_off" : "turn_on", {entity_id: this._config.entity});
  }
  _gestures(tap, root, st0) {
    const c = this._config;
    let p = null; // current press: {x, y, mode: press|drag|scroll, held, v, timer}
    // A drag preview already shows the colour: the state update that follows must not wash it in again.
    const [ON, OFF] = st0.cls || ["on", "off"];
    const preview = v => { root.classList.add(ON); root.classList.remove(OFF); st0.show(v, true); this._prevOn = true; };
    const revert = () => { root.classList.toggle(ON, st0.on); root.classList.toggle(OFF, !st0.on); st0.show(st0.pct, st0.on); this._prevOn = st0.on; };
    const unpress = () => root.classList.remove("pressing");
    tap.addEventListener("contextmenu", e => e.preventDefault());
    tap.addEventListener("pointerdown", e => {
      if (e.button || (p && p.mode === "drag")) return;
      p = {x: e.clientX, y: e.clientY, mode: "press", held: false, v: null};
      root.classList.add("pressing"); // print (core CSS); dropped when the press turns into a drag or scroll
      try { tap.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
      const me = p;
      clearTimeout(this._holdT);
      p.timer = this._holdT = setTimeout(() => { this._holdT = null; if (p === me && me.mode === "press" && this.isConnected) { me.held = true; this._hold(); } }, 500);
    });
    tap.addEventListener("pointermove", e => {
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (p.mode === "press" && !p.held) {
        if (st0.dims && Math.abs(dx) > 7 && Math.abs(dx) >= Math.abs(dy)) { p.mode = "drag"; clearTimeout(p.timer); this._drag = true; unpress(); }
        else if (Math.abs(dy) > 7 || Math.abs(dx) > 7) { p.mode = "scroll"; clearTimeout(p.timer); unpress(); }
      }
      if (p.mode === "drag") {
        const r = root.getBoundingClientRect();
        p.v = clampN(Math.round(((e.clientX - r.left) / r.width) * 100), 1, 100);
        preview(p.v);
      }
    });
    tap.addEventListener("pointerup", () => {
      unpress();
      if (!p) return;
      const q = p; p = null; clearTimeout(q.timer);
      if (q.mode === "drag") { if (q.v != null) this._setPct(c.entity, q.v); this._endDrag(); }
      else if (q.mode === "press" && !q.held) this._tap();
    });
    tap.addEventListener("pointercancel", () => {
      unpress();
      if (!p) return;
      const q = p; p = null; clearTimeout(q.timer);
      if (q.mode === "drag") { revert(); this._endDrag(); }
    });
    // A click without a pointer press (assistive tech activation, element.click()) = tap.
    tap.addEventListener("click", e => { if (e.detail === 0 && !p) this._tap(); });
    tap.addEventListener("keydown", e => {
      if (e.target !== tap) return;
      if (e.key === "p" || e.key === "P" || (e.key === "Enter" && e.shiftKey)) { e.preventDefault(); if (!e.repeat) this._power(); return; }
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) this._tap(); return; }
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && st0.dims) {
        e.preventDefault();
        const cur = st0.on ? st0.pct : 0, v = clampN(cur + (e.key === "ArrowRight" ? 10 : -10), 1, 100);
        st0.pct = v; st0.on = true; preview(v);
        this._setPct(c.entity, v);
      }
    });
  }

  /* ---------- pop-up ---------- */
  _openSheet() {
    if (this._sheet && this._sheet.isOpen()) return;
    const c = this._config, s = stateObj(this._hass, c.entity);
    if (!s || UNAVAILABLE.has(s.state)) return;
    const [fill] = this._paint(s), acc = this._body ? getComputedStyle(this._body).getPropertyValue("--acc").trim() : "";
    const kicker = [c.kicker || this._area(), this._sub(s)].filter(Boolean).join(" · ") || "Light";
    // Edit key (round 3): only when the pop-up shows something editable (the whites or your colours).
    let edit = null;
    if (this._hasWhites(s) || this._hasColors(s)) {
      edit = cutKey("Edit", "jam-light|edit", "edit", "chip");
      edit.dataset.k = "edit"; edit.setAttribute("aria-pressed", "false");
      edit.onclick = () => { this._edit = !this._edit; this._editW = null; this._wDraft = null; this._fillSheet(); };
    }
    this._edit = false; this._editW = null; this._wDraft = null; this._editKey = edit;
    this._sheet = openSheet({from: this, title: this._name(), kicker, accent: acc || null, flash: fill === "var(--acc)" ? (acc || null) : fill,
      rule: false, cls: "lsheet", css: LIGHT_SHEET_CSS, headerActions: edit ? [edit] : [],
      onClose: () => { this._sheet = null; this._sdrag = false; this._edit = false; this._editW = null; this._wDraft = null; this._editKey = null; }});
    this._fillSheet();
    this._loadColors();
  }
  _hasWhites(s) {
    const c = this._config;
    return !c.preset_entity && !!(c.show_color_temp ?? this._selModes(s).includes("color_temp"));
  }
  _hasColors(s) { const c = this._config; return !!(c.show_color ?? lightModes(s).some(m => COLOR_MODES.includes(m))); }
  /* Per-user data (frontend/get_user_data): jam_colors (saved colours) and jam_whites (edited whites), loaded once per page. */
  _loadColors(again) {
    if ((LIGHT_COLORS !== null && !again) || LIGHT_COLORS_LOAD) return;
    const h = this._hass;
    if (!h || typeof h.callWS !== "function") { LIGHT_COLORS = []; LIGHT_WHITES_SAVED = LIGHT_WHITES_SAVED || {}; WLED_LOOKS = WLED_LOOKS || {}; WLED_MINE = WLED_MINE || []; return; }
    const get = key => Promise.resolve().then(() => h.callWS({type: "frontend/get_user_data", key})).then(r => r && r.value, () => undefined); // undefined = the read failed
    LIGHT_COLORS_LOAD = Promise.all([get("jam_colors"), get("jam_whites"), get("jam_wled_looks"), get("jam_wled_palettes")])
      .then(([v, w, looks, pals]) => {
        // after a failed read the list stays as it was (null = unknown: nothing is saved over the stored one)
        if (looks !== undefined) WLED_LOOKS = looks && typeof looks === "object" && !Array.isArray(looks) ? looks : {};
        if (pals !== undefined) WLED_MINE = Array.isArray(pals) ? pals.filter(p => p && Array.isArray(p.col) && p.col.length === 3) : [];
        LIGHT_COLORS = Array.isArray(v) ? v.filter(x => Array.isArray(x) && x.length >= 3).slice(-12) : [];
        // Whites edited before the load finished stay (they were saved over the stored map).
        LIGHT_WHITES_SAVED = Object.assign(w && typeof w === "object" && !Array.isArray(w) ? w : {}, LIGHT_WHITES_SAVED || {});
      })
      .catch(() => { LIGHT_COLORS = LIGHT_COLORS || []; LIGHT_WHITES_SAVED = LIGHT_WHITES_SAVED || {}; })
      .then(() => { LIGHT_COLORS_LOAD = null; if (this._sheet && this._sheet.isOpen()) this._fillSheet(); });
  }
  _storeUser(key, value) {
    const h = this._hass;
    if (!h || typeof h.callWS !== "function") return;
    try { Promise.resolve(h.callWS({type: "frontend/set_user_data", key, value})).catch(() => { /* kept in memory */ }); }
    catch (e) { /* kept in memory */ }
  }
  _saveColor(rgb) {
    const list = (LIGHT_COLORS || []).filter(x => rgbDist(x, rgb) > 6);
    list.push(rgb.slice(0, 3).map(v => Math.round(Number(v)))); LIGHT_COLORS = list.slice(-12);
    this._storeUser("jam_colors", LIGHT_COLORS);
    this._fillSheet();
  }
  _removeColor(i) {
    LIGHT_COLORS = (LIGHT_COLORS || []).filter((x, j) => j !== i);
    this._storeUser("jam_colors", LIGHT_COLORS);
    this._fillSheet();
  }
  /* ---------- WLED saved looks and palettes (1.11.0) ---------- */
  _wlLooks() { this._loadColors(); return ((WLED_LOOKS && WLED_LOOKS[this._config.entity]) || []).filter(l => l && Array.isArray(l.col) && l.col.length === 3); }
  _wlPals() { this._loadColors(); return WLED_MINE || []; }
  _wlStoreLooks(list) { WLED_LOOKS = Object.assign({}, WLED_LOOKS, {[this._config.entity]: list}); this._storeUser("jam_wled_looks", WLED_LOOKS); }
  _wlStorePals(list) { WLED_MINE = list; this._storeUser("jam_wled_palettes", list); }
  _wlJson(data) { const w = this._wled(); return w && w.hasCmd ? this._call(w.cmd[0], w.cmd[1], {payload: JSON.stringify(data)}) : null; }
  /* What the strip shows now, saved twice: in this user's HA account (the pop-up's tiles) and as a WLED preset on the strip
     (psave keeps its current state), so it shows in the WLED app and HA's preset select. The preset id is picked high and
     random (150-249): WLED's app fills from 1 up, and HA cannot read which ids are taken. */
  _wlSaveLook(name) {
    if (!WLED_LOOKS) return; // not loaded yet: saving now would overwrite the stored ones
    const w = this._wled(), s = stateObj(this._hass, this._config.entity);
    if (!w || !s) return;
    const seg = this._wlSeg(), held = this._wlHold(), a = s.attributes || {};
    const picked = this._wlFx && Date.now() - this._wlFx.t < 12000 ? this._wlFx.name : null; // the sensor polls every ~10 s
    const effect = picked || String(a.effect || "");
    const animating = this._wlAnimating();
    const run = animating ? effect || (seg && WLED_FX[seg.fx]) || "Animation" : null;
    const num = (id, hd, segv) => { const n = id && stateObj(this._hass, id); return hd && Date.now() - hd.t < 12000 ? hd.v : n && isFinite(Number(n.state)) ? Math.round(Number(n.state)) : segv ?? null; };
    const nums = this._wlNums || {}, looks = this._wlLooks(), used = new Set(looks.map(l => l.ps));
    let ps = 150 + Math.floor(Math.random() * 100);
    while (used.has(ps)) ps = ps >= 249 ? 150 : ps + 1;
    const fxId = run ? WLED_FX.indexOf(run) : /^solid$/i.test(effect) && !(held && held.fx != null) ? 0 : 65;
    const look = {name, col: this._wlStops(), pal: this._wlPal && Date.now() - this._wlPal.t < 12000 ? this._wlPal.id : held && held.pal != null ? held.pal : seg ? seg.pal : 4,
      fx: fxId >= 0 ? fxId : seg ? seg.fx : null, run, sx: num(w.speed, nums.speed, seg && seg.sx), ix: num(w.intensity, nums.intensity, seg && seg.ix),
      bri: s.state === "on" && isFinite(Number(a.brightness)) ? Number(a.brightness) : null, ps, pn: name};
    this._wlStoreLooks([...looks, look]);
    this._wlJson({psave: ps, n: name, ib: true, sb: true});
  }
  _wlRenameLook(i, name) { const list = this._wlLooks().slice(); if (list[i]) { list[i] = Object.assign({}, list[i], {name}); this._wlStoreLooks(list); } }
  _wlDeleteLook(i) {
    const list = this._wlLooks().slice(), [gone] = list.splice(i, 1);
    if (!gone) return;
    this._wlStoreLooks(list);
    if (Number.isInteger(gone.ps)) this._wlJson({pdel: gone.ps});
  }
  /* One call with everything the look kept (frz false: a strip another app painted follows again). */
  _wlApplyLook(l) {
    const col = l.col.map(x => wledRgb(x) || [0, 0, 0]), seg = {id: 0, col, frz: false};
    const set = (k, v) => { if (Number.isInteger(v)) seg[k] = v; };
    set("pal", l.pal); set("fx", l.fx); set("sx", l.sx); set("ix", l.ix);
    if (seg.fx === WLED_STILL.fx) Object.assign(seg, WLED_STILL);
    this._wlSetStops(col, seg.pal, seg.fx);
    this._wlPal = Number.isInteger(seg.pal) ? {id: seg.pal, t: Date.now()} : null;
    this._wlFx = {name: l.run || "Solid", t: Date.now()};
    this._wlNums = {};
    if (Number.isInteger(seg.sx)) this._wlNums.speed = {v: seg.sx, t: Date.now()};
    if (Number.isInteger(seg.ix)) this._wlNums.intensity = {v: seg.ix, t: Date.now()};
    this._wlRead();
    return this._wlJson(Object.assign({on: true}, Number.isInteger(l.bri) && l.bri > 0 ? {bri: l.bri} : {}, {seg: [seg]}));
  }
  _wlSavePal(name) { if (WLED_MINE) this._wlStorePals([...WLED_MINE, {name, col: this._wlStops()}]); }
  _wlRenamePal(i, name) { const list = this._wlPals().slice(); if (list[i]) { list[i] = Object.assign({}, list[i], {name}); this._wlStorePals(list); } }
  _wlDeletePal(i) { this._wlStorePals(this._wlPals().filter((p, j) => j !== i)); }
  /* The two whites: this user's saved pair for this light (jam_whites), else the config whites, else Cozy / Clean. */
  _whiteList() {
    const c = this._config, saved = LIGHT_WHITES_SAVED && LIGHT_WHITES_SAVED[c.entity];
    const base = (Array.isArray(c.whites) && c.whites.length ? c.whites : LIGHT_WHITES).slice(0, 2);
    return [0, 1].map(i => {
      const w = (Array.isArray(saved) && saved[i]) || base[i] || LIGHT_WHITES[i];
      return {name: String(w.name || "White"), kelvin: Number(w.kelvin) || 2700};
    });
  }
  _saveWhite(i, patch) {
    const list = this._whiteList();
    list[i] = Object.assign({}, list[i], patch);
    LIGHT_WHITES_SAVED = Object.assign({}, LIGHT_WHITES_SAVED || {}, {[this._config.entity]: list});
    this._storeUser("jam_whites", LIGHT_WHITES_SAVED);
  }
  _fillSheet() {
    const sh = this._sheet; if (!sh || !sh.isOpen()) return;
    const c = this._config, h = this._hass, s = stateObj(h, c.entity), body = sh.body;
    const act = deepActive(), focusK = act && act.dataset ? act.dataset.k : null, scroll = body.scrollTop;
    const sel = act && act.localName === "input" ? [act.selectionStart, act.selectionEnd] : null;
    if (this._editKey) {
      this._editKey.querySelector(".face").textContent = this._edit ? "Done" : "Edit";
      this._editKey.setAttribute("aria-pressed", this._edit ? "true" : "false");
      this._editKey.classList.toggle("on", !!this._edit);
      this._editKey.setAttribute("aria-label", this._edit ? "Done editing" : "Edit whites and colours");
    }
    sh.pop.classList.toggle("editing", !!this._edit);
    const [fill, ink] = this._paint(s);
    sh.pop.style.setProperty("--lc", fill); sh.pop.style.setProperty("--lc-fg", ink);
    body.textContent = "";
    if (!s || UNAVAILABLE.has(s.state)) { body.append(el("div", "label c-alert", OFFLINE)); return; }
    const a = s.attributes, modes = lightModes(s), on = s.state === "on";
    const sec = (label, ...kids) => { const d = el("div", "sec"); if (label) d.append(el("div", "label", label)); d.append(...kids); body.append(d); return d; };
    if (c.show_brightness !== false && lightDims(s)) sec("Brightness", this._bigBar(s));
    const ps = c.preset_entity && stateObj(h, c.preset_entity);
    if (c.preset_entity) { if (ps && ps.state !== "unavailable") this._presetCards(sec, ps); } // WLED reports "unknown" when no preset is active
    else if (this._hasWhites(s)) this._whites(sec, a);
    if (Array.isArray(c.presets) && c.presets.length) this._chips(sec, a);
    if (this._hasColors(s)) { this._hue(sec, a, on); this._colors(sec, a, on); }
    if (c.show_members !== false && Array.isArray(a.entity_id) && a.entity_id.length) this._members(sec, a.entity_id);
    body.scrollTop = scroll;
    if (focusK) {
      const f = body.querySelector(`[data-k="${CSS.escape(focusK)}"]`);
      if (f) {
        try { f.focus({preventScroll: true}); } catch (e) { f.focus(); }
        if (sel && f.localName === "input") try { f.setSelectionRange(sel[0], sel[1]); } catch (e) { /* ignore */ }
      }
    }
  }
  /* Drag/keyboard slider on node: at(e) -> value, show(v) preview, send(v) on release/keys. */
  _slide(node, {v0, at, show, send, step = 5, min = 0, max = 100, flag = "_sdrag"}) {
    let cur = v0, drag = false;
    const set = v => { cur = clampN(Math.round(v), min, max); show(cur); node.setAttribute("aria-valuenow", cur); };
    node.tabIndex = 0; node.setAttribute("role", "slider");
    node.setAttribute("aria-valuemin", min); node.setAttribute("aria-valuemax", max); node.setAttribute("aria-valuenow", cur);
    node.onpointerdown = e => { if (e.button) return; try { node.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } drag = true; this[flag] = true; set(at(e)); };
    node.onpointermove = e => { if (drag) set(at(e)); };
    node.onpointerup = e => { if (!drag) return; drag = false; set(at(e)); send(cur); this._endDrag(); };
    node.onpointercancel = () => { if (!drag) return; drag = false; set(v0); this._endDrag(); };
    node.onkeydown = e => {
      const k = {ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 2, PageDown: -step * 2, Home: -1e6, End: 1e6}[e.key];
      if (!k) return; e.preventDefault(); set(cur + k); send(cur);
    };
  }
  _bigBar(s) {
    const id = this._config.entity, v0 = lightPct(s);
    const wrap = el("div", "bwrap"), bar = el("div", "bigbar"), fi = el("i"), val = el("b", "num");
    bar.append(fi, val); wrap.append(bar);
    wrap.dataset.k = "bright"; wrap.setAttribute("aria-label", "Brightness");
    const show = v => { fi.style.width = v + "%"; fi.style.setProperty("--lv", v / 100); val.textContent = v ? v + "%" : "Off"; bar.classList.toggle("hi", v >= 78); };
    show(v0);
    const at = e => { const r = wrap.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
    this._slide(wrap, {v0, at, show, send: v => this._setPct(id, v)});
    return wrap;
  }
  _presetCards(sec, ps) {
    const opts = Array.isArray(ps.attributes.options) ? ps.attributes.options : [];
    if (!opts.length) return;
    const g = el("div", "two"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Presets");
    for (const o of opts) {
      const cur = ps.state === o;
      const {root, face} = paper("button", "jam-light|preset|" + o, {kind: "card", cls: "press wp" + (cur ? " on" : "")});
      root.type = "button"; root.dataset.k = "p|" + o; root.setAttribute("aria-pressed", cur ? "true" : "false");
      face.append(lightPreview(o), el("b", null, o));
      root.onclick = () => this._call(ps.entity_id.split(".")[0], "select_option", {entity_id: ps.entity_id, option: o});
      g.append(root);
    }
    sec("Presets", g);
  }
  _whites(sec, a) {
    const c = this._config, lo = Math.round(a.min_color_temp_kelvin || 2000), hi = Math.round(a.max_color_temp_kelvin || 6500);
    const list = this._whiteList(), edit = !!this._edit;
    const g = el("div", "two"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "White");
    const tiles = [];
    list.forEach((w, i) => {
      const k = Math.round(clampN(w.kelvin, lo, hi)), rgb = kelvinToRgb(k);
      const cur = !edit && a.color_mode === "color_temp" && Math.abs((a.color_temp_kelvin || 0) - k) < 60;
      const sel = edit && this._editW === i;
      const {root, face} = paper("button", "jam-light|white|" + i, {kind: "card", cls: "press wt" + (cur || sel ? " on" : "") + (edit ? " ed" : "")});
      root.type = "button"; root.dataset.k = "w|" + i;
      face.style.background = rgbCss(rgb); face.style.color = inkOn(rgb, textColors(this._body));
      const nb = el("b", null, w.name), kb = el("small", "num", k + " K");
      face.append(nb, kb);
      if (edit) {
        // Pencil (round 3 Edit mode): tap = edit this white below the pair.
        face.append(lightGlyph("pencil"));
        root.setAttribute("aria-label", `Edit ${w.name}`); root.setAttribute("aria-expanded", sel ? "true" : "false");
        root.onclick = () => { this._editW = sel ? null : i; this._wDraft = null; this._fillSheet(); };
      } else {
        root.setAttribute("aria-pressed", cur ? "true" : "false");
        root.onclick = () => this._call("light", "turn_on", {entity_id: c.entity, color_temp_kelvin: k});
      }
      tiles.push({nb, kb, face});
      g.append(root);
    });
    const d = sec("White", g);
    if (edit && this._editW != null && list[this._editW]) d.append(this._whiteEditor(this._editW, list[this._editW], lo, hi, tiles[this._editW]));
  }
  /* Edit one white: name field + kelvin slider within the light's range; saved per user (jam_whites) on commit. */
  _whiteEditor(i, w, lo, hi, tile) {
    const box = el("div", "wedit"), id = "jam-wname-" + i;
    const lab = el("label", "label", "Name"); lab.htmlFor = id;
    const inp = el("input", "nin"); inp.type = "text"; inp.id = id; inp.maxLength = 24; inp.dataset.k = "wname|" + i;
    inp.value = this._wDraft != null ? this._wDraft : w.name; inp.autocomplete = "off"; inp.spellcheck = false;
    const commit = () => {
      const v = inp.value.trim() || "White";
      this._wDraft = null;
      if (v !== w.name) { w.name = v; this._saveWhite(i, {name: v}); }
      tile.nb.textContent = v;
    };
    inp.addEventListener("input", () => { this._wDraft = inp.value; tile.nb.textContent = inp.value.trim() || "White"; });
    inp.addEventListener("change", commit);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); commit(); } });
    const k0 = Math.round(clampN(w.kelvin, lo, hi));
    const wrap = el("div", "kwrap"), bar = el("div", "kbar"), fi = el("i"), val = el("b", "num");
    bar.append(fi, val); wrap.append(bar);
    wrap.dataset.k = "wk|" + i; wrap.setAttribute("aria-label", "Colour temperature (kelvin)");
    const show = v => {
      const rgb = kelvinToRgb(v);
      fi.style.width = (hi > lo ? ((v - lo) / (hi - lo)) * 100 : 100) + "%"; fi.style.background = rgbCss(rgb);
      val.textContent = v + " K"; wrap.setAttribute("aria-valuetext", v + " kelvin");
      tile.face.style.background = rgbCss(rgb); tile.face.style.color = inkOn(rgb, textColors(this._body)); tile.kb.textContent = v + " K";
    };
    show(k0);
    const at = e => { const r = wrap.getBoundingClientRect(); return Math.round((lo + clampN((e.clientX - r.left) / r.width, 0, 1) * (hi - lo)) / 10) * 10; };
    this._slide(wrap, {v0: k0, at, show, step: 100, min: lo, max: hi, send: v => { w.kelvin = v; this._saveWhite(i, {kelvin: v}); }});
    box.append(lab, inp, el("div", "label", "Warmth"), wrap);
    return box;
  }
  _chips(sec, a) {
    const c = this._config, box = el("div", "chips");
    box.setAttribute("role", "group"); box.setAttribute("aria-label", "Presets");
    c.presets.forEach((p, i) => {
      const data = {entity_id: c.entity};
      if (p.color_temp_kelvin != null) data.color_temp_kelvin = Number(p.color_temp_kelvin);
      else if (Array.isArray(p.rgb_color)) data.rgb_color = p.rgb_color.map(Number);
      if (p.brightness_pct != null) data.brightness_pct = Number(p.brightness_pct);
      const cur = data.color_temp_kelvin != null
        ? a.color_mode === "color_temp" && Math.abs((a.color_temp_kelvin || 0) - data.color_temp_kelvin) < 60
        : !!data.rgb_color && a.color_mode !== "color_temp" && rgbDist(a.rgb_color, data.rgb_color) < 40;
      const k = cutKey(p.name || "Preset", "jam-light|chip|" + i, cur ? "on" : "", "chip");
      k.dataset.k = "c|" + i; k.setAttribute("aria-pressed", cur ? "true" : "false");
      k.onclick = () => this._call("light", "turn_on", data);
      box.append(k);
    });
    sec(c.preset_entity ? "Shortcuts" : "Presets", box);
  }
  _hue(sec, a, on) {
    const c = this._config, wrap = el("div", "hwrap"), hb = el("div", "hb"), mk = el("div", "mk");
    for (let k = 0; k < 12; k++) { const b = el("span"); b.style.background = `hsl(${k * 30},90%,58%)`; hb.append(b); }
    const colourMode = on && COLOR_MODES.includes(a.color_mode) && Array.isArray(a.hs_color);
    const band0 = colourMode ? Math.round(Number(a.hs_color[0]) / 30) % 12 : null;
    wrap.append(hb, mk); wrap.dataset.k = "hue"; wrap.setAttribute("aria-label", "Hue");
    const show = band => {
      mk.hidden = band == null;
      if (band != null) mk.style.left = ((band + .5) / 12) * 100 + "%";
      wrap.setAttribute("aria-valuetext", band == null ? "none" : band * 30 + "°");
    };
    show(band0);
    const at = e => { const r = wrap.getBoundingClientRect(); return clampN(Math.floor(((e.clientX - r.left) / r.width) * 12), 0, 11); };
    this._slide(wrap, {v0: band0 == null ? 0 : band0, at, show, step: 1, min: 0, max: 11,
      send: band => this._call("light", "turn_on", {entity_id: c.entity, hs_color: [band * 30, 90]})});
    if (band0 == null) show(null);
    sec("Colour", wrap);
  }
  _colors(sec, a, on) {
    const c = this._config, box = el("div", "sws"), edit = !!this._edit;
    box.setAttribute("role", "group"); box.setAttribute("aria-label", "Your colours");
    const cur = on && a.color_mode !== "color_temp" && Array.isArray(a.rgb_color) ? a.rgb_color : null;
    (LIGHT_COLORS || []).forEach((col, i) => {
      const {root, face} = paper("button", "jam-light|sw|" + i, {kind: "chip", cls: "key press sw" + (edit ? " rm" : "")});
      root.type = "button"; root.dataset.k = "s|" + col.join(",");
      face.style.background = rgbCss(col);
      if (edit) {
        // × (round 3 Edit mode): tap removes the saved colour (jam_colors).
        face.style.color = inkOn(col, textColors(this._body)); face.append(lightGlyph("x"));
        root.setAttribute("aria-label", `Remove saved colour ${i + 1}`);
        root.onclick = () => this._removeColor(i);
      } else {
        root.setAttribute("aria-label", `Saved colour ${i + 1}`);
        root.setAttribute("aria-pressed", rgbDist(cur, col) < 12 ? "true" : "false");
        root.onclick = () => this._call("light", "turn_on", {entity_id: c.entity, rgb_color: col.slice(0, 3).map(Number)});
      }
      box.append(root);
    });
    if (!edit) {
      const save = on && Array.isArray(a.rgb_color) ? a.rgb_color : null;
      const {root: add, face} = paper("button", "jam-light|sw|add", {kind: "chip", cls: "key press sw add"});
      add.type = "button"; add.dataset.k = "s|add"; face.textContent = "+";
      add.setAttribute("aria-label", "Save the current colour"); add.disabled = !save;
      add.onclick = () => { if (save) this._saveColor(save); };
      box.append(add);
    } else if (!(LIGHT_COLORS || []).length) box.append(el("div", "label", "No saved colours"));
    sec("Your colours", box);
  }
  _members(sec, ids) {
    const h = this._hass, d = el("div", "sec");
    d.append(el("div", "label", "In this group"));
    for (const id of ids) {
      const s = stateObj(h, id), dead = !s || UNAVAILABLE.has(s.state), on = !!s && s.state === "on", v0 = lightPct(s);
      const [fill, ink] = this._paint(s), m = el("div", "mem");
      const row = el("button", "mrow hit"); row.type = "button"; row.dataset.k = "m|" + id; row.disabled = dead;
      const n = el("span", "n", friendly(h, id)), pill = el("span", "chip num");
      const pshow = v => {
        pill.textContent = dead ? OFFLINE : v ? v + "%" : "Off";
        pill.style.background = !dead && v ? fill : ""; pill.style.color = !dead && v ? ink : dead ? "var(--alert-text)" : "";
      };
      pshow(on ? v0 : 0);
      row.append(n, pill);
      row.setAttribute("aria-pressed", on ? "true" : "false");
      row.setAttribute("aria-label", `${friendly(h, id)}: ${dead ? "offline" : on ? v0 + "%" : "off"}`);
      row.onclick = () => this._call("light", "toggle", {entity_id: id});
      m.append(row);
      if (!dead && lightDims(s)) {
        const tr = el("div", "mtrack hit"), mb = el("div", "mb"), fi = el("i");
        fi.style.background = fill; mb.append(fi); tr.append(mb);
        tr.dataset.k = "mb|" + id; tr.setAttribute("aria-label", friendly(h, id) + " brightness");
        const show = v => { fi.style.width = v + "%"; fi.style.setProperty("--lv", v / 100); pshow(v); };
        show(on ? v0 : 0);
        const at = e => { const r = tr.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
        this._slide(tr, {v0: on ? v0 : 0, at, show, step: 10, send: v => this._setPct(id, v)});
        m.append(tr);
      }
      d.append(m);
    }
    this._sheet.body.append(d);
  }
  getCardSize() { return 2; }
  getGridOptions() { return {columns: 6, rows: "auto", min_columns: 4}; }
}
register("jam-light", JamLight, "Jam Light", "Light card in the light's own colour: tap toggles, drag dims, hold or ⋯ opens the light pop-up.");
