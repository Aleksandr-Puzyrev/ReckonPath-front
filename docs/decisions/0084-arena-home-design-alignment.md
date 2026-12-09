# 0084. Arena home aligned with the design

Date: 2026-12-08. Asked by: «подогнать экраны под дизайн» task, Arena. Answered by: developer.

Design: `design/Reckon Path Arena.dc.html`, screens 13.1–13.6. Spec: Part 4 §8.1.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | League emblem | A hexagon in the league colour with a dark inner hexagon and the division numeral (design 13.1). Supersedes 0031 #9; every `LeagueEmblem` (arena hero, league moment, season summary) changes. | design 13.1, 0031 #9 |
| 2 | Leaders around the player | Backend requirement #9 (`around`). Until then: top 3, «…», my row, in one card with dividers. | design 13.1 |
| 3 | Hero stats | Three translucent tiles, values in the display font. | design 13.1 |
| 4 | Fight buttons | «В БОЙ» is the primary gradient button; «Против карты» is a narrower secondary one. | design 13.1 |
| 5 | Format line | «Формат лиги: 7×7 · 2 цели · 7 с на ход», with plural forms of targets (fixes «1 цели»). | design 13.1 |
| 6 | Season track | A coloured reward tile, a ✓ band under a claimed reward, a filled «ЗАБРАТЬ» on a claimable one, a highlighted border on a claimable card. | design 13.1 |
| 7 | Match history | The trophy change in green for a gain and red for a loss. | design 13.1 |
| 8 | States 13.2–13.6 | Restyled to match; behaviour unchanged. | design 13.2–13.6 |
