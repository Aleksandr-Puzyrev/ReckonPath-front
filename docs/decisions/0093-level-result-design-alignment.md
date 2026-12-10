# 0093. Level results aligned with the design

Date: 2026-12-10. Asked by: «подогнать экраны под дизайн» task, level results. Answered by: developer.

Design: `design/Reckon Path v2.dc.html` 6.1–6.2, `design/Reckon Path Mechanics.dc.html` 12.1–12.6.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Win sheet height | A compact sheet as in the design, the board stays visible: «УРОВЕНЬ N ПРОЙДЕН» and «Сигнал найден» on the left, the stars on the right; a stats plate «Ходы · Лучший · Награда»; «Ещё раз» (1/3) and «ДАЛЬШЕ» (2/3); «К уровням» as a link below. Supersedes the 90% height of Part 4 §6.1. | Part 4 §6.1, design 6.1, 12.1 |
| 2 | «Награда» cell | Coins «+50» in the coin colour; XP and world ◆ as chips under the plate, only when present; «—» when the win gives nothing (0065). | Part 4 §6.1 p.3, design 6.1 |
| 3 | «Удвоить награду за рекламу» | Not shown (0020 #7, 0073 #1). | Part 4 §6.1 p.4 |
| 4 | Lose sheet | Title and «Найдено N из M», the eyebrow «+3 ХОДА», one full-width outlined «◆ 15» button (no ad continue: not a 0073 placement), «После продолжения — максимум 1★», «Начать заново», then one row with «К уровням» on the left and «Не продолжать» on the right. | Part 4 §6.2, design 6.2, 12.4 |
| 5 | Not enough ◆ | Red price and border, the design line «У тебя ◆ N — не хватает M» under the button; a tap opens «Как заработать» as before. | Part 4 §6.2, design 12.4 |
| 6 | After «Не продолжать» | A glass card at the bottom with «Начать заново» and «К уровням» (primary). No «Цели и бомбы показаны полупрозрачно» line: nothing is revealed after a give-up (0065 #1). | design 12.5 |
| 7 | Design texts missing from Part 5 | «Лучший» / «Best», «Награда» / «Reward», the «НОВЫЙ РЕКОРД» pill in the warning colour instead of the «Новый рекорд!» line, and after a continued win «Уровень пройден с продолжением — максимум 1★. Переиграй без него за 3★.» | design 12.1–12.2 |
| 8 | «Как заработать» | Restyle only: the «Пеленг дня» row with an icon and a chevron, balances, «Закрыть». Arena, season and invite rows stay out (0018 #3). | design 12.6 |
| 9 | Level 1 result | Stays simplified (0056 #7). | design 29.4 |
