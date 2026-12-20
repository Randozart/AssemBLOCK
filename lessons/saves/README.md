# World save recovery fixture

The teaching fixture saves a deterministic park generation with its
construction commands, initial crowd path mask, tick count, seed, and
project-owned asset identities. Loading verifies those inputs and rebuilds
object IDs, credits, FIFO and guest positions by replaying the recorded
construction and the bounded crowd clock.

The v1 fixture has a 24-tick replay window, an eight-cell crowd map, an
8 KiB save limit and up to 32 assets. It rejects malformed and future
generations. Recovery first checks the latest generation and then its
previous copy. Both save and load check canonical asset identities and the
same byte ceiling. If neither copy loads, recovery preserves an actionable
missing-asset diagnostic by relative path. The current
world is a value supplied by the caller, so a failed load cannot replace
it.

`recoveryFixture` takes only the current and previous export plus the available
asset identities. It returns the selected generation, its remaining credits,
the crowd after one additional tick, and the next random draw from the hosted
machine seeded with the saved RNG state. This makes the exercise reproducible
in a fresh session.

The browser exercise builds a path and a ride, exports two generations and
lets the learner damage the latest working copy while the original export
remains downloadable. Recovery compares the previous
generation’s credits, guest IDs and next random draw with the original export.
