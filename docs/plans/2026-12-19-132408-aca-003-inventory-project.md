---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T13:24:08+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "c71c8e986f7fcd4f47b0ad4aefbe5c6647b0ca92"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-130438-mem-010-reversible-memory-history.md", "docs/plans/2026-12-19-122257-mem-009-memory-watchpoints.md"]
---

# aca-003-inventory-project

## Purpose

Implement ACA-003 Inventory project: add a structure layout, indexed record array, watched quantity store and MEM-010 rewind simulation in inventoryFixture; expose a fifth Academy stage with an interactive inventory lab, scoring, saved attempts and useful out-of-range rejection.

## Approach and alternatives

Extend src/academy.bv with inventoryLayout, InventoryOperation, InventoryFixture and inventoryFixture(layout,index,operation). The fixture validates the layout and record range, seeds a deterministic ten-record AddressSpace, loads record[index].quantity through a typed indexed MEM-006 expression, commits a watched store via MEM-009, records the event in MEM-010 history, rewinds it, and verifies exact restoration plus all unrelated records. Score 0 for invalid input/range, with 1–3 stars for committed update, watched hit and exact rewind/unrelated preservation. Add the fifth 'inventory' assignment to the Academy catalog. Add lessons/inventory documentation. In index.rbv add stage 5 and an Inventory lab with record input, restock/sell/set controls, inspect/update/rewind actions, byte/value readouts, criteria, and inventory-specific attempt storage using compact score strings so out-of-range attempts cannot overwrite a saved best. Add pure tests in tests/academy.bv and browser smoke coverage; update docs and queue.

- Could add memory instructions to the register Document simulator, but MEM-006 intentionally keeps MemorySession separate and ACA-003's interface is inventoryFixture rather than a new program opcode. A dedicated fixture and lab exercise real layout/index/watch/history primitives without destabilizing existing program execution. Attempts for inventory can store the earned star score compactly rather than forcing an unrelated project JSON.

## Scope and documentation

src/academy.bv, index.rbv, lessons/inventory/, tests/academy.bv, smoke.cjs, Makefile if needed, README.md, CHANGES.md, docs/architecture/memory-model.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md, and this plan.

## Verification

- brievc check src/academy.bv and index.rbv; tests/academy.bv covers inventoryFixture record 7 update delta, watched store, rewind restoration, unrelated-record comparison, out-of-range explanation, invalid operations and score; Playwright Academy smoke opens stage 5, inspects record 7, performs/reverses an update, verifies bytes and watch status, saves an attempt, then rejects an out-of-range record without changing the saved best/attempt count; full reviewed-compiler make test, docs check, smoke syntax, format, diff and Praetor gates.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T13:24:08+01:00 — Plan created before implementation.

- 2026-12-19T13:57:28+01:00 — Implemented ACA-003 in src/academy.bv, index.rbv, lessons/inventory, tests/academy.bv and smoke.cjs; added fifth Academy Inventory stage with structure/indexed layout, watched store, history rewind, scoring, saved attempts and out-of-range rejection. Final review-tree make test with reviewed Briev dce1ec30 passed 6/6 format tests, 149/149 Briev tests across 22 suites, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke checks. Docs, syntax, format, diff and Praetor gates passed.
