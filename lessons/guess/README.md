# Number guessing: higher or lower

This lesson is the **Guess** stage of the AssemBLOCK Academy campaign.

## Contract

The two source inputs are:

| Register | Meaning |
|---|---|
| `r0` | the current guess |
| `r1` | the seeded secret |

The program must leave a verdict in `r0` and preserve `r1`:

| Comparison | Exit verdict |
|---|---|
| guess is lower than the secret | `0` |
| guess equals the secret | `1` |
| guess is higher than the secret | `2` |

The campaign replays a deterministic sequence of guesses. It stops at the first
exact guess (`terminal: "exact"`) or when the supplied guesses are exhausted
(`terminal: "exhausted"`). A correct guess exits through the same `done:` label
so the final branch and exit are visible in Listing, Graph and the debugger.

The seeded secret is deterministic:

```text
secret(seed) = ((seed * 37 + 11) mod 50) + 1
```

The checked fixtures are:

| Seed | Secret | Guess | Expected branch | Verdict |
|---:|---:|---:|---|---:|
| 7 | 21 | 9 | low | 0 |
| 7 | 21 | 21 | exact | 1 |
| 7 | 21 | 42 | high | 2 |
| 23 | 13 | 4 | low | 0 |
| 23 | 13 | 13 | exact | 1 |
| 23 | 13 | 30 | high | 2 |

`guessFixture(seed, [9, 42, 21, 3])` therefore produces the branch trace
`[low, high, exact]`, final branch `exact` and terminal status `exact`; a
sequence with no exact guess ends as `exhausted` at its final branch.

## A working shape

[`example.bad`](example.bad) shows the reference decision tree. In Developer,
build it bottom-up if you are using forward labels: create `done:` first, then
the handler labels, then insert the comparisons before them. The graph view
shows the low, exact and high exits; set a breakpoint on a branch to stop
before it executes, Step once, then Run to the next visit.

The Academy evaluator gives this assignment a bounded 4,096-step budget per
guess. A loop that never reaches `done:` stops with
`timeout: execution budget exhausted`, earns no stars, and leaves your program
intact in the editor so you can repair it and check again.
