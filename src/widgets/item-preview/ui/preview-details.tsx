import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import {
  AnimationPreview,
  BombPreview,
  OfferPreview,
  ProfilePortrait,
  amountOf,
  formatCardLeft,
  formatLimitedDropLeft,
  isBoardSlot,
  offerViewOf,
  rarityLookOf,
} from "@entities/item";
import type { ShopItem, ShopOffer } from "@entities/item";
import { formatNumber } from "@shared/lib";
import { RarityTag } from "@shared/ui/rarity-tag";
import { Text } from "@shared/ui/text";

import type { PreviewLook, PreviewTheme } from "../model/preview-look";

import BundleParts from "./bundle-parts";
import { styles } from "./preview-details-styles";
import ThemeSwitch from "./theme-switch";

interface IPreviewDetails {
  offer: ShopOffer;
  items: readonly ShopItem[];
  renderBoard: (look: PreviewLook) => ReactNode;
  now: number;
}

const PreviewDetails = ({ offer, items, renderBoard, now }: IPreviewDetails) => {
  const { t, i18n } = useTranslation();
  const { rt, theme: appTheme } = useUnistyles();
  const [theme, setTheme] = useState<PreviewTheme>(rt.themeName === "light" ? "light" : "dark");
  const view = offerViewOf(offer);
  const animation = offer.kind === "item" ? offer.item.animation : undefined;
  const limited = offer.kind === "item" && offer.item.limitedDrop;
  const textures = offer.kind === "item" ? offer.item.skin?.[theme]?.textures : undefined;
  const fallback = limited && textures ? Object.values(textures)[0] : undefined;
  const still = (
    <OfferPreview
      preview={fallback ?? view.preview}
      previewDark={fallback ?? (offer.kind === "item" ? offer.item.previewDark : undefined)}
      profileTextures={view.profileTextures}
      themeMode={theme}
      rarity={view.rarity}
      slot={view.slot}
    />
  );
  const description = offer.kind === "item" ? offer.item.description : offer.bundle.description;
  const isDiscounted =
    offer.kind === "bundle" && amountOf(offer.bundle.basePrice) > amountOf(offer.bundle.price);

  return (
    <View style={styles.details}>
      <View style={styles.tags}>
        <Text variant="eyebrow" style={styles.type}>
          {t(`shop.types.${view.slot}`)}
          {view.discount ? " · " + t("shop.discount", { percent: view.discount }) : null}
        </Text>
        <RarityTag rarity={rarityLookOf(view.rarity)} label={t(`shop.rarity.${view.rarity}`)} />
      </View>
      <Text variant="title.l" accessibilityRole="header">
        {view.name}
      </Text>
      <Text variant="body.s" style={styles.secondary} numberOfLines={2}>
        {description}
      </Text>
      {view.availableTo === null ? null : (
        <Text variant="caption" style={styles.timer}>
          {t("shop.preview.left", {
            time: (limited ? formatLimitedDropLeft : formatCardLeft)(
              t,
              Date.parse(view.availableTo) - now,
            ),
          })}
        </Text>
      )}
      <View style={styles.visual}>
        {(view.slot === "avatar" || view.slot === "frame") && view.profileTextures !== undefined ? (
          <>
            <ProfilePortrait
              name={view.name}
              avatar={
                view.slot === "avatar"
                  ? view.profileTextures
                  : items.find((item) => item.slot === "avatar" && item.equipped)?.profileTextures
              }
              frame={
                view.slot === "frame"
                  ? view.profileTextures
                  : items.find((item) => item.slot === "frame" && item.equipped)?.profileTextures
              }
              radius={appTheme.radius.xl}
              size={appTheme.sizes.shop.previewVisual}
              themeMode={theme}
              animate
            />
            <ThemeSwitch theme={theme} onChange={setTheme} />
          </>
        ) : view.slot === "bomb" && limited && offer.kind === "item" ? (
          <>
            <BombPreview
              key={offer.item.id}
              skin={offer.item.skin?.[theme]}
              fallback={<View style={styles.placeholder}>{still}</View>}
            />
            <ThemeSwitch theme={theme} onChange={setTheme} />
          </>
        ) : animation !== undefined ? (
          <>
            <AnimationPreview
              key={`${theme}:${animation[theme].url}`}
              animation={animation[theme]}
              loop={animation.loop}
              fallback={<View style={styles.placeholder}>{still}</View>}
            />
            <ThemeSwitch theme={theme} onChange={setTheme} />
          </>
        ) : isBoardSlot(view.slot) && offer.kind === "item" ? (
          <>
            {renderBoard({
              packageUrl: offer.item.skinUrl,
              theme,
              ...(offer.item.skin === undefined ? {} : { skin: offer.item.skin }),
            })}
            <ThemeSwitch theme={theme} onChange={setTheme} />
          </>
        ) : (
          <View style={styles.placeholder}>{still}</View>
        )}
      </View>
      {offer.kind === "bundle" ? <BundleParts bundle={offer.bundle} items={items} /> : null}
      {isDiscounted && offer.kind === "bundle" ? (
        <Text variant="body.s" style={styles.strike}>
          {formatNumber(amountOf(offer.bundle.basePrice), i18n.language)}
        </Text>
      ) : null}
    </View>
  );
};

export default PreviewDetails;
