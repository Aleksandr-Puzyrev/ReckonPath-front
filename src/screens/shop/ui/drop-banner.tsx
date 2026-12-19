import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ProductPrice } from "@widgets/shop-grid";
import { OfferPreview, formatLimitedDropLeft } from "@entities/item";
import type { ShopItem } from "@entities/item";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { styles } from "./drop-banner-styles";

interface IDropBanner {
  featured: ShopItem;
  now: number;
  onOpen: () => void;
}

const DropBanner = ({ featured, now, onOpen }: IDropBanner) => {
  const { t } = useTranslation();

  return (
    <View style={styles.banner}>
      <View style={styles.top}>
        <Text variant="eyebrow" style={styles.label}>
          {t("shop.drop.label")}
        </Text>
        <View style={styles.timer}>
          <Text variant="eyebrow" style={styles.timerText}>
            {formatLimitedDropLeft(t, Date.parse(featured.availableTo ?? "") - now)}
          </Text>
        </View>
      </View>
      <View style={styles.product}>
        <View style={styles.art}>
          <OfferPreview
            preview={featured.preview}
            previewDark={featured.previewDark}
            rarity={featured.rarity}
            slot={featured.slot}
            preferPreview
          />
        </View>
        <View style={styles.details}>
          <Text variant="title.s" accessibilityRole="header">
            {featured.name}
          </Text>
          <ProductPrice price={featured.price} mark={null} />
        </View>
      </View>
      <Button label={t("shop.drop.open")} onPress={onOpen} variant="primary" />
    </View>
  );
};

export default DropBanner;
