# 0086. Profile aligned with the design

Date: 2026-12-08. Asked by: «подогнать экраны под дизайн» task, Profile. Answered by: developer.

Design: `design/Reckon Path Profile.dc.html`, screens 23.1–23.6. Spec: Part 4 §10.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Top of the screen | «RECKON PATH» wordmark and a settings gear, no wallet (as Levels, 0082 #1); the «Настройки» button at the bottom stays. Supersedes 0018 #2 for Profile. | design 23.1 |
| 2 | Statistics | Six tiles: Уровни, Звёзды, Победы «N · P%», Пик кубков, Серия «current / best», Защита; arena tiles show «—» until the arena opens. No «Подробнее» — there is no detailed statistics screen. | design 23.1–23.2 |
| 3 | Badges and achievement icons | Backend requirement #11 (choosing up to three badges, badge images). Until then the header shows no badges and the achievements block keeps text tiles; reworked when the backend has them. | design 23.1, 23.5, 0067 #4 |
| 4 | Header | A gradient card like the Home hero: avatar tile with a glowing frame, «ТИТУЛ «…»» when a title is equipped, the nickname with a pencil to change it, «Уровень N · LEAGUE · N кубков» (league and trophies once the arena opens), the XP bar. | design 23.1 |
| 5 | Friends row | Up to three friend avatars and a pink request counter. | design 23.1 |
| 6 | Collection | An even four-column grid (frame and title tiles at normal size); board items show a colour swatch from their skin, profile items the server image or the icon. Buoy, beacon and number slots stay. | design 23.1 |
| 7 | States 23.2–23.6 | Restyled to match; behaviour unchanged. | design 23.2–23.6 |
