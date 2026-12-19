# Inventory project: record 7

This lesson is the **Inventory** stage of the AssemBLOCK Academy campaign.
It combines a structure layout, an indexed array, a watched store and reversible
memory history.

## Layout

The reference inventory layout is a natural 8-byte record:

| Field | Width | Offset | Notes |
|---|---:|---:|---|
| `sku` | 2 B | 0 | little-endian |
| `quantity` | 1 B | 2 | the watched field |
| `price` | 4 B | 4 | one byte of natural padding at offset 3 |

Ten records occupy `10 × 8 = 80` bytes starting at address `4096`. The address
of `record[index].quantity` is:

```text
4096 + index * 8 + 2
```

For record 7 the record begins at `4152` and `quantity` is at `4154`.

## Assignment

1. Inspect record 7 and its initial quantity (`65` in the deterministic
   fixture).
2. Choose an operation:
   - **Restock +2** changes `65 → 67`.
   - **Sell 1** changes `65 → 64`.
   - **Set** writes the entered positive amount.
3. Commit the update through the typed indexed MEM-006 store. The
   `inventory-quantity-watch` subscription covers `[4154, 4155)` and must fire
   once after the committed write.
4. Rewind the event with MEM-010. Record 7's quantity returns to `65` and all
   **79 unrelated bytes** (the other nine records, other fields and padding)
   must match the original snapshot exactly.
5. Check and save the attempt. The three stars correspond to:

| Criterion | Earned when |
|---|---|
| Deliver | Record 7 quantity updates through the indexed store |
| Preserve | The quantity watchpoint fires on the committed write |
| Compact | Rewind restores record 7 and every unrelated byte |

## Fixture contract

`inventoryFixture(layout, index, operation)` in `src/academy.bv` returns an
`InventoryFixture` with the expected byte delta, before/after/restored
quantities, record hex snapshots, unique watch hit IDs, rewind flags, compared
byte count and 0–3 score. It is pure and does not depend on saved attempts.

Invalid selections are rejected with an explanation and score zero:

- `index-out-of-range`: index 10 (or a negative index) is outside `0–9`.
- `invalid-operation`: kind must be `restock`, `sell` or `set`.
- `invalid-amount`: amount must be positive.
- `inventory-underflow`: a sale would make quantity negative.
- `quantity-overflow`: the new quantity does not fit the field width.

An out-of-range selection never writes memory, never changes unrelated bytes
and never replaces a previously saved Academy best or attempt list.
