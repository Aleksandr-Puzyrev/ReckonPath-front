# 0087. Backend fields for the design, adopted on the client

Date: 2026-12-09. Asked by: check of `docs/backend-handoff/design-backend-requirements.md` against the backend. Answered by: developer.

The backend commit `c4a9e89` («align game API and shop visuals with design», deployed on the dev server) answers requirements #2–#10 and part of #1. The fields enter `contracts/openapi.yaml` with this decision (rule 10: the backend swagger is not the client contract).

| # | Field | Client | Design |
| --- | --- | --- | --- |
| 1 | `EventSummary.joined`, `rank` | The Home event banner shows «Место N» (`competition.place`) or «Ты участвуешь в событии.» (`competition.joined`); track progress stays a requirement. | 19.1 |
| 2 | `EventSummary.accent` | The banner gradient runs from the event colour to the `liveEvent` end colour; without a valid colour — `liveEvent`. | 19.1 |
| 3 | `DailyDay.board` | The «Сегодня» card previews the day's board and shows «7×7 · 2 цели», the elements and «лимит N ходов · 3★ до M»; the closed-cell placeholder (0083 #1) stays for an older server. | 20.1 |
| 4 | `DailyEntry.timeMs` | Leaderboard rows show the time «0:41». | 20.1–20.2 |
| 5 | `medianMoves` (leaderboard, day) | «в среднем N» beside «Твоё место — после попытки». | 20.1 |
| 6 | `scope=country` | A «Страна» tab between «Все» and «Друзья». | 20.1 |
| 7 | `DailyHistoryDay.status` | Lost days get a red outline and the «поражение» legend item (supersedes 0061 #7). | 20.1 |
| 8 | `replay`, `DailyGame.practice` | After a win «Сыграть ещё (без награды)» opens a practice game; its result shows «Переигровка — без награды и лидерборда» without the place, streak and rewards. | 20.2, 20.6 |
| 9 | `Leaderboard.around` | Arena leaders: top 3, «…», then my neighbours with my row (0084 #2). | 13.1 |
| 10 | `ShopItemView.image` filled from `preview` | Already shown by the client (0022 #1); hidden elements and profile items now get server pictures. | 22.1 |

New texts come from the design: «Сыграть ещё (без награды)», «Переигровка — без награды и лидерборда», «Страна», «в среднем N», «поражение», «лимит N ходов · 3★ до M».
