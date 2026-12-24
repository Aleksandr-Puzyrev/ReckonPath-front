import { toCamelKeys } from "@shared/lib";
import { darkTheme, lightTheme } from "@shared/theme";

import type { ShopCatalog, ShopItemView } from "./item-type";
import { shopItemOf, shopOf } from "./shop-of";

const view = (fields: Partial<ShopItemView> = {}): ShopItemView => ({
  key: "night",
  tab: "exclusive",
  kind: "board",
  title: "Night signal",
  description: "Neon",
  rarity: "legendary",
  currency: "gems",
  price: 1680,
  owned: false,
  equipped: false,
  ...fields,
});

const catalogOf = (items: ShopItemView[], featured?: ShopItemView): ShopCatalog => ({
  serverTime: "2026-11-02T12:00:00Z",
  wallet: { coins: 0, gems: 0 },
  tabs: [],
  items,
  ...(featured === undefined ? {} : { featured }),
});

const bundle = view({
  key: "set",
  tab: "bundles",
  kind: "bundle",
  price: 456,
  fullPrice: 2340,
  parts: ["creek", "fence_neon"],
  partsOwned: ["creek"],
  endsAt: "2026-11-08T12:00:00Z",
});

describe("shopItemOf", () => {
  test("separates bomb phases, fence orientations and masked frames by theme", () => {
    const path = (c: string) => "/shop/files/" + c.repeat(64);
    const assets = (a: string, b: string) => ({
      animation: path(a) + ".json",
      animationIdle: path(b) + ".json",
      animationVertical: path(b) + ".json",
      textures: { avatarMask: path(b) + ".png", frame: path(a) + ".png" },
    });
    const item = (kind: ShopItemView["kind"]) =>
      shopItemOf(
        view({
          kind,
          render: "lottie",
          limitedDrop: true,
          loop: false,
          ...assets("a", "b"),
          dark: assets("c", "d"),
        }),
      );
    expect(item("bomb")?.skin?.dark?.bombIdle?.url).toContain(path("d"));
    expect(item("bomb")?.skin?.dark?.dropMotion?.bomb?.url).toContain(path("c"));
    expect(item("buoy")?.skin?.light?.dropMotion?.buoy?.loop).toBe(false);
    expect(item("fence")?.skin?.dark?.fenceMotion?.vertical?.url).toContain(path("d"));
    expect(item("fence")?.skin?.light?.fenceMotion?.horizontal?.url).toContain(path("a"));
    expect(item("frame")?.profileTextures?.animation?.dark.url).toContain(path("c"));
    expect(item("frame")?.profileTextures?.mask?.dark).toContain(path("d"));
  });
  test("keeps both beacon themes, loop, number colours and fallback textures after purchase", () => {
    const light = "/shop/files/" + "a".repeat(64);
    const dark = "/shop/files/" + "b".repeat(64);
    const beacon = shopItemOf(
      view({
        kind: "beacon",
        tab: "elements",
        limitedDrop: true,
        owned: true,
        render: "lottie",
        endsAt: "2025-01-01T00:00:00Z",
        preview: light + ".png",
        animation: light + ".json",
        style: { number: [lightTheme.colors.bg.base] },
        textures: { beacon: light + ".png" },
        dark: {
          preview: dark + ".png",
          animation: dark + ".json",
          style: { number: [darkTheme.colors.bg.base] },
          textures: { beacon: dark + ".png" },
        },
      }),
    );
    expect(beacon?.previewDark).toContain(dark);
    expect(beacon?.skin?.light?.beaconNumber).toBe(lightTheme.colors.bg.base);
    expect(beacon?.skin?.dark?.beaconNumber).toBe(darkTheme.colors.bg.base);
    expect(beacon?.skin?.dark?.textures?.beacon).toContain(dark);
    expect(beacon?.skin?.dark?.dropMotion?.beacon?.url).toContain(dark);
    expect(beacon?.skin?.light?.dropMotion?.beacon?.url).toContain(light);
    expect(beacon?.animation?.loop).toBe(true);
  });
  test("keeps the backend discount and a price below the legacy floor", () => {
    const result = shopOf(
      catalogOf([{ ...bundle, bundleDiscount: 15, price: 213, fullPrice: 250, currency: "coins" }]),
    );
    expect(result.bundles[0]).toMatchObject({
      discount: 15,
      price: { coins: 213 },
      basePrice: { coins: 250 },
    });
  });
  test("maps both fence directions and keeps static assets when motion is unavailable", () => {
    const path = "/shop/files/" + "b".repeat(64);
    const night = "/shop/files/" + "c".repeat(64);
    const item = shopItemOf(
      view({
        kind: "fence",
        render: "lottie",
        animation: path + ".json",
        animationVertical: night + ".json",
        textures: { fenceVertical: path + ".png" },
        dark: { animationVertical: "invalid", textures: { fenceVertical: night + ".png" } },
      }),
    );
    expect(item?.skin?.light?.fenceMotion?.horizontal?.url).toContain(path);
    expect(item?.skin?.light?.fenceMotion?.vertical?.url).toContain(night);
    expect(item?.skin?.light?.textures?.fenceVertical).toContain(path);
    expect(item?.skin?.dark?.textures?.fenceVertical).toContain(night);
    expect(item?.skin?.dark?.fenceMotion).toBeUndefined();
  });

  test("turns a backend item into a shop item with its slot and price", () => {
    expect(shopItemOf(view())).toEqual({
      id: "night",
      slot: "field",
      rarity: "legendary",
      name: "Night signal",
      description: "Neon",
      preview: "",
      skinUrl: "",
      price: { emeralds: 1680 },
      availableTo: null,
      owned: false,
      equipped: false,
      visibleInMatch: true,
    });
  });

  test.each([
    ["heavy", "x2"],
    ["marker", "target"],
    ["tap", "fxClick"],
    ["reveal", "fxReveal"],
    ["win", "fxVictory"],
    ["buoy", "buoy"],
  ] as const)("puts the %s kind in the %s slot", (kind, slot) => {
    expect(shopItemOf(view({ kind }))?.slot).toBe(slot);
  });

  test("prices coins as coins", () => {
    expect(shopItemOf(view({ currency: "coins", price: 4200 }))?.price).toEqual({ coins: 4200 });
  });

  test("keeps the end of the sale", () => {
    const endsAt = "2026-11-08T12:00:00Z";

    expect(shopItemOf(view({ endsAt }))?.availableTo).toBe(endsAt);
  });

  test("marks effects as visible in a match too (decision 0091 #4)", () => {
    expect(shopItemOf(view({ kind: "win" }))?.visibleInMatch).toBe(true);
  });

  test("resolves the image against the API address", () => {
    expect(shopItemOf(view({ image: "/shop/images/ab.png" }))?.preview).toMatch(
      /\/v1\/shop\/images\/ab\.png$/,
    );
  });

  test("uses the server Lottie file and preserves the exact layer names for each theme", () => {
    const animation = `/shop/files/${"a".repeat(64)}.json`;
    const light = lightTheme.colors.bg.base;
    const dark = darkTheme.colors.bg.base;
    const fields = toCamelKeys({
      render: "lottie",
      animation,
      loop: true,
      layer_colors: { color_glow: light },
      dark: { animation, layer_colors: { color_glow: dark } },
    }) as Partial<ShopItemView>;
    const effect = shopItemOf(view({ kind: "tap", ...fields }))?.animation;

    expect(effect).toEqual({
      loop: true,
      light: {
        url: expect.stringContaining(animation),
        colorFilters: [{ keypath: "color_glow", color: light }],
      },
      dark: {
        url: expect.stringContaining(animation),
        colorFilters: [{ keypath: "color_glow", color: dark }],
      },
    });
  });

  test("uses the server palette per theme and keeps every gradient stop", () => {
    const item = shopItemOf(
      view({
        style: {
          bg: [lightTheme.colors.bg.base],
          cell: [...lightTheme.gradients.primary.colors, ...darkTheme.gradients.hot.colors],
        },
        dark: { style: { bg: [darkTheme.colors.bg.base] } },
      }),
    );

    expect(item?.skin?.light).toEqual({
      frame: { gradient: [lightTheme.colors.bg.base] },
      cell: { stops: [...lightTheme.gradients.primary.colors, ...darkTheme.gradients.hot.colors] },
    });
    expect(item?.skin?.dark).toEqual({ frame: { gradient: [darkTheme.colors.bg.base] } });
  });

  test("reuses a one-theme texture without accepting external asset URLs", () => {
    const file = "a".repeat(64) + ".png";
    const item = shopItemOf(
      view({
        render: "textures",
        singleTheme: true,
        textures: { cell: "/shop/files/" + file, bg: "https://example.com/background.png" },
      }),
    );

    expect(item?.skin?.dark).toEqual(item?.skin?.light);
    expect(item?.skin?.dark?.textures).toEqual({
      cell: expect.stringContaining("/v1/shop/files/" + file),
    });
  });

  test("uses the built-in dark skin when the server has no dark palette", () => {
    const item = shopItemOf(view({ style: { bg: [lightTheme.colors.bg.base] } }));

    expect(item?.skin?.light).toBeDefined();
    expect(item?.skin?.dark).toBeUndefined();
  });

  test("uses the matching portrait textures and does not borrow the light frame in dark mode", () => {
    const light = "b".repeat(64) + ".png";
    const dark = "c".repeat(64) + ".png";
    const avatar = shopItemOf(
      view({
        kind: "avatar",
        render: "textures",
        textures: { avatar: "/shop/files/" + light },
        dark: { textures: { avatar: "/shop/files/" + dark } },
      }),
    );
    const frame = shopItemOf(
      view({
        kind: "frame",
        render: "textures",
        textures: { frame: "/shop/files/" + light },
      }),
    );

    expect(avatar?.profileTextures).toEqual({
      light: expect.stringContaining(light),
      dark: expect.stringContaining(dark),
    });
    expect(frame?.profileTextures?.dark).toBeUndefined();
  });

  test("leaves a bundle out of the items", () => {
    expect(shopItemOf(bundle)).toBeNull();
  });
});

describe("shopOf", () => {
  test("groups items by tab in the shop order and reads boards as fields", () => {
    const shop = shopOf(
      catalogOf([
        view({ key: "reef", tab: "boards" }),
        view({ key: "frame", tab: "profile", kind: "frame" }),
        view({ key: "night" }),
      ]),
    );

    expect(shop.tabs.map(({ id, items }) => [id, items.map((item) => item.id)])).toEqual([
      ["exclusive", ["night"]],
      ["fields", ["reef"]],
      ["profile", ["frame"]],
    ]);
  });

  test("hides the default items (decision 0055 #7)", () => {
    const shop = shopOf(catalogOf([view({ key: "base", tab: "boards", default: true })]));

    expect(shop.tabs).toEqual([]);
  });

  test("turns bundle items into bundles with the struck price and owned parts", () => {
    expect(shopOf(catalogOf([bundle])).bundles).toEqual([
      {
        id: "set",
        name: "Night signal",
        description: "Neon",
        rarity: "legendary",
        preview: "",
        items: ["creek", "fence_neon"],
        basePrice: { emeralds: 2340 },
        price: { emeralds: 456 },
        ownedItems: ["creek"],
        availableTo: "2026-11-08T12:00:00Z",
      },
    ]);
  });

  test("builds the drop banner from the featured item (decision 0055 #6)", () => {
    expect(shopOf(catalogOf([bundle], bundle)).featured).toEqual({
      id: "set",
      image: "",
      title: "Night signal",
      subtitle: "Neon",
      endsAt: "2026-11-08T12:00:00Z",
      target: { bundle: "set" },
    });
  });

  test("points the banner at an item when the featured offer is one", () => {
    const featured = view({ endsAt: "2026-11-08T12:00:00Z" });

    expect(shopOf(catalogOf([featured], featured)).featured?.target).toEqual({ item: "night" });
  });

  test("shows no banner without the end of the drop", () => {
    expect(shopOf(catalogOf([view()], view())).featured).toBeNull();
  });
});

describe("shopOf kind filters (decision 0094)", () => {
  const elements = [
    view({ key: "creek", tab: "elements", kind: "stream" }),
    view({ key: "plank", tab: "elements", kind: "bridge" }),
    view({ key: "neon", tab: "elements", kind: "fence" }),
  ];
  const subcategories = [
    { key: "all", title: "Все", count: 3 },
    { key: "bridge", title: "Мосты", count: 1 },
    { key: "rock", title: "Скалы", count: 0 },
    { key: "stream", title: "Ручьи", count: 1 },
    { key: "badge", title: "Бейджи", count: 2 },
  ];
  const filtersOf = (tabs: ShopCatalog["tabs"], items = elements) =>
    shopOf({ ...catalogOf(items), tabs }).tabs.find(({ id }) => id === "elements")?.filters;

  test("keeps the server order and titles with «Все» first", () => {
    const filters = filtersOf([{ key: "elements", title: "Элементы", count: 3, subcategories }]);

    expect(filters).toEqual([
      { slot: null, title: "Все" },
      { slot: "bridge", title: "Мосты" },
      { slot: "stream", title: "Ручьи" },
    ]);
  });

  test("skips kinds without items on the client", () => {
    const filters = filtersOf([{ key: "elements", title: "Элементы", count: 3, subcategories }]);

    expect(filters?.map(({ title }) => title)).not.toContain("Скалы");
    expect(filters?.map(({ title }) => title)).not.toContain("Бейджи");
  });

  test("shows no chips when fewer than two kinds have items", () => {
    const filters = filtersOf(
      [{ key: "elements", title: "Элементы", count: 1, subcategories }],
      elements.slice(0, 1),
    );

    expect(filters).toEqual([]);
  });

  test("shows no chips for a tab without a server menu", () => {
    expect(filtersOf([{ key: "elements", title: "Элементы", count: 3 }])).toEqual([]);
  });
});
