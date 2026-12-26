# DATA-002 alignment and padded record addresses

Created: 2026-12-26T15:41:20+01:00 (Europe/Amsterdam)
Baseline: c3167db on main. Related: DATA-002 package and 2026-12-26-143013-data-002-read-two-bytes.md.

Complete the read-only DATA-002 teaching sequence in the existing Load memory sidecar. Ask for a prediction about strict two-byte alignment on the selected cell. Present two inventory records and let the learner predict their price field addresses or predict a refusal. Use existing memory access policy and layout fieldAddress for verdicts, including checked overflow.

Keep alignment and record addressing in separate disclosures so they can be attempted independently. Reuse the canonical inventory layout so the next chapter inherits the same field widths and padding. A second memory engine or separate lab would introduce a new model. A mismatch between feedback and the engine, any changed strip bytes or registers, or a successful invalid address falsifies the behavior claims.

Verify odd/even and incomplete word reads, first and last padded records, negative and one-past-end indices, address overflow, browser feedback and preserved registers. Run compiler check/freshness, Praetor, queue self-tests, format and full make test. Keep evidence under ~/.local/state/assemblock-verification/data-002-addresses. Publish the exact tested bundle.

Implementation uses the existing Load strip for alignment and the Inventory schema for read-only address predictions. The two exercises leave the current one-byte assignment and durable progress intact.

2026-12-26T15:54:13+01:00 (Europe/Amsterdam) — Browser lowering rejected a Boolean argument compared with a local Boolean in predictWordAlignment. Use explicit Boolean branches and rerun the gates; the first build log records the invalid IR diagnostic.

2026-12-26T16:06:59+01:00 (Europe/Amsterdam) — The first browser candidate routed decimal text input to the example selector because the selector was the only transaction assigning the input binding. Give the input a dedicated String transaction as its single writer and clear it through that transaction when changing examples.

2026-12-26T16:07:43+01:00 (Europe/Amsterdam) — Retain typed guesses when changing examples and clear their feedback. The existing select-value helper only applies to select elements.
