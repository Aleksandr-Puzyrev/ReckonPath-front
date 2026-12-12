# 0096. Profile equipment, app and push icons, and audio

Date: 2026-12-11. Answered by: developer.

| # | Decision | Source |
| --- | --- | --- |
| 1 | Add tap, target reveal, and victory effect slots to the existing collection and reuse the equipment flow. Enable profile selection of up to three owned badges, including decorative badges purchased in the shop, via `GET/PUT /me/badges`. | Part 4 §10.1, decisions 0076 #2 and 0086 #3, backend handoff #11. Supersedes the effect and badge deferrals in 0024 #6, 0067 #4, and 0086 #3. |
| 2 | Use the Reckon Path emblem from the header and splash as the app and push icon on both platforms. Android uses a monochrome version for the push status icon. | Decision 0018 #2, Part 3 §5 |
| 3 | Generate original audio and connect it to the app with its existing audio settings. Use the event map and music specifications from Part 3 §9. | Part 3 §9, Part 8 §10.3, decision 0040 #1 |
| 4 | Audit and test the current reward chest implementation. | Decisions 0073 #3 and 0076 #1 |
