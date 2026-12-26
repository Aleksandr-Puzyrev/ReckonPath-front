import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import {
  OfferPreview,
  formatLimitedDropLeft,
  formatCardLeft,
  offerViewOf,
  rarityLookOf,
} from "@entities/item";
import type { ShopOffer, Slot } from "@entities/item";
import { RarityTag } from "@shared/ui/rarity-tag";
import { Text } from "@shared/ui/text";

import ProductPrice from "./product-price";
import { styles } from "./product-card-styles";

const ANIMATED_BOARD_ART_SLOTS = new Set<Slot>(["x2", "rock", "beacon"]);

interface IProductCard {
  card: ShopOffer;
  now: number;
  board: ReactNode;
  onPress: (card: ShopOffer) => void;
}

const ProductCard = ({ card, now, board, onPress }: IProductCard) => {
  const { t } = useTranslation();
  const view = offerViewOf(card);
  const [failedPreview, setFailedPreview] = useState<string | null>(null);
  const limited = card.kind === "item" && card.item.limitedDrop;
  const showCatalogueArt =
    board !== null &&
    card.kind === "item" &&
    (limited ||
      (ANIMATED_BOARD_ART_SLOTS.has(card.item.slot) && card.item.animation !== undefined)) &&
    view.preview !== "" &&
    failedPreview !== view.preview;
  styles.useVariants({ rarity: rarityLookOf(view.rarity) });
  const type = t(`shop.types.${view.slot}`);
  const typeLine = view.discount
    ? `${type} · ${t("shop.discount", { percent: view.discount })}`
    : view.isVisibleInMatch
      ? `${type} · ${t("shop.inMatch")}`
      : type;
  const timer =
    view.availableTo === null
      ? null
      : (limited ? formatLimitedDropLeft : formatCardLeft)(t, Date.parse(view.availableTo) - now);
  const amount = "emeralds" in view.price ? view.price.emeralds : view.price.coins;
  const priceLabel =
    view.mark === null
      ? t("emeralds" in view.price ? "wallet.emeralds" : "wallet.coins", { count: amount })
      : t(`shop.${view.mark}`);
  // The card reads as one element, so its label carries everything the eye sees on it (карточка читается одним элементом, поэтому её подпись несёт всё, что видно глазу).
  const label = [
    view.name,
    typeLine,
    t(`shop.rarity.${view.rarity}`),
    priceLabel,
    timer,
    limited ? t("shop.drop.label") : null,
  ]
    .filter((part) => part !== null)
    .join(", ");

  return (
    <Pressable
      testID={`product-${card.kind === "item" ? card.item.id : card.bundle.id}`}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => onPress(card)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View>
        {board === null || showCatalogueArt ? (
          <OfferPreview
            preview={view.preview}
            previewDark={card.kind === "item" ? card.item.previewDark : undefined}
            profileTextures={view.profileTextures}
            preferPreview={!!limited || view.slot === "avatar"}
            rarity={view.rarity}
            slot={view.slot}
            onError={showCatalogueArt ? () => setFailedPreview(view.preview) : undefined}
          />
        ) : (
          <View style={styles.board}>{board}</View>
        )}
        {timer === null ? null : (
          <View style={styles.timer}>
            <Text variant="caption" style={styles.timerText}>
              {timer}
            </Text>
          </View>
        )}
      </View>
      {limited ? <Text variant="eyebrow">{t("shop.drop.label")}</Text> : null}
      <Text variant="title.s" numberOfLines={2}>
        {view.name}
      </Text>
      <Text variant="caption" style={styles.type}>
        {typeLine}
      </Text>
      <View style={styles.bottom}>
        <RarityTag rarity={rarityLookOf(view.rarity)} label={t(`shop.rarity.${view.rarity}`)} />
        <ProductPrice price={view.price} mark={view.mark} />
      </View>
    </Pressable>
  );
};

export default ProductCard;
