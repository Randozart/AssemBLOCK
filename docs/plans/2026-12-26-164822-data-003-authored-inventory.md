# DATA-003 authored Inventory execution

Created: 2026-12-26T16:48:22+01:00 (Europe/Amsterdam)
Baseline: 0063ffb. Related: DATA-003 package and DATA-002 alignment/address plan.

Build the pure execution boundary for authored Inventory blocks. Execute a small typed load/add/store sequence against the existing memory and watchpoint engine. A fixture supplies record index and restock amount, and an independent grader runs the same sequence against records 7 and 2. Capture reversible snapshots for the actual executed blocks. Integrate with the shared track after proving this boundary.

Leave the legacy form and its saved attempts usable during cutover. Use typed operands instead of encoding memory instructions in authored display strings or adding unverified operations to the existing project format. An ignored watchpoint, mutated unrelated byte, hard-coded address accepted on both fixtures, or inexact rewind falsifies the design.

Verify authored ordering, different seed indices and amounts, address refusal, unrelated watchpoint silence, exact history rewind and replay, and repository format/build tests. Evidence lives in ~/.local/state/assemblock-verification/data-003-authored.

## Integration boundary

Expose load and store as typed memory blocks before accepting them in the shared project format. Both renderers and the execution router must understand the operands before the editor emits persistent documents containing those blocks. Keep the existing Inventory proof reader for legacy attempts and require fresh execution of any new submitted block program against both fixtures. Present watch and rewind as separate guided repairs after the initial update exercise.
