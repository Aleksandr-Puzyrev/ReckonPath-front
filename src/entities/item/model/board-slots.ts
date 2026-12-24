import type { Slot } from "./item-type";

export const BOARD_SLOTS = [
  "field",
  "fence",
  "stream",
  "rock",
  "x2",
  "bridge",
  "bomb",
  "buoy",
  "beacon",
  "target",
] as const satisfies readonly Slot[];

export const isBoardSlot = (slot: string) => BOARD_SLOTS.some((boardSlot) => boardSlot === slot);

// Slots a closed board shows, so the showroom card can draw them in the item's skin, decision 0085 (слоты, которые видны на закрытом поле, — карточка витрины рисует их в скине товара, решение 0085).
const SHOWCASE_SLOTS = [
  "field",
  "fence",
  "stream",
  "rock",
  "x2",
  "bridge",
  "beacon",
] as const satisfies readonly Slot[];

export const isShowcaseSlot = (slot: string) => SHOWCASE_SLOTS.some((visible) => visible === slot);
