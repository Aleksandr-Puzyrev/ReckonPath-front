# 0106. Mentor training and match replay

Date: 2026-12-13. Task: connect mentor training and match replay following the approved screen plan.

| # | Decision | Source |
| --- | --- | --- |
| 1 | After the arena rule and element cards, start the server training match using `POST /arena/queue` with `mode: training`. Use the live arena board and the training instructions. The training has no surrender or ranked rewards. Continue to the map tutorial unless the player already has a map or completed the tutorial. Skip bypasses the training as before. | Design 30.1, Part 1 §5.12, decisions 0037 and 0090 #1, backend `137056f`. Supersedes the training deferral in 0060 #12. |
| 2 | In match details, start with the full move history visible. Allow stepping, seeking and playing the logged moves on both maps. The server move log determines the order, labels and taps. | Design 32.4, backend `MatchView.log`. Supersedes the replay deferral in 0088. |
