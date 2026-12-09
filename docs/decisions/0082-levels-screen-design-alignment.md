# 0082. Levels screen aligned with the design

Date: 2026-12-08. Asked by: «подогнать экраны под дизайн» task, Levels. Answered by: developer.

Design: `design/Reckon Path Home.dc.html`, screens 21.1–21.4. Spec: Part 4 §4.1–4.2.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Top bar with the wallet on Levels | Removed, as in design 21.x; the screen starts with «Путь сигнала / Уровни». Supersedes 0018 #2 for Levels. | design 21.1, 0018 #2 |
| 2 | Locked level rows | The level title, then «Уровень N · description», the whole row dimmed (design 21.1). A level without a title keeps the single line «Уровень N · description». Supersedes 0011 #3 for locked rows. | design 21.1, 0011 #3 |
| 3 | World header | Title in the display font (`display.m`), a faint grid over the cover, the 3★ world with a glowing gold ring, a smaller star counter. A locked world stays on `bg.sunken` (no grayscale filter on iOS, 0011). | design 21.1 |
| 4 | Current level row | The design's orange-red border, a light tint and a soft glow instead of the gold border. | design 21.1 |
| 5 | Level sheet | Rows «label — value» («Лимит / 14 ходов», «3★ / до 9 ходов», «2★ / до 11 ходов», «Лучший / 10 ходов»), «ИГРАТЬ» in capitals, element chips with a colour dot (shared with the Home hero); a count only when there are more than one («2 бомбы», «забор»). | design 21.2 |
| 6 | Shake, toast, «К текущему» | Unchanged — already as in the design. | design 21.3–21.4 |

## Consequences

`LevelsScreen` drops `TopBar` and `EarnSheet`. `ElementChip` moves to `entities/level`; `GridPattern` joins `shared/ui` and draws the screen backdrop grid too. New tokens: `colors.currentLevel`, `colors.onHero.grid`, `glow.currentLevel`, `glow.perfectWorld`, `sizes.worldHeader.gridStep`. The level sheet texts become label/value keys (`levels.sheet.limit`, `three`, `two`, `best`, `moves`, `upTo`). No backend changes: the campaign overview already sends titles of locked levels.

The level sheet opts out of the React Compiler (`"use no memo"`): reopened after a theme switch, it showed rows built in the old theme, because the compiler reused them and Unistyles 3.3 does not restyle views re-mounted with cached props. Other sheets may share this; upgrading Unistyles (3.9.1 is current) is a separate task.
