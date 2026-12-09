# 0090. Arena map editor and arena onboarding aligned with the design

Date: 2026-12-09. Asked by: «подогнать экраны под дизайн» task, map editor and arena onboarding. Answered by: developer.

Design: `design/Reckon Path Arena.dc.html` 14.1–14.5, `design/Reckon Path Extra.dc.html` 30.1–30.2. Decisions: 0037, 0060 #12.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Training match with the mentor (30.1) | Not built: the backend has no training mode (0060 #12). Backend requirement #14 (easy bot, 10 s per turn, no trophies); the match returns when the server supports it. | design 30.1, Part 1 §5.12 |
| 2 | Tool palette | Tiles with the element swatch on the left (the Home element chip colours), the label in capitals and the «2/2» counter; own icons for «Стереть» and «Random»; the selected tile in a cyan frame. The tiles are shared with the level editor, which changes the same way. | design 14.1, 27.x |
| 3 | Format line | A «7×7 · GOLD» chip on the hint line with «Очистить»; the line under the map name is removed. | design 14.1 |
| 4 | Status line | A tinted pill with a check (valid, green) or a cross (error, red). | design 14.1–14.2 |
| 5 | Footer | «Проверить» and the primary gradient «СОХРАНИТЬ КАРТУ»; an invalid map shows the grey «СОХРАНИТЬ ЧЕРНОВИК». Behaviour unchanged. | design 14.1–14.2 |
| 6 | Bot check | A «● Бот решает… ход N» chip over the top right of the board; the result «бот решает за ~N ходов» goes to the status line. | design 14.3 |
| 7 | Editor tutorial (30.2) | Header «Твоя первая карта» with the format chip, steps with check boxes and counters, the hint in a card with an «i» icon, a third tool «Стереть». Supersedes 0037 #7 (only «Цель» and «Бомба»); the target count still follows the league format (0037 #3). | design 30.2 |
