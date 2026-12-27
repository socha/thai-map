# Place search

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
