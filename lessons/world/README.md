# World Editor

Earn two stars in **Arcade** to unlock the park site. Select tile **1,0**
and build a **Path** for 2 credits. Select **1,1** as the upper-left
corner of a 2 × 2 ride and build it for 30 credits. A ride needs a flat,
empty footprint and an adjacent path at the same elevation.

Every accepted purchase publishes the entire footprint, cost and new
object ID together. An overlapping footprint or a refusal leaves all
tiles and credits intact. Moving the camera changes the projection and
screen coordinates while the selected ride keeps its ID. Replay rebuilds
the terrain from its ordered construction record. Saved attempts reopen
with the same objects and budget.

The scene uses integer isometric diamonds over a six-column, four-row
terrain. Tile buttons select coordinates directly. The geometry API also
accepts screen points, clips projection to the view, and resolves a
shared edge to the frontmost painted tile. A later tile in paint order wins
an equal-depth tie. The elevated corner exercises height-aware projection.
