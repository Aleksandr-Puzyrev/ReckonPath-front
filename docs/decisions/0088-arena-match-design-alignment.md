# 0088. Arena match flow aligned with the design

Date: 2026-12-09. Asked by: «подогнать экраны под дизайн» task, arena match screens. Answered by: developer.

Design: `design/Reckon Path Arena.dc.html` 15.1–15.5, `design/Reckon Path Arena Match.dc.html` 16.x and 17.x, `design/Reckon Path Extra.dc.html` 32.x. Spec: Part 4 §7 (search, match, result), Part 5 §4.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Stuck match on the emulator | Debugged first: the arena socket gave up when it opened before the first token, and the match screen waited forever on a 404 of the current match. Fixed before the redesign (`arena-socket.ts`, `load-match.ts`). | — |
| 2 | Emotes (16.9) | Not on the backend (no WS messages, no phrase set). Backend requirement #12; the «Эмоции» button is not added until the server supports it. | design 16.9, spec Part 7 §8.2 |
| 3 | Map preparation phase | No design. Restyled in the same style: a header with the timer ring, map choice as cards with mini previews, primary «ГОТОВ», «Сдаться» as a text button. | 0060 #10 |
| 4 | Search and VS | As in the design: header with back and «Поиск соперника»; radar with a gradient sweep and the player's avatar in the centre; one line «0:07 · 7×7 · GOLD · 2 цели» (plural fixed); primary «ИГРАТЬ ПРОТИВ КАРТЫ» from 10 s; «Сигнал захвачен» once the bot is due. VS: two halves in the player colours split by a diagonal, avatar tiles with a coloured frame, league emblem with «GOLD I · 2 910 · «титул»», «VS» in a circle, «Жребий…» pill. Behaviour and timers unchanged. | design 15.1–15.5 |
| 5 | Match | As in the design: rival card with the timer ring, «LEAGUE · signals» line and the «ТВОЯ КАРТА» mini map; a small turn pill; own card with the bomb counter; «Флажок» and «Меню» with icons. Behaviour unchanged. | design 16.1–16.8 |
| 6 | Result | Title in the outcome colour, both maps, trophy card with the emblem and the division bar, reward chips, «ЕЩЁ БОЙ», «На арену», «+ В друзья», «⋯». Division promotion (17.5) is a full-screen moment with a large emblem. | design 17.1–17.6 |
| 7 | Annulled match, return to a match, match details (32.x) | Restyled to the same look; behaviour unchanged. | design 32.x |

## Consequences

Texts the design shows and Part 5 does not have («Поиск соперника», «Сигнал захвачен», «Соперник не найден за N с — играем с тренировочным», «ТВОЯ КАРТА», «Новый дивизион») are taken from the design (answer 4–6).

Deviations from the design, kept on purpose:

- The match cards keep the round avatar inside the turn timer ring (spec Part 4 §7) instead of the square tile.
- The promotion moment has no «cannot drop below the league this season» line and no rays: the result carries no league floor.
- 32.2 (already in a match on another device), 32.3 (search stopped after backgrounding) and the step-by-step replay with the move log of 32.4 are new behaviour and are not part of this task.
- The «ТВОЙ ХОД» pill keeps the primary text colour: cyan text on the light theme falls below 4.5:1.

Found while verifying: the server drops the queue before the match arrives, so a search without a queue (and not being cancelled) shows «Сигнал захвачен» and reads the current match, instead of hanging on «Ищем соперника…» without the format line.
