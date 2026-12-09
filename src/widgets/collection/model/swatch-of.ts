import type { SkinData } from "@entities/item";
import type { GradientName } from "@shared/ui/gradient";

import type { CollectionSlot } from "./collection-slots";

export type Swatch = { colors: readonly string[] } | { name: GradientName };

const ELEMENT_KEYS: Partial<Record<CollectionSlot, string>> = {
  fence: "fence",
  stream: "stream",
  rock: "rock",
  x2: "heavy",
  bridge: "bridge",
  bomb: "mine",
  target: "target",
  buoy: "buoy",
  beacon: "beaconTower",
};

const DEFAULT_SWATCH: Partial<Record<CollectionSlot, GradientName>> = {
  field: "elementField",
  fence: "elementFence",
  stream: "elementStream",
  rock: "elementRock",
  x2: "elementHeavy",
  bridge: "elementBridge",
  bomb: "elementBomb",
  target: "elementTarget",
  buoy: "elementBuoy",
  beacon: "elementBeacon",
};

const twoStops = (value: string | readonly string[] | undefined) => {
  if (value === undefined) return undefined;
  if (typeof value === "string") return [value, value];
  return value.length === 0 ? undefined : value;
};

// A board item's tile shows a colour of its skin; without one, the default element colour (плитка предмета поля показывает цвет его скина; без него — цвет элемента по умолчанию).
export const swatchOf = (
  slot: CollectionSlot,
  skin: SkinData | undefined,
  theme: "light" | "dark",
): Swatch | null => {
  const fallback = DEFAULT_SWATCH[slot];
  if (fallback === undefined) return null;
  const themeSkin = skin?.[theme] ?? skin?.light ?? skin?.dark;
  const elementKey = ELEMENT_KEYS[slot];
  const colors = twoStops(
    elementKey === undefined ? themeSkin?.cell?.stops : themeSkin?.elements?.[elementKey],
  );
  return colors === undefined ? { name: fallback } : { colors };
};
