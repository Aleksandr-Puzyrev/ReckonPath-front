# 0089. Leaderboards and season summary aligned with the design

Date: 2026-12-09. Asked by: «подогнать экраны под дизайн» task, leaderboards and season. Answered by: developer.

Design: `design/Reckon Path Arena Match.dc.html` 18.1–18.3. Spec: Part 4 §8.8, Part 6 §5.3. Backend `c4a9e89`: `GET /arena/leaderboard?scope=country`, `country` in `GET /me` and `PATCH /me` (ISO 3166-1 alpha-2, `""` clears it).

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | «Дейли» tab | Added as the third period: today's daily top (moves and time instead of trophies) from `GET /daily/leaderboard`, the same «Все / Страна / Друзья» scopes, «Новый через hh:mm» instead of the reset timer. Supersedes 0066 #2. | design 18.1, Part 4 §8.8 (three boards) |
| 2 | Where the player's country comes from | On launch the client reads the device region (`expo-localization`, not geolocation) and sends it with `PATCH /me {country}` when the profile has none or it differs. The «Страна» tab (arena and daily) is hidden while the profile has no country. Fixes the empty daily country tab of 0087 #6. | design 18.1, 20.1 |
| 3 | Scope switch | Small pills «Все / Страна / Друзья» on one line with the timer. | design 18.1 |
| 4 | Rows | Top 3 as cards with medals, from 4th place plain rows; my row always pinned at the bottom with «#rank» in cyan and a cyan frame. | design 18.1 |
| 5 | Friends empty state | A rings-and-avatar illustration above «Добавь друзей»; texts unchanged. | design 18.2 |
| 6 | Season summary | Restyled as 18.3: small cyan «СЕЗОН NN ЗАВЕРШЁН», large emblem with a glow, «Пик: …» in the display font, reward tiles, the old trophies struck through with an arrow, the caption «выше 2 000 → 2 000 + половина остатка · RP обнулены» (design text; the threshold from Part 6 §5.3). Behaviour unchanged. | design 18.3, Part 6 §5.3 |

## Consequences

`contracts/openapi.yaml` gains `country` in `Me` and in the `patchMe` body.
