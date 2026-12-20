# Ticket economy

Earn two stars in Inventory to unlock the Academy booth. The guest starts
with 42 credits and the till starts at zero.

1. Sell a ticket at 42. The wallet goes to zero, the till goes to 42, and
   the ledger gains one receipt.
2. Replay that receipt. The booth refuses the duplicate and keeps the
   balances and the receipt.
3. Rewind the sale. Both balances return to their starting values and the
   discarded event can be used again.
4. Try a price of 43. The wallet stays at 42, the till stays at zero, and
   the ledger remains empty. Check and save the attempt.

The three stars credit the exact sale, duplicate refusal, and the refusal
after rewind. Saved attempts replay the completed checks when reopened.

## Economy module

`admit(guest, price, eventId, ledger)` in
[`lib/economy/booth.bv`](../../lib/economy/booth.bv) returns an admission
with the event and replacement ledger, or a refusal code. Prices are
positive integers in the unsigned 16-bit credit range. The guest must
exist, the event id must be fresh, the guest must cover the price, and the
till must have room for the credit. Refusals leave the original ledger
available for retry. The event stores the prior wallet and till so
[`rewindTicketSale`](../../lib/economy/ledger.bv) restores them together
and discards only the last committed event.

## Reproduce the wallet guard

In the Academy booth, expand **Wallet guard · native fixtures**, prepare
the downloads, and run both cases with the local SYS-002 toolchain:

```sh
BRIEVC=/path/to/brievc node tools/native-compare.cjs ticket-exact.native.json ticket-exact
BRIEVC=/path/to/brievc node tools/native-compare.cjs ticket-unaffordable.native.json ticket-unaffordable
```

The native export starts with the wallet in `r0` and the price in `r1`.
`JLT` skips `SUB` when the price is higher than the wallet. Both targets
must return 0 at price 42 and 42 at price 43, preserve the price in
`r1`, and pass the harness's ABI canaries. The exported fixture bundles
carry source maps and build provenance is recorded in the runner report.
The Briev economy suite verifies the booth credit, duplicate detection,
atomic receipts and rewind across modules.
