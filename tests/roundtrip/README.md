# SRC-002 round-trip fixtures

`import.bv` embeds the experiment's byte fixtures so the test remains
independent of native filesystem assumptions. The fixtures cover:

- Canonical LF source with no final newline and an exact no-edit parity check.
- A CRLF-heavy source with comments, blank lines, target `targ` rows, an opaque
  macro block and an opaque `raw` block; all 19 lines and 18 CRLF terminators
  must round-trip exactly.
- Isolated edits to instructions, comments, labels, site rows, macro lines and
  raw lines; every byte outside the targeted range must remain unchanged.
- Multi-edit rebuild using only bytes, ranges, edits and digest—no editor
  layout input—followed by re-import metadata checks.
- An unknown instruction that remains editable as opaque source with simulation
  disabled, then becomes simulatable after replacement with a known row.
- Stale-digest conflicts preserving both current external bytes and the
  tentative local candidate, plus invalid range/edit negatives.
- Alternate branch syntax, empty input, final newline and digest sensitivity.

The dated adoption decision is
[2026-12-20-src-002-source-first-adoption.md](../../docs/decisions/2026-12-20-src-002-source-first-adoption.md).
