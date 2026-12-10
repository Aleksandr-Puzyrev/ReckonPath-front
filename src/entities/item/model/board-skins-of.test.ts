import type { ShopItemView } from "./item-type";
import { boardSkinsOf } from "./board-skins-of";
import { shopItemOf } from "./shop-of";

const view = (kind: ShopItemView["kind"], key: string): ShopItemView => ({
  key,
  tab: "elements",
  kind,
  title: key,
  description: "",
  rarity: "rare",
  currency: "coins",
  price: 100,
  owned: true,
  equipped: true,
});

describe("boardSkinsOf", () => {
  test("keeps the board kinds of a player's skins and drops the rest", () => {
    const skins = boardSkinsOf({
      board: view("board", "night"),
      bomb: view("bomb", "flash"),
      avatar: view("avatar", "fox"),
      tap: view("tap", "spark"),
    });

    expect(skins).toEqual([shopItemOf(view("board", "night")), shopItemOf(view("bomb", "flash"))]);
  });
});
