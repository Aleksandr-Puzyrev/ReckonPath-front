# 0092. Game screen aligned with the design

Date: 2026-12-10. Asked by: «подогнать экраны под дизайн» task, the game screen. Answered by: developer.

Design: `design/Reckon Path v2.dc.html` 5.1, `design/Reckon Path Mechanics.dc.html` 10.x and 11.x, `design/Reckon Path Extra.dc.html` 31.1–31.2. Level results (6.x, 12.x) are a separate task.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Switch look | The shared switch gets the design's white thumb everywhere (pause, settings). | design 10.11 |
| 2 | Rules | Stay a bottom sheet; each row gets the element icon on the left. | design 11.4 |
| 3 | Context line over the title | Campaign «МИР N · world name», a code level «УРОВЕНЬ ПО КОДУ · author», an event «event name · КАРТА N»; hidden when the data has no such part. | design 5.1, 31.1–31.2 |
| 4 | Hint chip | Without bombs the «Число ⓘ» hint becomes the third stat tile; with bombs it stays a chip by the star bar. | design 5.1, 10.1 |
| 5 | Bearing line | A card holding the bearing and the flag button: «E6 → 5» large in the heat colour, «Сигнал в 5 шагах · холодно» under it. Texts unchanged; the heat word moves to the second line. | design 10.1 |
| 6 | Star bar | A cyan-to-yellow gradient. | design 5.1 |
| 7 | Pause | «Пауза» large with a small «партия сохранится» on the right, «ПРОДОЛЖИТЬ» in capitals, «Звук» (pause only), the grey «Выйти к уровням». | design 10.11 |
