import { useQueries } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { useUnistyles } from "react-native-unistyles";

import { BOARD_SLOTS, skinQueryOptions, useInventoryQuery } from "@entities/item";
import type { BoardSkinSource, SkinData } from "@entities/item";

import { boardSkinFor } from "./board-skin";
import type { BoardTheme } from "./board-skin";

export interface BoardLook {
  packageUrl: string | null;
  theme: BoardTheme;
  skin?: SkinData;
}

// A stable combine keeps the packages array the same until a skin arrives, so the board scene is not rebuilt on every render (стабильный combine сохраняет массив пакетов, пока не придёт скин, поэтому сцена поля не перестраивается на каждом рендере).
const dataOf = <T>(results: UseQueryResult<T>[]) => results.map(({ data }) => data);

const useEquippedSkins = () => {
  const { data: inventory } = useInventoryQuery();
  return BOARD_SLOTS.flatMap((slot) => {
    const id = inventory?.loadout[slot];
    const entry = inventory?.items.find(({ itemId }) => itemId === id);
    return entry === undefined ? [] : [entry.item];
  });
};

// Another player's board passes their skins instead of mine (поле другого игрока передаёт его скины вместо моих).
export const useBoardSkin = (look?: BoardLook, ownerSkins?: readonly BoardSkinSource[]) => {
  const { rt } = useUnistyles();
  const equipped = useEquippedSkins();
  const ownSkins = ownerSkins ?? equipped;
  const sources =
    look === undefined ? ownSkins : [{ skinUrl: look.packageUrl ?? "", skin: look.skin }];
  const theme = look?.theme ?? (rt.themeName === "light" ? "light" : "dark");
  const urls = sources.flatMap(({ skinUrl }) => (skinUrl === "" ? [] : [skinUrl]));
  const skins = useQueries({ queries: urls.map(skinQueryOptions), combine: dataOf });
  const packages = new Map(urls.map((url, index) => [url, skins[index]]));

  return boardSkinFor(
    theme,
    sources.flatMap(({ skin, skinUrl }) => {
      const part = skin?.[theme] ?? packages.get(skinUrl)?.[theme];
      return part === undefined ? [] : [part];
    }),
  );
};
