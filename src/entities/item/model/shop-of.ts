import { apiAssetUrl } from "@shared/api";

import { priceOf } from "./backend-price";
import type {
  Bundle,
  Featured,
  Shop,
  ShopCatalog,
  ShopFilter,
  ShopItem,
  ShopItemView,
  ShopTabId,
} from "./item-type";
import { slotOfKind } from "./kind-slots";
import { shopAnimationOf } from "./shop-animation";
import { shopSkinOf } from "./shop-skin";
import { profileTexturesOf, shopTextureUrl } from "./shop-texture";

const TAB_OF = {
  exclusive: "exclusive",
  holiday: "holiday",
  elements: "elements",
  boards: "fields",
  profile: "profile",
  effects: "effects",
  bundles: null,
} as const satisfies Record<ShopItemView["tab"], ShopTabId | null>;
const TAB_ORDER: readonly ShopTabId[] = [
  "exclusive",
  "holiday",
  "elements",
  "fields",
  "profile",
  "effects",
];

export const shopItemOf = (view: ShopItemView): ShopItem | null => {
  const slot = slotOfKind(view.kind);
  if (slot === null) return null;
  const skin = shopSkinOf(view);
  const animation = slot === "fence" ? undefined : shopAnimationOf(view);
  const profileTextures = profileTexturesOf(view);
  const usePoster = slot === "avatar" || view.limitedDrop;
  const poster = usePoster ? shopTextureUrl(view.preview) : undefined;
  const previewDark = usePoster ? shopTextureUrl(view.dark?.preview) : undefined;
  return {
    id: view.key,
    slot,
    rarity: view.rarity,
    name: view.title,
    description: view.description,
    ...(view.limitedDrop ? { limitedDrop: true } : {}),
    preview: poster ?? apiAssetUrl(view.image ?? ""),
    ...(previewDark === undefined ? {} : { previewDark }),
    ...(view.avatarCustomization === undefined || slot !== "avatar"
      ? {}
      : { avatarCustomization: view.avatarCustomization }),
    skinUrl: "",
    ...(skin === undefined ? {} : { skin }),
    ...(animation === undefined ? {} : { animation }),
    ...(profileTextures === undefined ? {} : { profileTextures }),
    price: priceOf(view.price, view.currency),
    availableTo: view.endsAt ?? null,
    owned: view.owned,
    equipped: view.equipped,
    visibleInMatch: true,
  };
};

const bundleOf = (view: ShopItemView): Bundle => ({
  id: view.key,
  name: view.title,
  description: view.description,
  rarity: view.rarity,
  preview: apiAssetUrl(view.image ?? ""),
  items: view.parts ?? [],
  ...(view.bundleDiscount ? { discount: view.bundleDiscount } : {}),
  basePrice: priceOf(view.fullPrice ?? view.price, view.currency),
  price: priceOf(view.price, view.currency),
  ownedItems: view.partsOwned ?? [],
  availableTo: view.endsAt ?? null,
});

const featuredOf = (view: ShopItemView | undefined): Featured | null => {
  if (view?.endsAt === undefined) return null;
  return {
    id: view.key,
    image: apiAssetUrl(view.image ?? ""),
    title: view.title,
    subtitle: view.description,
    endsAt: view.endsAt,
    target: view.kind === "bundle" ? { bundle: view.key } : { item: view.key },
  };
};

const tabItemsOf = (views: readonly ShopItemView[], tabId: ShopTabId) =>
  views.flatMap((view) => {
    const item = TAB_OF[view.tab] === tabId ? shopItemOf(view) : null;
    return item === null ? [] : [item];
  });

const ALL_KIND = "all";
const MIN_FILTER_KINDS = 2;

const filtersOf = (
  tabs: ShopCatalog["tabs"],
  tabId: ShopTabId,
  items: readonly ShopItem[],
): ShopFilter[] => {
  const subcategories = tabs.find(({ key }) => TAB_OF[key] === tabId)?.subcategories ?? [];
  const all = subcategories.find(({ key }) => key === ALL_KIND);
  const kinds = subcategories.flatMap(({ key, title, limitedDropCount }) => {
    const slot = slotOfKind(key);
    return slot !== null && items.some((item) => item.slot === slot)
      ? [
          {
            slot,
            title,
            ...(limitedDropCount === undefined ? {} : { dropCount: limitedDropCount }),
          },
        ]
      : [];
  });
  if (all === undefined || kinds.length < MIN_FILTER_KINDS) return [];
  return [{ slot: null, title: all.title }, ...kinds];
};

export const shopOf = ({ items, featured, tabs, serverTime }: ShopCatalog): Shop => {
  const onSale = items.filter((view) => view.default !== true);
  return {
    serverTime,
    featured: featuredOf(featured),
    tabs: TAB_ORDER.map((id) => {
      const tabItems = tabItemsOf(onSale, id);
      const meta = tabs.find(({ key }) => TAB_OF[key] === id);
      return {
        id,
        ...(meta?.collections
          ? {
              collections: meta.collections.map(({ key }) => key),
              dropCount: meta.limitedDropCount ?? 0,
            }
          : {}),
        items: tabItems,
        filters: filtersOf(tabs, id, tabItems),
      };
    }).filter((tab) => tab.items.length > 0),
    bundles: onSale.filter(({ kind }) => kind === "bundle").map(bundleOf),
  };
};
