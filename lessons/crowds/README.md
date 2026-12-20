# Reopen the Route

Earn two stars in **World** to unlock the crowd project. Inspect the
stranded guest, then open tile 1 or tile 5 to reconnect the two rows to
the ride. Watch the guests board one at a time and replay the arrivals
to verify queue order and capacity.

The first simulation tick supplies the guest's route status to a short
assembly probe. When the route is blocked, `JNZ` takes the blocked branch
and the debugger pauses at its stable source breakpoint. The guest remains
on tile 0 and the position watch sees no write.

A successful repair takes the other branch. The guest's first move commits
through `store.u8` to a one-byte teaching mirror at address 4096. The write
watch pauses on that address and shows `0 → 1` for the top route or `0 → 4`
for the lower route. The simulation owns the guest record and the mirror
exposes the tile as a byte learners can inspect. Opening an already open
tile leaves the route blocked, which the same probe reproduces.

The bounded simulation uses deterministic breadth-first routing over a
small cell map, a stable neighbor order, and a generation-aware FIFO.
Accepted path repairs make the route reachable again. The fixture refuses
repeating an already committed tick and preserves the guest list across
route and dispatch.
