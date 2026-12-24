import { useQueryClient } from "@tanstack/react-query";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { useEffect, useState, useRef } from "react";

import {
  itemKeys,
  offerKeyOf,
  useRandomDropQuery,
  useAvatarShopQuery,
  useShopQuery,
} from "@entities/item";
import type { Currency, ShopOffer, Slot } from "@entities/item";
import { useIsOnline } from "@shared/api";
import { shopCardsOf, shopFiltersOf, visibleTabsOf } from "@widgets/shop-grid";
import type { ShopTabId } from "@widgets/shop-grid";

import { allItemsOf, findOffer } from "./find-offer";

interface Shortage {
  amount: number;
  currency: Currency;
}

export const useShopScreen = () => {
  const { data: shop, error, isPending, refetch, dataUpdatedAt } = useShopQuery();
  const isOnline = useIsOnline();
  const focused = useIsFocused();
  const drop = useRandomDropQuery(focused && isOnline);
  const [tick, setTick] = useState(Date.now);
  useEffect(() => {
    if (!focused) return;
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [focused]);
  const localNow = Math.max(tick, dataUpdatedAt, drop.dataUpdatedAt);
  const clock = (time: string | undefined, at: number) =>
    time ? Date.parse(time) + Math.max(0, localNow - at) : localNow;
  const now = clock(shop?.serverTime, dataUpdatedAt);
  const dropNow = clock(drop.data?.serverTime, drop.dataUpdatedAt);
  const [limited, setLimited] = useState(false);
  const { category } = useLocalSearchParams<{ category?: string }>();
  const [chosenTab, setChosenTab] = useState<ShopTabId | null>(
    category === "avatar" ? "profile" : null,
  );
  const [chosenSlot, setChosenSlot] = useState<Slot | null>(
    category === "avatar" ? "avatar" : null,
  );
  const [isOwnedHidden, setIsOwnedHidden] = useState(false);
  const [selected, setSelected] = useState<ShopOffer | null>(null);
  const [shortage, setShortage] = useState<Shortage | null>(null);
  const tabs = shop === undefined ? [] : visibleTabsOf(shop);
  const tab = chosenTab !== null && tabs.includes(chosenTab) ? chosenTab : (tabs[0] ?? null);
  const candidate = drop.data?.item;
  const featured =
    shop &&
    isOnline &&
    !drop.isError &&
    candidate?.availableTo &&
    Date.parse(candidate.availableTo) > dropNow
      ? candidate
      : null;
  const filters = shop === undefined || tab === null ? [] : shopFiltersOf(shop, tab);
  const hasSelectedFilter =
    (tab === "profile" && chosenSlot === "avatar") ||
    filters.some((filter) => filter.slot === chosenSlot);
  const slot = hasSelectedFilter ? chosenSlot : null;
  const isAvatarFilter = tab === "profile" && slot === "avatar";
  const { data: avatarShop } = useAvatarShopQuery(isAvatarFilter);
  const currentCatalog = isAvatarFilter ? (avatarShop ?? shop) : shop;
  const client = useQueryClient();
  const refreshed = useRef(new Set<string>());
  useEffect(() => {
    if (!focused || !isOnline) return;
    const deadlines = new Set<string>();
    for (const catalog of [shop, avatarShop]) {
      if (!catalog) continue;
      for (const item of allItemsOf(catalog)) {
        if (item.limitedDrop && item.availableTo && Date.parse(item.availableTo) <= now)
          deadlines.add(item.availableTo);
      }
    }
    if (candidate?.availableTo && Date.parse(candidate.availableTo) <= dropNow)
      deadlines.add(candidate.availableTo);
    if (![...deadlines].some((end) => !refreshed.current.has(end))) return;
    deadlines.forEach((end) => refreshed.current.add(end));
    void client.invalidateQueries({ queryKey: itemKeys.shop() });
    void client.invalidateQueries({ queryKey: itemKeys.drop() });
  }, [client, focused, isOnline, shop, avatarShop, candidate, now, dropNow]);
  const fromBanner =
    selected?.kind === "item" && selected.item === candidate && drop.dataUpdatedAt >= dataUpdatedAt;
  const offer =
    selected === null || currentCatalog === undefined || fromBanner
      ? selected
      : (findOffer(currentCatalog, offerKeyOf(selected)) ?? selected);

  const meta = shop?.tabs.find(({ id }) => id === tab);
  const count =
    slot === null ? meta?.dropCount : filters.find((filter) => filter.slot === slot)?.dropCount;
  const allCards =
    currentCatalog === undefined || tab === null
      ? []
      : shopCardsOf(currentCatalog, tab, false, slot);
  const active = allCards.filter(
    (card) =>
      card.kind !== "item" ||
      !card.item.limitedDrop ||
      !card.item.availableTo ||
      Date.parse(card.item.availableTo) > now,
  );
  const dropCount =
    meta?.collections?.includes("limited_drop") && meta.collections.includes("all")
      ? Math.max(0, (count ?? 0) - (allCards.length - active.length))
      : 0;
  const limitedOnly = limited && dropCount > 0;
  const expired =
    offer?.kind === "item" &&
    offer.item.limitedDrop &&
    offer.item.availableTo &&
    Date.parse(offer.item.availableTo) <= (fromBanner ? dropNow : now);
  return {
    shop,
    error,
    isPending,
    isOnline,
    now,
    tabs,
    tab,
    cards: active.filter(
      (card) =>
        (!limitedOnly || (card.kind === "item" && card.item.limitedDrop)) &&
        (!isOwnedHidden || !(card.kind === "item" ? card.item.owned : card.isComplete)),
    ),
    dropCount,
    limitedOnly,
    setLimited,
    dropNow,
    filters,
    slot,
    featured,
    updatedAt: dataUpdatedAt,
    isOwnedHidden,
    handleTabSelect: (next: ShopTabId) => {
      setLimited(false);
      setChosenTab(next);
      setChosenSlot(null);
    },
    handleFilterSelect: (next: Slot | null) => {
      setLimited(false);
      setChosenSlot(next);
    },
    handleOwnedToggle: () => setIsOwnedHidden((value) => !value),
    handleRetry: () => void refetch(),
    offer: expired ? null : offer,
    offerNow: fromBanner ? dropNow : now,
    items: shop === undefined ? [] : allItemsOf(shop),
    shortage,
    isEarnOpen: shortage !== null,
    handleOfferPress: setSelected,
    handleDropOpen: () => {
      if (featured) setSelected({ kind: "item", item: featured });
    },
    handlePreviewClose: () => setSelected(null),
    handleShortOf: (amount: number, currency: Currency) => setShortage({ amount, currency }),
    handleWalletPress: () => router.push("/wallet"),
    handleEarnClose: () => {
      setShortage(null);
    },
  };
};
