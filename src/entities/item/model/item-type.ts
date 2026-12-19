import type { components } from "@shared/api";

import type { ShopAnimation } from "./shop-animation";
import type { ProfileTextures } from "./shop-texture";
import type { SkinData } from "./skin-data";

export type ShopCatalog = components["schemas"]["ShopCatalog"];
export type ShopItemView = components["schemas"]["ShopItemView"];
export type BackendInventory = components["schemas"]["Inventory"];
export type ShopKind = components["schemas"]["ShopKind"];
export type ShopCurrency = components["schemas"]["ShopCurrency"];
export type Price = components["schemas"]["Price"];
export type Rarity = components["schemas"]["ShopRarity"];
export type AvatarPalette = components["schemas"]["AvatarPalette"];
export type AvatarColors = components["schemas"]["AvatarColors"];
export type AvatarCustomization = components["schemas"]["AvatarCustomization"];

export type Slot =
  | "field"
  | "fence"
  | "stream"
  | "rock"
  | "x2"
  | "bridge"
  | "bomb"
  | "target"
  | "buoy"
  | "beacon"
  | "number"
  | "avatar"
  | "frame"
  | "title"
  | "fxClick"
  | "fxReveal"
  | "fxVictory";

export type Loadout = Partial<Record<Slot, string>>;

export interface ShopItem {
  limitedDrop?: boolean;
  id: string;
  slot: Slot;
  rarity: Rarity;
  name: string;
  description: string;
  preview: string;
  previewDark?: string;
  avatarCustomization?: AvatarCustomization;
  skinUrl: string;
  skin?: SkinData;
  profileTextures?: ProfileTextures;
  animation?: ShopAnimation;
  price: Price;
  availableTo: string | null;
  owned: boolean;
  equipped: boolean;
  visibleInMatch: boolean;
}

export interface Bundle {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  preview: string;
  items: string[];
  discount?: number;
  basePrice: Price;
  price: Price;
  ownedItems: string[];
  availableTo: string | null;
}

export type ShopTabId = "exclusive" | "holiday" | "elements" | "fields" | "profile" | "effects";

export interface ShopFilter {
  dropCount?: number;
  slot: Slot | null;
  title: string;
}

export interface ShopTab {
  dropCount?: number;
  collections?: string[];
  id: ShopTabId;
  items: ShopItem[];
  // Absent in a catalog cached before the filters came (отсутствует в витрине, сохранённой до появления фильтров).
  filters?: ShopFilter[];
}

export interface Featured {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  endsAt: string;
  target: { bundle: string } | { item: string };
}

export interface Shop {
  serverTime?: string;
  featured: Featured | null;
  tabs: ShopTab[];
  bundles: Bundle[];
}

export interface InventoryEntry {
  itemId: string;
  slot: Slot;
  item: Pick<
    ShopItem,
    | "name"
    | "description"
    | "rarity"
    | "preview"
    | "previewDark"
    | "avatarCustomization"
    | "skinUrl"
    | "skin"
    | "profileTextures"
    | "animation"
  >;
}

export interface Inventory {
  items: InventoryEntry[];
  loadout: Loadout;
}
