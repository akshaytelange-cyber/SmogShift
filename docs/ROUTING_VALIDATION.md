# Routing validation — 28 November 2026

## Capability outcome: disabled, with local fallback

No HeiGIT key is installed in the project. Current hosted Matrix V2 endpoint/authentication, account renewal periods, request-versus-element charging, terms and Mumbai route quality are unverified. Owner-reported 2,000 Directions / 500 Matrix totals are not treated as daily or monthly allowances. No request was sent and no key/account, billing or Directions fallback was created.

Public [plans](https://openrouteservice.org/plans/) and [terms](https://openrouteservice.org/terms-of-service/) redirect to the new HeiGIT account application and expose no readable quota details through the web reader. Do not substitute legacy public quotas for those private account facts. The owner can enter the existing key into ignored `.dev.vars` and supply non-secret endpoint/account reset and unit details; keep external dispatch off until validation.

The production `/api/routes` boundary currently returns known destination IDs, deterministic straight-line proximity to the mapped center, null route distance/time and a keyless [Maps URL](https://developers.google.com/maps/documentation/urls/get-started). It sends no upstream request. Maps opens only when the user follows its link; it does not return travel time to SmogShift. Mode is preserved and no precise origin is encoded in the handoff URL. A mapped polygon center is not a verified entrance, and access/bookings need checking.

## Tested contract, distinct from live evidence

The [openrouteservice backend matrix documentation](https://giscience.github.io/openrouteservice/api-reference/endpoints/matrix/) describes explicit source/destination indexes and second-based durations. Fixture transport tests follow that shape, with meter distances requested explicitly. These fixtures are not proof of the current hosted HeiGIT API. One origin and up to five unique source-backed destination IDs are accepted. Invalid IDs, unsupported mode and out-of-area origin fail validation before dispatch.

A future validated transport must use the persistent gateway with both requests and origin×destination elements, a shared Matrix pool, verified bounded units and caps below account headroom. The adapter cannot be enabled just by entering a key or flipping an environment flag. Production installs no Matrix transport. Null, incomplete or malformed cells keep the matching ID and local fallback; dimensions must match exactly. Errors and timeouts retain their reservations, without retries or paid/Directions fallback. Proposed ceilings remain global 5/minute, 50/day and 500/month, session 5/day and 20/month, reduced as real accounting requires.

Actual-D1 Worker fixture tests prove element-limit enforcement, ID association, null cells, finite units, five-result bounds and zero dispatch in the disabled outcome. Destination/result UI integration remains Ticket 11. Live walking/driving evidence is deliberately absent and remains a release limitation if in-app route estimates are claimed.
