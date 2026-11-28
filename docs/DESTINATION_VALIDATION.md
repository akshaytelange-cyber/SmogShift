# Mumbai destination validation checkpoint

Reviewed **28 November 2026** for Ticket 07. **No verified destination dataset was acquired.** Real Mumbai park IDs, coordinates, current access and opening hours remain unverified. Do not present fixture entries as checked places or claim representative locality coverage.

## Acquisition outcome

The approved scope is Mumbai, with walking, jogging, children's play, sports and family outings. The current locality selector includes Bandra West, Andheri West, Dadar and Colaba. These labels are product context, not validated destination coordinates.

A single bounded query was prepared for the public Overpass endpoint `https://overpass-api.de/api/interpreter`:

```overpass
[out:json][timeout:25][maxsize:8388608];
nwr[leisure~"^(park|playground|recreation_ground|pitch)$"][name](18.89,72.79,19.15,72.90);
out center tags 160;
```

The bounding box is a query constraint, not a verified municipal boundary or locality definition. This selects named candidates only; output could be truncated at 160 elements and is not complete coverage. An Overpass center is a geometry bounding-box center, not a verified entrance or walkable access point.

Conservative acquisition budget: at most **two acquisition requests per minute, three total attempts**, no parallel acquisition, no automatic retries; stop on blocked access. The prepared request used an identifying `SmogShift/0.1` User-Agent, timeout and small memory limit. No account, billing, purchased data or dependencies were involved.

| Attempt | Outcome | Evidence |
| --- | --- | --- |
| 1 | Sandbox PowerShell POST failed immediately | `Invoke-WebRequest: No such host is known.` No response data was received. Work occurred shortly after the recorded UTC checkpoint `2026-11-28T11:16:11.0481667Z`; exact dispatch time was not retained. |
| 2 | Scoped escalation requested for the same bounded POST; tool call aborted by user after approximately 489 seconds | No successful result or provider response was returned. This is conservatively counted as an attempt; it does not establish that the provider received a request. |
| 3 | Not attempted | Parent requested an immediate checkpoint and no more acquisition. |

No fallback host, repeated blocked operation or fabricated replacement was used. No `src/data/mumbai-places.json` was successfully created by this research task. If a file exists from later work, verify its provenance separately. The failure establishes an environment/access blocker, not an Overpass service outage or absence of Mumbai places.

## Official sources reviewed

All links below were successfully opened through the web tool on 28 November 2026. Documentation access did not yield verified feature-level place data.

| Source | Finding and practical consequence |
| --- | --- |
| [Overpass API user manual: Commons](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html) | Public capacity is shared, rate limits/load shedding apply, and ordinary apps should not rely on public instances as their ongoing backend. Use a small offline acquisition and local discovery. The manual's broad guidance is not a reserved allowance or reliability guarantee. |
| [OSM wiki: Overpass API, public instances](https://wiki.openstreetmap.org/wiki/Overpass_API) | Lists the main endpoint, asks for an identifying User-Agent/Referer, caching and rate limiting, and cautions about overload and parallel scripts. The project budget is far smaller than published broad allowances. |
| [OSMF API usage policy](https://operations.osmfoundation.org/policies/api/) | The core editing API is intended for editing; read-only applications should use suitable alternatives, with service-specific policies. Do not treat open data licensing as unrestricted use of hosted infrastructure. |
| [OpenStreetMap copyright and license](https://www.openstreetmap.org/copyright) | OSM data is under ODbL. Attribute contributors and explain the license; data distribution should include a direct license link. No data accuracy or access guarantee follows from inclusion in OSM. |
| [ODbL 1.0 legal text](https://opendatacommons.org/licenses/odbl/1-0/) | Sections 4.2–4.6 cover notices, derivative-database share alike and access to machine-readable data or alterations. Treat an adapted/extracted destination database conservatively as ODbL data, retaining notices and offering the complete small derived dataset without charge when publicly used. This does not automatically license application source code under ODbL. |
| [OSMF attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) | Attribution placement depends on the use. Plan visible attribution with destination results plus notices/license in distributed data and documentation; final deployed presentation remains to be checked. |
| [OSM leisure=park](https://wiki.openstreetmap.org/wiki/Tag:leisure%3Dpark), [leisure=playground](https://wiki.openstreetmap.org/wiki/Tag:leisure%3Dplayground), [leisure=recreation_ground](https://wiki.openstreetmap.org/wiki/Tag:leisure%3Drecreation_ground) | These describe mapped feature kinds, not verified permission for every activity. Generic park tagging alone does not prove sports equipment, a children's play area, a jogging track, current access or opening hours. |

Intended attribution: **© OpenStreetMap contributors** linked to the [copyright page](https://www.openstreetmap.org/copyright), with **Open Database License (ODbL) 1.0** linked directly to the [license](https://opendatacommons.org/licenses/odbl/1-0/). Keep the data license distinct from the application's code license. Retain source element URLs, retrieval date and original relevant tags in any future dataset. No copy of third-party commercial map coordinates or hours has been taken.

## Handoff and pending verification

The next authorized acquisition must begin with an explicit remaining-budget decision; this checkpoint is not an instruction to retry. Check the filesystem for partial output before reusing any file. A successful acquisition must be checked for provider error/remark, output truncation, duplicate node/way representations and in-bounds finite coordinates before curation.

For each retained candidate record the real `osm/<type>/<id>`, unmodified source name, coordinates and coordinate meaning, kind, source URL, retrieval timestamp and minimal original tags. Missing access stays `unknown`; do not assume public access from a park name. Missing/unparsed hours stay unknown, separately from explicit closure. Unknown fees, facilities, hours and entrances require a check-before-visiting cue. Known restricted/private places must be excluded from ordinary recommendations.

Only source-supported activity mappings should be enabled: children's play needs playground evidence; sports needs a suitable sport/pitch/recreation facility rather than a generic green area. Walking/family-outing park suitability is a disclosed product heuristic, not a verified facility promise; jogging requires additional appropriate evidence or explicit uncertainty. No candidate receives invented AQI, route distance, travel time or opening hours.

Pending manual checks: real candidates in more than one representative approved locality; feature/map comparison; entrance/access suitability; activity compatibility; coverage at proposed 1/3/5 km radii; dataset byte size and final attribution. Pending implementation verification is owned by the main agent: schema/discovery/activity/radius/access/hours/duplicate/no-result fixtures. This research task ran no discovery tests and added no code or dependencies. Ticket 07 cannot be marked fully validated from this checkpoint.
