# 0113. Bundle pricing, equipment and directional fences

Confirmed by the developer on 2026-12-19 for backend 9f4465c.

1. For discounted collections, accept the server discount on the sum of missing items without the SHP-08 minimum. Display the returned price and crossed-out full price. Show the supplied discount on cards and previews until complete. Keep legacy offers compatible.
2. Supersede 0054 #3. Offer full equipment after purchase and on completed bundles. Resolve all parts before writing. Apply one slot at a time in catalogue order. Stop on failure, retain successful changes, report partial completion and refresh inventory.
3. Use the themed horizontal and vertical fence files in showroom, collection, online and offline campaign, daily and PvP. Respect the rival skin preference. Use static textures for reduced motion and unavailable animations, with the existing board drawing as fallback.
