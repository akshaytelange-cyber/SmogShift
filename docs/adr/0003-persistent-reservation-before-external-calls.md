# Persistent quota reservation precedes external calls

Accepted 28 November 2026. Reserve provider usage atomically in D1 against anonymous-user and global daily/monthly limits before every external attempt, including retries and provider-specific units; stop calls when storage fails, limits are exhausted or the kill switch is active. This trades some availability and conservative unused reservations for protection across restarts and concurrent requests, where in-memory counters and billing alerts cannot enforce the agreed financial boundary.

Use signed anonymous sessions and secondary IP throttling without mandatory registration. Numerical caps, reset periods, bounded token reservations and concurrent-request behavior require specification and validation against real provider allowances. See [MVP decisions](../MVP_DECISIONS.md).
