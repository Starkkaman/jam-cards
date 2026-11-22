// jam-graph range options (round 7 of the control room; fixture 42-graph-range.js: the real outside / PM2.5 history of
// 2026-11-16/17 and a fake weather.get_forecasts):
//   - range: a band + a dashed line at the high and the low, labelled "High 59.4° · 1:06 PM" / "Low 44.5° · 4:46 AM" from
//     the raw history, the high label above its line and the low one below, inside the plot; no y axis on a range card;
//   - overlay: a dashed path in the same history call, its own legend entry (dashed mark, name, value) and tooltip row;
//   - guide: a dashed line at the value with its label at the left;
//   - footer: one get_forecasts (daily, return_response) call, "Today 59° / 42° · rain 80 %" and "Today 76 %";
//   - show_value: the compact value at the top right, level with the title, on one and on several series;
//   - titles keep units in their case ("µg/m³" with the micro sign or the Greek mu);
//   - height 145 / 120 / 80 hold, labels stay inside a 340px card, older configs keep their query key;
//   - config errors render in the card.
// The fixture lays the history on the window by wall-clock time, so the check runs on its own page with a fixed clock in
// Pacific time (as preview/fit.js): on the shared real-clock page a window starting between 8:36 and 9:36 AM (or after 2:16
// or 5:16 AM) opened on a 96 % state, and "High 96 %" took the window start (1.3.1: "High 96 % · 8:36 AM" on a run at 8:36).
// Contract: module.exports = async (page, check) => {}.
module.exports = async (shared, check) => {
  const ctx = await shared.context().browser().newContext({viewport: shared.viewportSize() || {width: 1280, height: 900}, timezoneId: "America/Los_Angeles"});
  try {
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date("2026-10-28T14:41:00-07:00"));
    await page.goto(shared.url());
    await page.waitForFunction(() => window.__ready);
    await run(page, check);
  } finally { await ctx.close(); }
};
async function run(page, check) {
  const ready = () => page.waitForFunction(() => [...document.querySelectorAll("jam-graph")].filter(g => g._config.range || g._config.guide)
    .every(g => g.shadowRoot.querySelector("svg") && (!g._config.footer || g.shadowRoot.querySelector(".ft"))), null, {timeout: 6000}).catch(() => {});
  await ready();
  const info = await page.evaluate(() => {
    const pick = f => [...document.querySelectorAll("jam-graph")].find(f);
    const out = {};
    for (const [k, g] of [["temp", pick(g => g._config.overlay)], ["hum", pick(g => g._config.range && !g._config.overlay)], ["pm", pick(g => g._config.guide)],
      ["rooms", pick(g => g._config.height === 145)]]) {
      if (!g) { out[k] = null; continue; }
      const r = g.shadowRoot, plot = r.querySelector(".plot"), pr = plot.getBoundingClientRect(), svg = r.querySelector("svg");
      const box = e => { const b = e.getBoundingClientRect(); return {x: b.x - pr.x, y: b.y - pr.y, r: b.right - pr.x, b: b.bottom - pr.y, w: b.width, h: b.height}; };
      const lineY = e => +e.getAttribute("y1");
      const title = r.querySelector(".label"), unit = title && title.querySelector(".unit");
      const cur = r.querySelector(".cur"), face = r.querySelector(".g");
      out[k] = {
        svgH: svg ? +svg.getAttribute("height") : 0, plotH: Math.round(pr.height),
        band: !!r.querySelector("rect.band"), rl: [...r.querySelectorAll("line.rl")].map(lineY),
        rlDash: [...r.querySelectorAll("line.rl")].map(e => getComputedStyle(e).strokeDasharray),
        labels: [...r.querySelectorAll(".rlb")].map(e => ({t: e.textContent, cls: e.className, ...box(e)})),
        rules: r.querySelectorAll("line.rule").length,
        ov: [...r.querySelectorAll("path.ln.ov")].map(e => ({n: +e.dataset.ov, dash: getComputedStyle(e).strokeDasharray})),
        legend: [...r.querySelectorAll(".lg button")].map(b => ({t: b.textContent, dash: !!b.querySelector(".sq.dash"), v: (b.querySelector(".v") || {}).textContent || ""})),
        gd: [...r.querySelectorAll("line.gd")].map(e => ({y: lineY(e), dash: getComputedStyle(e).strokeDasharray})),
        gl: [...r.querySelectorAll(".gl")].map(e => ({t: e.textContent, ...box(e)})),
        ft: r.querySelector(".ft") ? {label: r.querySelector(".ft .label").textContent, v: r.querySelector(".ft .fv").textContent} : null,
        cur: cur ? {t: cur.textContent, val: cur.classList.contains("val"), right: Math.round(face.getBoundingClientRect().right - cur.getBoundingClientRect().right),
          dy: Math.round(cur.getBoundingClientRect().top - title.getBoundingClientRect().top)} : null,
        title: title ? {t: title.textContent, unit: unit ? unit.textContent : null, tt: unit ? getComputedStyle(unit).textTransform : "", shown: title.innerText} : null,
        q: g._q, aria: plot.getAttribute("aria-label") || "",
        y15: g._g ? g._g.y(15) : null,
      };
    }
    return out;
  });
  const {temp, hum, pm, rooms} = info;
  check(temp && hum && pm && rooms, "jam-graph range fixture: outside temperature, outside humidity, PM2.5 and rooms cards found");
  if (!(temp && hum && pm && rooms)) return;

  // range: band, two dashed lines, labels from the raw history, placed above / below their lines inside the plot
  const lab = (c, w) => c.labels.find(l => l.t.startsWith(w)) || {};
  const tHi = lab(temp, "High"), tLo = lab(temp, "Low"), hHi = lab(hum, "High"), hLo = lab(hum, "Low");
  check(temp.band && temp.rl.length === 2 && temp.rlDash.every(d => d && d !== "none") && hum.band && hum.rl.length === 2,
    `jam-graph range: a band and two dashed lines on both outside cards (${temp.rl.length}, ${hum.rl.length})`);
  check(/^High 59\.4° · (1:06\s?PM|13:06)$/.test(tHi.t) && /^Low 44\.5° · (4:46\s?AM|0?4:46)$/.test(tLo.t),
    `jam-graph range: temperature labels from the raw history ("${tHi.t}" / "${tLo.t}")`);
  check(/^High 96 % · (2:16\s?AM|0?2:16)$/.test(hHi.t) && /^Low 71 % · (1:06\s?PM|13:06)$/.test(hLo.t),
    `jam-graph range: humidity labels, the earliest of equal highs ("${hHi.t}" / "${hLo.t}")`);
  const [yHi, yLo] = temp.rl;
  const inside = (l, c) => l.x >= -1 && l.r <= c.plotW + 1 && l.y >= -1 && l.b <= c.plotH + 1;
  const pw = await page.evaluate(() => [...document.querySelectorAll("jam-graph")].find(g => g._config.overlay).shadowRoot.querySelector(".plot").clientWidth);
  temp.plotW = pw; hum.plotW = pw;
  check(tHi.b <= yHi + 1 && tLo.y >= yLo - 1 && inside(tHi, temp) && inside(tLo, temp) && inside(hHi, hum) && inside(hLo, hum),
    `jam-graph range: High above its line, Low below, both inside the plot (high ${Math.round(tHi.b)} <= ${yHi}, low ${Math.round(tLo.y)} >= ${yLo})`);
  check(temp.rules === 0 && hum.rules === 0 && pm.rules > 0, `jam-graph range: no y axis on a range card (rules ${temp.rules}, ${hum.rules}; PM2.5 keeps ${pm.rules})`);
  check(/high 59\.4° at .*low 44\.5° at/.test(temp.aria), `jam-graph range: the plot's label reads the range ("${temp.aria}")`);

  // overlay: dashed, own legend entry, one history call with it
  check(temp.ov.length === 1 && temp.ov[0].n > 0 && temp.ov[0].dash !== "none", `jam-graph overlay: one dashed path (${JSON.stringify(temp.ov)})`);
  check(temp.legend.length === 2 && !temp.legend[0].dash && temp.legend[1].dash && /Inside avg/i.test(temp.legend[1].t) && /\d/.test(temp.legend[1].v) && temp.legend[0].v === "",
    `jam-graph overlay: legend "Outside" + dashed "Inside avg" with its value; the main value is the big one (${temp.legend.map(l => l.t).join(" | ")})`);
  const ws = await page.evaluate(() => (window.__ws || []).filter(m => m.type === "history/history_during_period" && !m.__inner).map(m => m.entity_ids.join()));
  check(ws.includes("sensor.bungalo_weather_temperature,sensor.home_temperature"), "jam-graph overlay: one history call for the series and the overlay");
  const box = await page.evaluate(() => {
    const g = [...document.querySelectorAll("jam-graph")].find(x => x._config.overlay);
    g.scrollIntoView({block: "center"});
    const r = g.shadowRoot.querySelector(".plot").getBoundingClientRect();
    return {x: r.x, y: r.y, w: r.width, h: r.height};
  });
  await page.mouse.move(box.x + box.w * .7, box.y + box.h / 2);
  const tip = await page.evaluate(() => {
    const r = [...document.querySelectorAll("jam-graph")].find(x => x._config.overlay).shadowRoot, t = r.querySelector(".tip");
    return {shown: !t.hidden, vals: [...t.querySelectorAll(".v")].map(v => v.textContent), dash: !!t.querySelector(".sq.dash"),
      marks: [...r.querySelectorAll(".cross rect")].filter(m => m.getAttribute("visibility") !== "hidden").length};
  });
  await page.mouse.move(2, 2);
  check(tip.shown && tip.vals.length === 2 && tip.vals.every(v => /\d/.test(v)) && tip.dash && tip.marks === 2,
    `jam-graph overlay: the tooltip has a row and a crosshair mark for the overlay (${tip.vals.join(" | ")})`);

  // guide
  check(pm.gd.length === 1 && Math.abs(pm.gd[0].y - Math.round(pm.y15) - .5) < 1 && pm.gd[0].dash !== "none" && pm.gl.length === 1 && pm.gl[0].t === "WHO 15 µg/m³" && pm.gl[0].b <= pm.gd[0].y + 1,
    `jam-graph guide: a dashed line at 15 with "WHO 15 µg/m³" above it (${JSON.stringify(pm.gd)} ${pm.gl.map(g => g.t)})`);

  // footer
  const fc = await page.evaluate(() => (window.__wsForecast || []));
  check(fc.length >= 2 && fc.every(m => m.type === "call_service" && m.domain === "weather" && m.service === "get_forecasts" && m.service_data.type === "daily" && m.return_response === true
    && m.target.entity_id === "weather.bungalo_weather"), `jam-graph footer: weather.get_forecasts daily with return_response (${fc.length} calls)`);
  check(temp.ft && temp.ft.label === "Today" && temp.ft.v === "59° / 42° · rain 80 %" && hum.ft && hum.ft.v === "76 %" && !pm.ft && !rooms.ft,
    `jam-graph footer: "${temp.ft && temp.ft.v}" and "${hum.ft && hum.ft.v}", none without footer`);

  // show_value + titles + heights
  check(temp.cur && temp.cur.val && /^59[.,]3\s*°F$/.test(temp.cur.t) && temp.cur.right <= 24 && Math.abs(temp.cur.dy) <= 16 && hum.cur && /^72\s*%$/.test(hum.cur.t),
    `jam-graph show_value: compact value at the top right, level with the title (${temp.cur && temp.cur.t}, ${JSON.stringify(temp.cur)})`);
  check(pm.title && pm.title.unit === "µg/m³" && pm.title.tt === "none" && pm.title.shown.includes("µg/m³") && !/ΜG|MG\/M/.test(pm.title.shown) && pm.title.t === "PM2.5 · µg/m³ · 24 h",
    `jam-graph title keeps its unit ("${pm.title && pm.title.shown}")`);
  check(rooms.svgH === 145 && rooms.plotH === 145 && temp.svgH === 120 && pm.svgH === 130, `jam-graph height: 145 / 120 / 130 px plots (${rooms.svgH}, ${temp.svgH}, ${pm.svgH})`);
  check(rooms.q === JSON.stringify([rooms.q && JSON.parse(rooms.q)[0], 24, "line"]), `jam-graph: a config without the new keys keeps its query key (${rooms.q && rooms.q.slice(-14)})`);

  // scratch cards: errors, phone width, small height + fixed min/max, show_value on several series, the Greek mu in a title
  const sc = await page.evaluate(async () => {
    const box = document.createElement("div"); box.style.cssText = "position:absolute;left:0;top:0;width:340px"; document.body.append(box);
    const mk = cfg => { const g = document.createElement("jam-graph"); g.setConfig({type: "custom:jam-graph", ...cfg}); g.hass = window.__hass; box.append(g); return g; };
    const errs = [{range: "x"}, {range: {hours: -1}}, {guide: [{value: "a"}]}, {guide: {label: "x"}}, {footer: {weather: "sensor.x"}}, {footer: {weather: "weather.x", show: ["wind"]}},
      {overlay: ["sensor.a", "sensor.b", "sensor.c", "sensor.d"]}, {overlay: [{name: "x"}]}].map(x => {
      const g = mk({entities: ["sensor.bungalo_weather_temperature"], ...x}), e = g.shadowRoot.querySelector(".err");
      return e ? e.textContent.replace("Jam graph · config error", "") : "";
    });
    const T = {entities: [{entity: "sensor.bungalo_weather_temperature", name: "Outside"}], overlay: {entity: "sensor.home_temperature", name: "Inside avg"}, range: true, show_value: true,
      footer: {weather: "weather.bungalo_weather"}};
    const phone = mk({title: "Outside · 24 h", height: 120, ...T});
    const small = mk({title: "Outside", height: 80, min: 44.5, max: 59.4, ...T});
    const several = mk({title: "PM2.5 · μg/m³", show_value: true, guide: 15, entities: ["sensor.vital_200s_series_pm2_5", "sensor.airnow_pm2_5"]});
    await new Promise(r => setTimeout(r, 400));
    const lab = g => {
      const r = g.shadowRoot, p = r.querySelector(".plot"), pr = p.getBoundingClientRect();
      return [...r.querySelectorAll(".rlb, .gl")].map(e => { const b = e.getBoundingClientRect(); return {t: e.textContent, x: b.x - pr.x, r: b.right - pr.x, y: b.y - pr.y, b: b.bottom - pr.y, W: pr.width, H: pr.height}; });
    };
    const over = ls => ls.some((a, i) => ls.some((b, j) => j > i && a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b));
    const out = {errs, phone: lab(phone), small: lab(small), sevCur: (several.shadowRoot.querySelector(".cur.val") || {}).textContent || "",
      sevLegend: several.shadowRoot.querySelectorAll(".lg button").length, sevUnit: (several.shadowRoot.querySelector(".label .unit") || {}).textContent || "",
      sevGl: lab(several).map(l => l.t), phoneFt: (phone.shadowRoot.querySelector(".ft .fv") || {}).textContent || "",
      phoneSpill: phone.shadowRoot.querySelector(".g").scrollWidth > phone.shadowRoot.querySelector(".g").clientWidth + 1};
    out.overPhone = over(out.phone); out.overSmall = over(out.small);
    box.remove();
    return out;
  });
  check(sc.errs.every(t => t.length > 3), `jam-graph range options: bad configs render in-card errors (${sc.errs.join(" | ")})`);
  const inPlot = ls => ls.every(l => l.x >= -1 && l.r <= l.W + 1 && l.y >= -1 && l.b <= l.H + 1);
  check(sc.phone.length === 2 && inPlot(sc.phone) && !sc.overPhone && !sc.phoneSpill && sc.phoneFt === "59° / 42° · rain 80 %",
    `jam-graph range at 340px: labels inside the plot, apart, nothing spills (${sc.phone.map(l => l.t).join(" | ")})`);
  check(sc.small.length === 2 && inPlot(sc.small) && !sc.overSmall, `jam-graph range at 80px with min / max at the extremes: labels flip inside the plot, apart (${JSON.stringify(sc.small.map(l => [Math.round(l.y), Math.round(l.x)]))})`);
  check(/^1\s*μg\/m³$/.test(sc.sevCur) && sc.sevLegend === 2 && sc.sevUnit === "μg/m³" && sc.sevGl.length === 1 && /^15 μg\/m³$/.test(sc.sevGl[0]),
    `jam-graph show_value on several series + a bare guide value (${sc.sevCur}, legend ${sc.sevLegend}, guide "${sc.sevGl[0]}", title unit "${sc.sevUnit}")`);
}
