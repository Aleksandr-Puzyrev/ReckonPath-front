import { isBoardSlot } from "./board-slots";
import type { ShopItem, ShopItemView } from "./item-type";
import { shopItemOf } from "./shop-of";

export type BoardSkinSource = Pick<ShopItem, "skinUrl" | "skin">;

export const boardSkinsOf = (views: Record<string, ShopItemView>): BoardSkinSource[] =>
  Object.values(views).flatMap((view) => {
    const item = shopItemOf(view);
    return item === null || !isBoardSlot(item.slot) ? [] : [item];
  });
