# 0108. Event details and arena emotes

Date 2026-12-13. Integration confirmed by the developer.

| # | Decision | Source |
| --- | --- | --- |
| 1 | Show personal progress, membership and prize status from the authenticated event response. Use list progress with older responses. Show covers on event details and public previews. Resolve map names and positions by ID, including on reopened attempts. | 0067, 0099, backend `1a98198`, handoff #1, #16, #17 |
| 2 | Send the six approved emotes and opponent mute requests over the arena WebSocket in live duels between players. Show each emote for 1.5 seconds with its sound. Wait five seconds between sends and display mute status from the server. | 0034, 0095, Part 3, design 16.9, backend `bdfdbf2`, handoff #12 |
