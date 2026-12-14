# 0109. Catalogue error and loading states

Date 2026-12-13. Task continuation of the redesign.

| # | Decision | Source |
| --- | --- | --- |
| 1 | Show the catalogue error with the reason, retry action and any available diagnostic code, HTTP status and server request ID. Retry shows the card skeleton, then opens the loaded catalogue. | Design 33.2, Part 1 §8.2 |
| 2 | Shape leaderboard placeholders like the loaded rows. Animate the leaderboard and catalogue placeholders with a 1200 ms sweep. With Reduce Motion enabled, show static placeholders. | Design 33.2–33.3, Part 3 §7.5 and §8.2 |
