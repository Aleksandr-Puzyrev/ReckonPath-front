import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { useServerMinute } from "@entities/app-config";
import { offerKeyOf, useAvatarShopQuery, useShopQuery } from "@entities/item";
import type { Currency, ShopOffer, Slot } from "@entities/item";
import { useIsOnline } from "@shared/api";
import { shopCardsOf, shopFiltersOf, visibleTabsOf } from "@widgets/shop-grid";
import type { ShopTabId } from "@widgets/shop-grid";

import { allItemsOf, featuredKeyOf, findOffer } from "./find-offer";

interface Shortage {
  amount: number;
  currency: Currency;
}

export const useShopScreen = () => {
  const { data: shop, error, isPending, refetch, dataUpdatedAt } = useShopQuery();
  const isOnline = useIsOnline();
  const now = useServerMinute();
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
  const [isEarnOpen, setIsEarnOpen] = useState(false);
  const tabs = shop === undefined ? [] : visibleTabsOf(shop);
  const tab = chosenTab !== null && tabs.includes(chosenTab) ? chosenTab : (tabs[0] ?? null);
  const featured = shop?.featured ?? null;
  const filters = shop === undefined || tab === null ? [] : shopFiltersOf(shop, tab);
  const hasSelectedFilter =
    (tab === "profile" && chosenSlot === "avatar") ||
    filters.some((filter) => filter.slot === chosenSlot);
  const slot = hasSelectedFilter ? chosenSlot : null;
  const isAvatarFilter = tab === "profile" && slot === "avatar";
  const { data: avatarShop } = useAvatarShopQuery(isAvatarFilter);
  const currentCatalog = isAvatarFilter ? (avatarShop ?? shop) : shop;
  // Keep the offer open if it expires before the dialog is dismissed (оставляем карточку открытой, если предложение истекло до закрытия диалога).
  const offer =
    selected === null || currentCatalog === undefined
      ? selected
      : (findOffer(currentCatalog, offerKeyOf(selected)) ?? selected);

  return {
    shop,
    error,
    isPending,
    isOnline,
    now,
    tabs,
    tab,
    cards:
      currentCatalog === undefined || tab === null
        ? []
        : shopCardsOf(currentCatalog, tab, isOwnedHidden, slot),
    filters,
    slot,
    featured: featured !== null && Date.parse(featured.endsAt) > now ? featured : null,
    updatedAt: dataUpdatedAt,
    isOwnedHidden,
    handleTabSelect: (next: ShopTabId) => {
      setChosenTab(next);
      setChosenSlot(null);
    },
    handleFilterSelect: setChosenSlot,
    handleOwnedToggle: () => setIsOwnedHidden((value) => !value),
    handleRetry: () => void refetch(),
    offer,
    items: shop === undefined ? [] : allItemsOf(shop),
    shortage,
    isEarnOpen: isEarnOpen || shortage !== null,
    handleOfferPress: setSelected,
    handleDropOpen: () => {
      if (shop === undefined || featured === null) return;
      setSelected(findOffer(shop, featuredKeyOf(featured)));
    },
    handlePreviewClose: () => setSelected(null),
    handleShortOf: (amount: number, currency: Currency) => setShortage({ amount, currency }),
    handleWalletPress: () => setIsEarnOpen(true),
    handleEarnClose: () => {
      setIsEarnOpen(false);
      setShortage(null);
    },
  };
};
