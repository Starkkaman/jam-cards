// Preview fixture: jam-attention (Jam Control v2 "Needs attention" row, the approved round 7 House C numbers 2026-11-17):
// seven count tiles (calm, attention, an age tile with a size from another entity) + a second card with the alert, offline,
// unknown and plain (under the threshold) tones and a tap_action: none tile.
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
const ago = h => new Date(Date.now() - h * 3600e3).toISOString();
const n = (name, v) => st("sensor.jam_health_" + name.toLowerCase().replace(/\W+/g, "_"), String(v), {friendly_name: name, state_class: "measurement"});
jamPreview.add({
  states: [
    n("Low batteries", 0), n("Offline devices", 48), n("Dead entities", 195), n("Updates", 3), n("Repairs", 0), n("Automations off", 7),
    st("sensor.backup_last_successful_automatic_backup", ago(10.2), {friendly_name: "Backup Last successful automatic backup", device_class: "timestamp"}),
    st("sensor.jam_health_last_backup", ago(10.2), {friendly_name: "Last backup", device_class: "timestamp", size_mb: 2412.6}),
    st("sensor.jam_health_stale_backup", ago(80), {friendly_name: "Offsite copy", device_class: "timestamp"}),
    st("sensor.jam_health_failed_jobs", "4", {friendly_name: "Failed jobs"}),
    st("sensor.jam_health_router_alerts", "unavailable", {friendly_name: "Router alerts"}),
    st("sensor.jam_health_disk_errors", "unknown", {friendly_name: "Disk errors"}),
    st("sensor.jam_health_warnings", "2", {friendly_name: "Warnings"}),
  ],
  sections: [
    ["full", {type: "custom:jam-attention", title: "Needs attention", tiles: [
      {entity: "sensor.jam_health_low_batteries", name: "Low batteries", unit: "under 30 %", thresholds: {alert: 3}, navigation_path: "/jam-control-v2/health#batteries"},
      {entity: "sensor.jam_health_offline_devices", name: "Offline devices", thresholds: {alert: 999}, navigation_path: "/jam-control-v2/health#offline"},
      {entity: "sensor.jam_health_dead_entities", name: "To clean up", unit: "dead entities", thresholds: {alert: 9999}, navigation_path: "/jam-control-v2/health#cleanup"},
      {entity: "sensor.jam_health_updates", name: "Updates", thresholds: {alert: 10}, navigation_path: "/jam-control-v2/health#updates"},
      {entity: "sensor.jam_health_repairs", name: "Repairs", thresholds: {alert: 1}, navigation_path: "/jam-control-v2/health#repairs"},
      {entity: "sensor.jam_health_automations_off", name: "Automations off", unit: "of 54", thresholds: {alert: 999}, navigation_path: "/jam-control-v2/health#automations"},
      {entity: "sensor.backup_last_successful_automatic_backup", name: "Last backup", format: "age", thresholds: {attention: 26, alert: 72},
        sub_entity: "sensor.jam_health_last_backup", sub_attribute: "size_mb", sub_format: "mb_gb", navigation_path: "/jam-control-v2/health#backups"},
    ]}],
    ["full", {type: "custom:jam-attention", title: "Attention tones", items: [ // the prototype's keys: items, alert, age, calm
      {entity: "sensor.jam_health_failed_jobs", name: "Failed jobs", alert: 3},
      {entity: "sensor.jam_health_stale_backup", name: "Offsite copy", age: {attention_h: 26, alert_h: 72}},
      {entity: "sensor.jam_health_router_alerts", name: "Router alerts"},
      {entity: "sensor.jam_health_disk_errors", name: "Disk errors", calm: "No errors"},
      {entity: "sensor.jam_health_warnings", name: "Warnings", thresholds: {attention: 5}, tap_action: {action: "none"}},
      {entity: "sensor.jam_health_repairs", name: "Repairs", zero_text: "Nothing to fix", tone: "alert"},
    ]}],
  ],
});
}
