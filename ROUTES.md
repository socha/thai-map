# Trip route planner

`route-planner.js` stores one ordered itinerary, with up to ten confirmed search
results, independently from saved hotels and the personal memo. Detail highlight
actions prefill the existing place search; a user must select an actual result to
add its coordinates. Neighborhood representative coordinates are not substituted
for facility locations.

The `bangkok_trip_route_v1` cookie contains version, title, travel mode, and compact
arrays of OSM ID, display name, latitude, longitude. The encoded payload is limited
to 3500 characters. Writes are read back before reporting success. Cookie failure
or capacity exhaustion retains the in-memory draft and the previous saved cookie,
shows an unsaved state and retry action, and warns before navigating away. Storage
is path scoped, SameSite=Lax, Secure on HTTPS, with a maximum lifetime of one year.
Invalid saved payloads are rejected without rendering raw HTML or automatically
overwriting the cookie. Deletions can be undone during the session.

Drag handles use Pointer Events with capture on the stationary list, so both touch
and mouse work while rows move in the DOM. Buttons provide equivalent keyboard
access. Cancel/Escape restores the order; a completed drop persists it.

## Routing

`routing.json` configures separate walking and driving OSRM endpoints. These are
the public [FOSSGIS routing services](https://routing.openstreetmap.de/about.html).
Use is intended for occasional personal itinerary planning. Routing requests occur
only on an explicit Search action, at least 1.2 seconds apart. Up to twelve results
are cached in memory. A changed sequence/mode aborts and invalidates older results;
the UI does not present straight lines as road routes when a request fails.
Coordinates within 200 metres of a routable road are requested; an unreachable
location is surfaced as an error instead of silently snapping to a distant road.
Names, memo text and live GPS are not transmitted to the routing provider.

The public service has a maximum of one request per second, requires attribution
and a fix-the-map link, and is not intended for heavy traffic. All required links
are in the route dialog. Before broader use, configure a suitably provisioned
OSRM-compatible service with browser CORS support. Availability is not guaranteed;
saved stops and Google directions links remain usable on failure. Duration is a
movement estimate, excluding visits, breaks, and live traffic.

## Google Maps

Links use the documented [Maps URLs directions API](https://developers.google.com/maps/documentation/urls/get-started#directions-action)
with `api=1`, coordinates, travelmode, and ordered waypoints. Mobile browsers support
at most three intermediate waypoints. Therefore each link covers at most five
stops. Longer itineraries produce overlapping consecutive segments (1–5, 5–9,
9–10), retaining every leg without silently dropping intermediate stops. Google
recalculates its own road geometry; the link transfers locations, mode and order,
not the exact OSRM path. No API key or account authentication is required by this
site. The destination Google Maps app controls any navigation sign-in prompts.

## Sharing and import

The route dialog's sharing panel exports a UTF-8 JSON file or a share URL with
the same versioned `{v,n,m,s}` payload encoded as base64url in the fragment.
Only route title, travel mode, and ordered stop IDs/names/coordinates are included;
GPS, personal notes, and separately saved hotels are excluded. Links contain a
snapshot, not a synchronized shared itinerary. The fragment is not sent in HTTP
requests to the site host. Anyone given the link can read the itinerary.

Recipients can open a link, paste it or JSON, or choose a JSON file. A preview
lists destinations in order before explicit replacement of the existing route.
Imports require 1–10 unique valid stops, supported version/mode, bounded names,
finite coordinates in range, a 16KB input limit, and the existing 3500-character
cookie capacity. Cookie writes are verified before committing the visible state;
failure preserves the old itinerary and keeps the preview available for retry.
Imported routes support all existing editing, routing and Google Maps actions.
Native sharing is used where available, with clipboard and selectable-link
fallbacks. `verify_sharing.py` checks file/link roundtrips, Unicode, inert HTML,
cancellation, malformed data, mobile layout, and blocked-cookie recovery.

## Verification

The workspace's `verify_route.py` exercises detail-to-search-to-route selection,
pointer/keyboard sorting, cookie persistence, route geometry/legs, invalidation,
segmented Google links, maximum stops, clear/undo, mobile overflow, and failure
handling. Additional browser checks exercise real touch pointer events, stale
responses, invalid/oversized cookies, and the live routing service.
