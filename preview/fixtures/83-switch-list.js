// Preview fixture: jam-switch-list (Jam Control v2 House C / Health v2, 2026-11-17): the living room's plugs and kiosk
// screen, an automations list (some off, one offline), and an only_on list with nothing on (its empty text).
// switch.mood_lighting (30-light), fan.vital_200s_series (70-tv), switch.dehumidifier (20-buttons) come from other fixtures.
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
const A = name => ({friendly_name: name, mode: "single", current: 0, last_triggered: null});
jamPreview.add({
  states: [
    st("switch.sl_hisense_tv_power", "on", {friendly_name: "Hisense TV Power"}),
    st("switch.sl_ipad_kiosk_screen", "on", {friendly_name: "PadKiosk iPad Home Kiosk screen"}),
    st("switch.sl_serenity_plug", "unavailable", {friendly_name: "Serenity plug"}),
    st("automation.sl_time_for_bed", "on", A("Time For Bed!")),
    st("automation.sl_nightly_light_reset", "off", A("Nightly Light reset")),
    st("automation.sl_climate_report", "on", A("Climate Report")),
    st("automation.sl_zone_duration_tracker", "off", A("Zone Duration Tracker + Calendar")),
    st("switch.sl_bedroom_fan", "off", {friendly_name: "Bedroom fan"}),
    st("switch.sl_space_heater", "off", {friendly_name: "Space heater"}),
  ],
  sections: [
    ["wide", [
      ["half", {type: "custom:jam-switch-list", entities: [
        {entity: "switch.mood_lighting", name: "Tree"}, {entity: "fan.vital_200s_series", name: "Air purifier", kind: "climate"},
        {entity: "switch.sl_hisense_tv_power", name: "TV"}, {entity: "switch.sl_ipad_kiosk_screen", name: "iPad screen", kind: "kiosk"},
        {entity: "switch.sl_serenity_plug", name: "Serenity PC"}]}],
      ["half", {type: "custom:jam-switch-list", title: "Automations", entities: ["automation.sl_time_for_bed",
        {entity: "automation.sl_nightly_light_reset", name: "Nightly light reset"}, "automation.sl_climate_report",
        {entity: "automation.sl_zone_duration_tracker", name: "Zone Duration Tracker + Calendar"}]}],
      ["half", {type: "custom:jam-switch-list", title: "What's on", only_on: true, empty: "No plugs or appliances on", entities: [
        {entity: "switch.sl_bedroom_fan", name: "Bedroom fan", kind: "climate"}, {entity: "switch.sl_space_heater", name: "Space heater", kind: "climate"}]}],
      ["half", {type: "custom:jam-switch-list", only_on: true, entities: [
        {entity: "switch.dehumidifier", kind: "climate"}, {entity: "switch.sl_bedroom_fan", name: "Bedroom fan", kind: "climate"}]}],
    ]],
  ],
});
}
