# Place search

Google integration is implemented for both destinations and has been verified
against the live APIs, including the previously missing Tonsoi Hathairat hotel.
Billing, the restricted browser key and daily quota limits are configured; see
[GOOGLE-MAPS-SETUP.md](GOOGLE-MAPS-SETUP.md). The Pages workflow
generates `maps-config.json` from `GOOGLE_MAPS_API_KEY` and `GOOGLE_MAPS_ENABLED`.
Google results are saved/shared by Place ID only; their names/coordinates are
resolved into memory when displayed. The following describes the default Photon
mode, retained for local development and when Google is explicitly disabled.

`place-names.js` expands common Japanese hotel and area names into provider search
names, including hiragana, half-width kana, spaces and middle dots. Unknown names
remain in the query. This is an alias dictionary, not a general translation service;
neither aliases nor search matches guarantee that a branch is the intended hotel.
The query used is shown before the user selects a live result and confirms its map.

`hotel-search.json` configures the Photon endpoint and the Bangkok-area bounding box.
Searches are made only on form submission, separated by at least two seconds.
The last 20 query results are cached in memory for the page session. No GPS coordinates
or saved memo content are sent to the search provider.

The [Photon public demo](https://github.com/komoot/photon#demo-server) permits projects
with very occasional searches and does not guarantee availability. This setup is for
the owner's occasional trip planning. For wider use, provide a hosted Photon-compatible
endpoint with browser CORS support and update `hotel-search.json`.

Selected records are stored in a separate, path-scoped Cookie, with a maximum of five
records and a 3500-character encoded payload. The Cookie is read back before reporting
success. Its maximum age is one year; browser settings may shorten retention.
Names, addresses, and provider results are rendered as text, never as HTML.

Provider data: [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright).
