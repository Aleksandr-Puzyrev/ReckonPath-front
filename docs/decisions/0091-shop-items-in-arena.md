# 0091. Shop items in the arena

Date: 2026-12-09. Asked by: developer («эффекты должны быть и на арене, и не только эффекты, а все товары из витрины»). Answered by: developer.

Sources: decisions 0055 #4, 0070; `PlayerView.skins` and `PlayerView.look` in `GET /arena/matches/{id}`; the «Чужие скины в PvP» setting.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Whose board skins on which board | Each board in its owner's skins: the rival's map I tap in the rival's skins (`rival.skins`), or the standard style when «Чужие скины в PvP» is off; my mini map in my equipped skins. | settings «Чужие скины в PvP» |
| 2 | Effects in a match | My equipped effects play on my actions on the big board: the tap, a found target, the win. The rival's moves on my mini map play no effects. Supersedes «keep effects out of PvP» of 0070 #1. | 0070 |
| 3 | Avatar and frame in the match cards | The equipped avatar and frame (`look`) replace the letter in the circle; the turn timer ring stays around them. | design 16.1 |
| 4 | «Видно в матче» label | Every kind is visible in a match now, effects included. Supersedes 0055 #4. | 0055 #4 |
