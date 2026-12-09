# 0085. Shop aligned with the design

Date: 2026-12-08. Asked by: «подогнать экраны под дизайн» task, Shop. Answered by: developer.

Design: `design/Reckon Path Shop.dc.html`, screens 22.1–22.8. Spec: Part 4 §9.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Card previews | Field skins and the elements a closed board shows (stream, bridge, rock, ×2, fence, beacon): the client draws a mini 5×5 showroom board (design 22.2 layout) in the item's skin on the card; the preview sheet uses the same board. Hidden elements (bomb, target marker, buoy, numbers) and other items: the server's `preview` image (backend requirement #10), the type placeholder until it comes. Supersedes 0022 #1 for fields and elements. | design 22.1, 0022 #1 |
| 2 | Hero | Part 3 `hero.shop` colours at the design's 150°, with the design's pink glow in the top-right corner; the board stays in the player's skin (0024 #5). | Part 3 §2, design 22.1 |
| 3 | Card bottom | Rarity tag and price on one row. | design 22.1 |
| 4 | Tab chips | Height and padding as in the design. | design 22.1 |
| 5 | States 22.2–22.8 | Restyled to match; behaviour unchanged. | design 22.2–22.8 |
