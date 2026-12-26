# UI structure

Academy and Developer share the block track in [index.rbv](../../index.rbv).
The root declares the live browser state, composes the view, and connects
events to transactions. [assemblock.css](../../styles/assemblock.css) owns the
shared styles and theme selectors.

| Layer | Responsibility |
|---|---|
| `src/` | Program, execution, grading, storage and export contracts. Domain state moves through explicit inputs and results. |
| `src/controllers/` | Feature state transitions and projections, such as the bit lab and Academy attempt rows. Inputs come from the caller. |
| `src/view/` | Rows and display labels derived from domain values. Stable row keys let Briev update existing DOM elements. |
| `index.rbv` | Bound state, browser event and storage calls, and ordering of cross-feature transactions. |

Keep a single publication path for each derived binding. For example,
`sync_attempt_view` publishes Academy attempt rows. Its controller takes
explicit attempt data, and the root loads the browser records. The project
autosave and recovery transactions coordinate browser reads and writes using
the [project format](project-format.md) and storage contracts. The track,
preview and export derive from the same structured program model.

Put new display-only calculations in a view module and test them with explicit
inputs. Put feature transitions in a controller when they have cohesive state
and can be exercised independently. Keep transaction ordering at the root where
a single event coordinates multiple features. Preserve existing DOM identifiers,
row keys and save keys when moving code across these boundaries.
