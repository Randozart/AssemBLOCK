# DATA-003 shared project memory blocks

Created: 2026-12-26T16:51:36+01:00 (Europe/Amsterdam)
Baseline: 01942b0. Related: DATA-003 authored execution plan.

Add typed quantity-load and quantity-store instruction forms with stable IDs and checked selected/fixed record operands. Verify Project v1 can round-trip these forms before the shared editor is allowed to create them. Regular arithmetic stays on the existing ADD instruction.

Persist an explicit operand instead of embedding semantics in display text. Scope these teaching forms to the Inventory runner and distinguish their preview from portable code emission until the general memory emitter accepts the same document operands. Rejected malformed operands, missing IDs or a change to older project bytes falsify the codec contract.

Run Project tests, memory tests, formatting and full application test gates. Keep evidence in ~/.local/state/assemblock-verification/data-003-project.
