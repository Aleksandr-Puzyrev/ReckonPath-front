# 0080. Level editor performance, button loading, settings fixes

Date: 2026-12-07. Asked by: review and refactoring task. Answered by: developer.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Level editor freezes: the bot norm (32 solver runs) is computed synchronously after every edit (c-98, 9×9: 13.8 s on a Mac) | Cheap checks run right after an edit. The norm runs only after editing pauses (~0.4 s) and in slices between frames. While it runs, the status line shows a small spinner, and «Сохранить» and «Попробовать» are unavailable. `NORM_RUNS` stays 32. | Part 6 (norm), 0043, 0063 |
| 2 | Where the lag was seen | In the custom level editor only; the arena map editor is not part of this task. | — |
| 3 | Scope of «review and refactoring» | These fixes, plus a performance review of heavy screens (board, lists, arena) delivered as a report; fixes from it only by agreement. | — |
| 4 | Loaders | The shared `Button` gets the Part 3 §7 `loading` state: a spinner in the label colour instead of the text, the same width, no repeated press. Every button that sends a server request shows it while the request runs; other buttons stay enabled. Icon buttons and switch rows do not change. | Part 3 §7 `Button` |
| 5 | Segmented labels | Labels are centred. A long label breaks only after a hyphen («Горячо-» / «холодно»); a label without a hyphen wraps by words. | — |
| 6 | Push delivery control | A switch row like the channel rows instead of a button: «Доставка пушей» / "Push delivery". When the system permission is off, the text and «Открыть настройки» stay; the Debug test push stays a button. | design 25.x (no such row) |

## Round 2 — performance report (2026-12-07)

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 7 | Which report items to fix now | 1) a stable board skin, so the board scene is not rebuilt on every render; 2) no all-pairs distances in editor previews while the bot replay is empty; 3) editor stores persist at the end of a stroke, not on every cell; 4) the arena match caches the board and distances of a layout. The other items become later tasks. | Part 8 §13 |

## Round 3 — bot estimate on demand (2026-12-07)

Measured on the Android emulator (Hermes, 9×9): the solver takes 4.5–17 s per level and up to 4.4 s per run, so slicing by runs still froze the editor. `allPairs` now uses Dial's algorithm (same results, checked by the shared vectors and a property test).

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 8 | When the level editor runs the bot | Only on «Проверить» (`map.check`), not after every edit; supersedes #1. The button shows the loading state; an edit cancels the check. A checked map shows «Карта в порядке · Бот решает за ~N» and the «бот решает за ~N» hint; an unchecked valid map shows «Карта в порядке» (`map.valid`). | Part 1 §7.4, Part 4 §11.2, 0043 #3–#4 |
| 9 | What works without a check | Saving, «Сыграть самому» and sharing need only a valid map. Without a check and without an author limit the level has no move limit; after a check the default limit is the bot estimate + 50 %, and the low-limit warning appears. | Part 1 §7.4, 0063 |
| 10 | How the check runs | In small slices inside the solver (about 8 ms of work, then the frame), so the screen stays responsive; the result is cached per map. | — |
