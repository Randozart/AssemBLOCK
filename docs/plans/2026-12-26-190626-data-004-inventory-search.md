# DATA-004 Inventory search and measured probes

Created: 2026-12-26T19:06:26+01:00 (Europe/Amsterdam)
Baseline: e52574b. Related: DATA-003 and Academy systems package DATA-004.

Add a search exercise beside the shared Inventory track. Trace linear and binary probes on the same list, allow unsorted input and ordered insertion, demonstrate misses and first-match duplicates, and plot probe counts as input doubles.

Use real probe events as the count source. Validate ordering separately and disclose its cost boundary. Keep this exercise separate from program and attempt ownership. A binary search on unsorted data, incorrect duplicate index, or a displayed count that differs from the trace falsifies the design.

Verify empty, singleton, duplicates, misses, insertion, comparison counts and bounds. Browser smoke covers sorting, trace stepping and the growth plot. Run the full repository gate before publishing.

The Inventory disclosure supports scan, binary search, absence, sort and ordered insertion. The comparison bars are derived from real search traces for 4 through 64 keys.

2026-12-26T19:08:46+01:00 (Europe/Amsterdam) — The browser probe required an explicitly typed list for growth sizes. Place the row class on the repeated child so the rendering and smoke test see all five rows.
