# 0081. Home screen aligned with the design

Date: 2026-12-08. Asked by: «подогнать главный экран под дизайн» task. Answered by: developer.

Design: `design/Reckon Path Home.dc.html`, screens 19.1–19.8. Spec: Part 4 §3.1, Part 5 `home.*`.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Hero subtitle | «‹Level title› · Мир N · ‹World name›»; without a level title — «Мир N · ‹World name›». Supersedes 0041 #2 (levels now have titles). | Part 4 §3.1, 0041 #2 |
| 2 | Event banner | The first running public event: «LIVE EVENT», its title, «ещё N дней», opens the event. The event list has no track progress or player rank, so there is no progress bar; both go to `docs/backend-handoff/design-backend-requirements.md`. With no running event a small «События» card opens the event list (code entry, 0067 #3). | Part 4 §3.1, 0067 |
| 3 | Third «Сегодня» tile | Weekly rank from the week leaderboard (`me.rank`), label «Неделя» as in the design (not Part 5 «Место»). Supersedes 0066 #16. | Part 5 `home.stats.rank`, 0066 #16 |
| 4 | Background grid and glow | On every screen through the shared `Screen`, colors as theme tokens for light and dark. | design (all screens) |
| 5 | Hero element chips | A dot in the element color and the element name, no count; targets show a count only when there are more than one («2 цели»). | design 19.1 |
| 6 | Hero bottom row | A «SIGNAL HUNT» chip (not translated, like the header) left of «ИГРАТЬ»; with an unfinished game it shows «Найдено n / m». | Part 4 §3.1, design 19.1–19.2 |
| 7 | Incoming friend challenge | An inline card in the Home feed («‹Name› вызывает на дуэль · ‹format› · ждёт m:ss», «Принять» / ✕). The global challenge banner is hidden on Home so the challenge is not shown twice. | Part 4 §3.1, design 19.1, 0062 |
| 8 | Block order | Hero → daily → event → challenge → arena and shop → «Сегодня» (design order). | design 19.1 |
| 9 | Quick links | Arena: league emblem, league name, trophies. Shop: drop title and a timer chip under it. | design 19.1 |
| 10 | States 19.2–19.8 | Already implemented; restyled to match, behaviour unchanged. | design 19.2–19.8 |

## Consequences

Home screen layout and styles change; `Screen` gets the grid background; new theme tokens for the grid and glow; the challenge banner host skips Home; backend requirements recorded in `docs/backend-handoff/design-backend-requirements.md`.

Texts absent from Part 5 come from design 19.1 (`home.element.*`, `home.targets`, `home.event.live` / `left`, `home.challengeSub`, `home.stats.week`). The live event banner uses the design's colours (`liveEvent`), not Part 3 `hero.event`, which belongs to the events screen header. The campaign-complete hero (19.5) keeps `hero.home`; its warm gradient is a later task.
