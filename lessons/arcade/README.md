# Grid Catch

Earn two stars in **Pixels** to unlock the Academy arcade. The teal player
starts on the bottom row. Movement and Wait each advance one simulation
tick, and the amber target moves along the top row every fourth tick. Catch
it within 24 ticks. Pause freezes the match and ignores movement until
Resume. A collision credits one point and ends the match.

Catch the target for one star, catch it within four ticks for a second,
and compare the 30 and 60 FPS replay checkpoints for the third. The
sound preview is a tick-stamped PCM cue rendered to a WAV resource after
a catch. Native media controls give the player control over playback.
Replay and reopened attempts are silent.

The Briev match fixture consumes the same move sequence at either
presentation cadence. A checkpoint includes player tile, target tile,
and score. The scheduler retains accepted backlog and limits work per
advance. Invalid moves and paused inputs cannot append to the recording.
