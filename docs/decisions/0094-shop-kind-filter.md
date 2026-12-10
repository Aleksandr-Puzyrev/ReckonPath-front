# 0094. Showroom filter by item kind

Date: 2026-12-10. Asked by: developer («фильтрация в витрине по типу элемента»). Answered by: developer.

Backend: `0a68000 feat(shop): add subcategory menus and catalog filters` — `GET /shop` tabs `elements`, `profile`, `effects` carry `subcategories` (`all` first, then the tab's kinds in the server's order, localized plural titles, counts); optional `?tab=&kind=` query filters. The design (22.1) and Part 4 §9 have no kind filter: this is a new feature.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Source of the filter | The server menu: chip keys, order and titles come from `tabs[].subcategories`. The client filters the already loaded catalog by `kind` locally, so switching is instant and works on the cached catalog offline; the `?tab=&kind=` query is not used. | backend `0a68000` |
| 2 | Where chips appear | In a tab whose `subcategories` list at least two kinds that have items on the client. A kind with no items on the client gets no chip. Tabs without `subcategories` get no chips. | — |
| 3 | Look | A horizontally scrolled row of small pills under the tabs; the first is «Все» and is selected when the tab opens; the selected chip is highlighted in cyan, distinct from the gradient tabs. «Скрыть купленное» stays in place. | — |
| 4 | Texts | Server titles as received («Мосты», «Ручьи», «Блоки ×2», «Все»); no new client keys. | rule 15 (server texts) |
| 5 | Behaviour | Switching tab resets the filter to «Все»; «Скрыть купленное» combines with it; an empty result shows the tab's current empty state; the filter is not persisted. | — |
