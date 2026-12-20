# Sprite comparison fixtures

`blitter.bv` compares the Briev indexed renderer and its binary-alpha
candidate byte for byte, including row padding and changed bounds. The
partial-alpha case checks that fallback keeps scalar rounding.

`x86-blitter.test.cjs` runs a separate, fixed native witness on Linux x86-64
with SSE2. GNU C compiles the scalar loop with auto-vectorization disabled.
Two handwritten SSE2-intrinsic loops compare interleaved RGBA with a separate
color and mask layout. The packed alpha byte is either zero or 255. The
fixture checks actual SSE2 instructions in the static executable before
running it in networkless Bubblewrap under CPU, wall, memory, file and output
limits. It skips if the hardware, toolchain or isolation is unavailable.

The three variants process the same six clipped placements and agree at every
full-frame checkpoint, including padding. A destination-oriented native loop
and independent JavaScript source-oriented replay check the result before
ranking; an unequal checkpoint fails the run. The data and commands are
fixed repository fixtures.

Each observation contains 100 replays. The protocol rotates variant order,
uses five warmups and records 21 samples per variant against
`CLOCK_MONOTONIC`. It reports all samples, median and p95 in nanoseconds,
machine and tool identity, and workload, artifact and checkpoint hashes.
A variant qualifies only if its median improves and its p95 stays at or below
the scalar reference. The fixture measures their pre-expanded pixel loops.
It does not include sprite expansion time, browser rendering or the rest of
the park simulation.
