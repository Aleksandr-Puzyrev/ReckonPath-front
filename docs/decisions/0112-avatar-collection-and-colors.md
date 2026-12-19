# 0112. Avatar collection and colors

Date 2026-12-14. Confirmed by the developer after reviewing backend `c715f33`.

| # | Decision | Source |
| --- | --- | --- |
| 1 | Load the avatar filter through `GET /shop?tab=profile&kind=avatar` with the cached catalogue as a fallback. Use the themed `preview` on cards and `textures.avatar` for equipped static portraits. Keep other showroom filters local. | Developer requirements, design 22.1, decision 0094 |
| 2 | Play the server's non-common avatar Lottie on an open profile or preview and honor `loop` and reduced motion. Clip the portrait with the selected frame's `textures.avatar_mask` and overlay its frame at the same bounds. The source viewport already contains the 78% artwork scale. Use static PNG in lists and retain initials where the server gives no portrait. | Developer requirements, design 22.2 and 23.x, backend `c715f33` |
| 3 | Open the color editor from the equipped item in the Avatar slot. Show both themes, the three sets of server-provided palette choices, a preview, save and reset. Apply `PATCH /me` with the complete light and dark palettes. | Developer confirmation, `avatar_customization`, `avatar_colors` |
| 4 | Keep the default palette PNG and Lottie artwork. Render custom palettes as static SVG with the existing `react-native-svg` package. Generate the templates and color patches from the server's `scripts/shop-assets/avatars/approved.html` and keep its geometry, gradients and palette interactions. | Developer confirmation, backend `c715f33` |
