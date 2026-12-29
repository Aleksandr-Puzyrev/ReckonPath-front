import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Gradient } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";

import LockIcon from "@assets/icons/arena/lock.svg";

import type { ArenaLink, ShopDrop } from "../model/home-summary-type";

import { styles } from "./home-summary-styles";

interface IQuickLinks {
  arena: ArenaLink;
  drop: ShopDrop | null;
  onArena: () => void;
  onShop: () => void;
}

const QuickLinks = ({ arena, drop, onArena, onShop }: IQuickLinks) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const league = arena.isUnlocked ? arena.league : null;
  const arenaStatus = arena.isUnlocked
    ? [league?.label, league?.trophies].filter(Boolean).join(", ")
    : t("home.links.arenaLocked", { n: arena.unlockLevel });

  return (
    <View style={styles.links}>
      <Pressable
        testID="home-arena"
        accessibilityRole="button"
        accessibilityLabel={[t("home.links.arena"), arenaStatus].filter(Boolean).join(", ")}
        onPress={onArena}
        style={({ pressed }) => [styles.link, pressed ? styles.pressed : null]}
      >
        <Text variant="eyebrow" style={styles.secondary}>
          {t("home.links.arena")}
        </Text>
        {arena.isUnlocked ? null : (
          <View style={styles.row}>
            <LockIcon
              width={theme.sizes.icon.s}
              height={theme.sizes.icon.s}
              color={theme.colors.text.secondary}
            />
            <Text variant="body.s" style={styles.secondary}>
              {arenaStatus}
            </Text>
          </View>
        )}
        {league === null ? null : (
          <View style={styles.row}>
            <View style={[styles.emblem, { backgroundColor: theme.colors.league[league.tone] }]} />
            <View style={styles.league}>
              <Text variant="title.s" numberOfLines={1} adjustsFontSizeToFit>
                {league.label}
              </Text>
              <Text variant="caption" style={styles.trophies}>
                {league.trophies}
              </Text>
            </View>
          </View>
        )}
      </Pressable>
      <Pressable
        testID="home-shop"
        accessibilityRole="button"
        accessibilityLabel={[t("home.links.shop"), drop?.title, drop?.left]
          .filter(Boolean)
          .join(", ")}
        onPress={onShop}
        style={({ pressed }) => [styles.link, pressed ? styles.pressed : null]}
      >
        <Text variant="eyebrow" style={styles.secondary}>
          {t("home.links.shop")}
        </Text>
        {drop === null ? null : (
          <>
            <Text variant="title.s" numberOfLines={2}>
              {drop.title}
            </Text>
            <View style={styles.timer} testID="home-drop">
              <Gradient name="hot" radius={theme.radius.xs} />
              <Text variant="eyebrow" style={styles.onAccent}>
                {drop.left}
              </Text>
            </View>
          </>
        )}
      </Pressable>
    </View>
  );
};

export default QuickLinks;
