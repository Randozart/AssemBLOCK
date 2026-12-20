# Pixel Editor

Earn two stars in **Tickets** to unlock this Academy job. The runway is
the second row of a 4×4 RGBA canvas. Select **Teal** and paint each tile
in that row. Leave every other pixel transparent.

Tap a tile or tab to it and press Enter. Focusing a tile shows its RGBA
bytes and the offset it would have in the 20-byte-stride framebuffer.
The frame checksum covers only visible RGBA bytes in row-major order.

The first star requires the four runway pixels to match the teal ink.
The second requires every other pixel to remain transparent. Choose
**Replay strokes** to check the exact image again and earn the third
star. **Clear canvas** clears the current strokes and replay result.
Saved attempts contain the ordered tile and palette selections and can
be reopened after a reload.

[`paintFixture(commands, palette)`](lesson.bv) returns the image and
checksum with exact-pixel outcomes. Each command selects an integer
column, row and palette index. An invalid command rejects the entire
batch before any stroke is applied. An out-of-image incremental edit
leaves the previous accepted image unchanged. Native tests exercise
these refusal cases, and Chromium tests paint the same line with Enter
and touch at different widths.
