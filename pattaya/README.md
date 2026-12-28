# Pattaya area guide

Public URL: https://socha.github.io/thai-map/pattaya/

Edition v23 adds an explicit Google Search button to every entry and 8 named
dining destinations, bringing this edition to 35 entries in 13 areas. Branch
names, Japanese search aliases and official reference links are included.

Content edition p2 (2026-12-28): all 13 areas expanded. Detail copy totals
12,266 Japanese characters (mean 944 per area, range 863–1,099), compared with
the Bangkok edition's mean of 712. The measure includes overview, destination
names/descriptions, walking plan, visit tips and the additional-places paragraph;
it excludes navigation, references and repeated card previews. The p1 total was
6,352. The 27 destinations and their search aliases remain the same.

Initial edition: 13 travel areas, 27 named destinations. The guide uses original
Japanese descriptions with source links on each area detail. Area markers are
representative locations, not entrance coordinates. Saved facilities always use
coordinates from a user-selected search result.

This edition has its own scripts, data, Photon bounding box and storage names.
Leaflet and `../styles.css` are shared with the Bangkok edition. Changes to shared
assets must be checked in both editions. Keep script version queries updated.

Cookies use `pattaya_…` names and this directory's Path; favorite areas use
`pattaya-saved-areas` in localStorage. Route file/link format remains version 1,
compatible with the Bangkok edition. Import is explicit and previewed.

Mainland/Ko Lan routes require boat travel. The route planner detects a mixture
of stops inside and outside the approximate Ko Lan bounding rectangle and asks
the user to split their road itinerary. It does not supply ferry schedules.

Local design documents are stored outside the published tree:
`DESIGN.md`, `PATTAYA-DESIGN.md`. Local checks: `verify_pattaya.py` and
`verify_sharing.py`, each accepting a base URL. `build_pattaya.py` generated the
initial edition from the Bangkok v21 shell; rerunning it overwrites generated
Pattaya files and should not be done after manual edits without reviewing them.
