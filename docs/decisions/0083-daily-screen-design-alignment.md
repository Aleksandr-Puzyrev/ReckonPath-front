# 0083. Daily screen aligned with the design

Date: 2026-12-08. Asked by: «подогнать экраны под дизайн» task, Daily. Answered by: developer.

Design: `design/Reckon Path Home.dc.html`, screens 20.1–20.8. Spec: Part 4 §5.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | «Сегодня» card before the start, with no board from the server | The design layout: a board on the left — a placeholder of closed cells of the day's `size` until the server sends the board — and «СЕГОДНЯ», the title and the size on the right. The reward chips go, as in the design. Supersedes the rewards part of 0061 #2. | design 20.1, 0061 #2 |
| 2 | What the backend lacks for the design | Recorded in `docs/backend-handoff/design-backend-requirements.md` #3–#8: the board before the start, time in leaderboard rows, the day's median, the country tab, lost days in the calendar, a replay after a win. | 0061 #2, #6, #7; 0017 #12 |
| 3 | Streak track | One line through the milestone circles, filled up to the current streak, rewards under the circles, scrolling past the last one. Milestones and rewards come from the server. | design 20.1 |
| 4 | Day leaderboard | A compact «Все / Друзья» switch on the title row, gold / silver / bronze circles for places 1–3, my row highlighted. | design 20.1–20.2 |
| 5 | Play button | «ИГРАТЬ» in capitals. | design 20.1 |
| 6 | States 20.2–20.8 | Restyled to match; behaviour unchanged. | design 20.2–20.8 |
