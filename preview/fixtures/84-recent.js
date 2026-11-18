// Preview fixture: jam-panel sort: newest (recent scenes, Jam Control v2 Health v2, 2026-11-17: rows tap to run the scene,
// short dates) + jam-choice with a state that is not one of its options (nothing lit, no red edge) and columns: 4.
// scene.normal / vibes / movie_time / spring_vibes come from 20-buttons (fixed dates: "Oct 26", ...).
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
const ago = h => new Date(Date.now() - h * 3600e3).toISOString();
const run = id => ({action: "perform-action", perform_action: "scene.turn_on", target: {entity_id: id}});
jamPreview.add({
  states: [
    st("scene.rc_evening", ago(17), {friendly_name: "Evening"}),
    st("scene.rc_reading", ago(.3), {friendly_name: "Reading"}),
    st("scene.rc_party", "unknown", {friendly_name: "Party"}),
    st("input_select.rc_tv_mode", "Screensaver", {friendly_name: "Living room iPad", options: ["Photos", "Clock", "Slideshow", "Weather", "Off"]}),
    st("select.rc_vacuum_mode", "unknown", {friendly_name: "Vacuum mode", options: ["Quiet", "Standard", "Strong", "Max"]}),
  ],
  sections: [
    ["wide", [
      ["half", {type: "custom:jam-panel", title: "Recent scenes", sort: "newest", rows: ["scene.normal", "scene.rc_party", "scene.vibes", "scene.rc_evening",
        "scene.movie_time", "scene.rc_reading", "scene.spring_vibes"].map(id => ({entity: id, format: "relative", tap_action: run(id)}))}],
      ["half", {type: "custom:jam-choice", entity: "input_select.rc_tv_mode", columns: 4}],
      ["half", {type: "custom:jam-choice", entity: "select.rc_vacuum_mode", name: "Vacuum mode", columns: 4}],
    ]],
  ],
});
}
