import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Gradient } from "@shared/ui/gradient";
import { GridPattern } from "@shared/ui/grid-pattern";
import { Text } from "@shared/ui/text";

import StarIcon from "@assets/icons/play/star.svg";

import type { WorldItem } from "../model/build-list-items";

import { styles } from "./world-header-styles";

// Long world names shrink to fit one line instead of being cut (длинные названия миров уменьшаются до одной строки, а не обрезаются).
const MIN_TITLE_SCALE = 0.7;

interface IWorldHeader {
  item: WorldItem;
}

const WorldHeader = ({ item }: IWorldHeader) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { world, isUnlocked, isPerfect } = item;
  const { stars, starsMax: maxStars } = world;
  styles.useVariants({ isUnlocked, isPerfect });
  const name = world.title;
  const subtitle = isUnlocked ? world.subtitle : t("levels.worldLocked", { n: world.number - 1 });

  return (
    <View style={styles.card} accessible accessibilityLabel={`${name}, ${subtitle}`}>
      {isUnlocked ? (
        <Gradient colors={[world.colorFrom, world.colorTo]} radius={theme.radius.xl} />
      ) : null}
      <GridPattern step={theme.sizes.worldHeader.gridStep} color={theme.colors.onHero.grid} />
      <View style={styles.texts}>
        <Text variant="eyebrow" style={styles.eyebrow}>
          {t("levels.world.label", { n: world.number })}
        </Text>
        <Text
          variant="display.m"
          style={styles.title}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={MIN_TITLE_SCALE}
        >
          {name}
        </Text>
        <Text variant="caption" style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <View style={styles.side}>
        {isPerfect ? (
          <View style={styles.badge}>
            <Gradient name="perfectBadge" radius={theme.radius.m} />
            <Text variant="eyebrow" style={styles.badgeText}>
              {t("levels.world.perfect")}
            </Text>
          </View>
        ) : null}
        {maxStars === 0 ? null : (
          <View style={styles.stars}>
            <StarIcon
              width={theme.sizes.icon.s}
              height={theme.sizes.icon.s}
              color={theme.colors.text.onAccent}
            />
            <Text variant="title.s" style={styles.starsText}>
              {`${stars} / ${maxStars}`}
            </Text>
          </View>
        )}
        <Text variant="caption" style={styles.range}>
          {`${world.firstLevel}–${world.lastLevel}`}
        </Text>
      </View>
    </View>
  );
};

export default WorldHeader;
