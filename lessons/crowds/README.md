# Reopen the Route

Earn two stars in **World** to unlock the crowd project. Inspect the
stranded guest, then open tile 1 or tile 5 to reconnect the two rows to
the ride. Watch the guests board one at a time and replay the arrivals
to verify queue order and capacity. The inspection shows the unchanged
position at the blocked tick.

The bounded simulation uses deterministic breadth-first routing over a
small cell map, a stable neighbor order, and a generation-aware FIFO.
A blocked guest keeps their position. Accepted path repairs make the
route reachable again. The fixture refuses repeating an already
committed tick and preserves the guest list across route and dispatch.
