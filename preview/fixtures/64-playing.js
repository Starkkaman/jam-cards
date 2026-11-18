// Preview fixture: jam-playing (the House C "Playing" column of jam-home's Jam Control v2, approved round 7). Own pl_*
// entities: the TV playing through Jamfin (power switch + app sensor), the living room speakers playing, the kitchen
// speakers idle with a last track (dimmed, Resume), the house group off and the stereo unavailable (both left out).
{ // block scope: every fixture file may declare its own st
const {st} = jamPreview;
jamPreview.add({
  states: [
    st("media_player.pl_tv", "playing", {friendly_name: "Jamfin", device_class: "tv", media_title: "Kubo and the Two Strings", media_content_type: "movie"}),
    st("switch.pl_tv_power", "on", {friendly_name: "TV power"}),
    st("sensor.pl_tv_app", "Jamfin", {friendly_name: "TV current app"}),
    st("media_player.pl_living_speakers", "playing", {friendly_name: "Living Room Speakers", media_title: "Stealth", media_artist: "Beowülf"}),
    st("media_player.pl_kitchen_speakers", "idle", {friendly_name: "Kitchen Speakers", media_title: "Skates", media_artist: "SwuM"}),
    st("media_player.pl_house", "off", {friendly_name: "House (all speakers)"}),
    st("media_player.pl_stereo", "unavailable", {friendly_name: "Stereo"}),
  ],
  sections: [
    ["", [{type: "custom:jam-playing", players: [
      {entity: "media_player.pl_tv", name: "TV", power: "switch.pl_tv_power", app_entity: "sensor.pl_tv_app"},
      {entity: "media_player.pl_living_speakers", name: "Living Room Speakers"},
      {entity: "media_player.pl_kitchen_speakers", name: "Kitchen Speakers"},
      {entity: "media_player.pl_house", name: "House (all speakers)"},
      {entity: "media_player.pl_stereo", name: "Stereo"},
    ]}]],
  ],
});
}
