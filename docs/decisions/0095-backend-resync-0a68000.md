# 0095. Backend re-sync to 0a68000: emotes

Date: 2026-12-10. Asked by: `check-backend` after backend commits `a08fd75`, `137056f`, `0a68000`. Answered by: developer.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Emote keys: the backend accepts `hi, nice, oops, think, gg, lol` (the client's handoff draft), decision 0034 #2 uses the design 16.9 phrases | The backend switches to the design keys `nice, wow, oops, luck, echo, thanks` (backend requirement #12, discrepancy R40). The client keeps 0034 #2. | design 16.9, decision 0034 #2, Part 7 §8.2 |
| 2 | Emotes in bot matches: the server drops them silently | The client hides the «Эмоции» button in bot matches (R42). | design 16.9, Part 3 §7 |
