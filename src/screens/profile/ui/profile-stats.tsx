import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useArenaUnlock } from "@features/arena-access";
import { useArenaQuery } from "@entities/arena";
import { useCampaignStats } from "@entities/level";
import { useStreakQuery } from "@entities/streak";
import { formatNumber, formatPercent } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { styles } from "./profile-screen-styles";

const ProfileStats = () => {
  const { t, i18n } = useTranslation();
  const { isUnlocked } = useArenaUnlock();
  const { data: campaign } = useCampaignStats();
  const { data: arena } = useArenaQuery(isUnlocked);
  const { data: streak } = useStreakQuery();
  const format = (value: number) => formatNumber(value, i18n.language);
  const none = t("profile.stats.none");
  const stats = isUnlocked ? arena?.stats : undefined;
  const tiles = [
    { key: "levels", value: campaign === undefined ? none : format(campaign.levelsDone) },
    { key: "stars", value: campaign === undefined ? none : format(campaign.stars) },
    {
      key: "wins",
      value:
        stats === undefined
          ? none
          : `${format(stats.wins)} · ${formatPercent(stats.winRate, i18n.language)}`,
    },
    { key: "peak", value: stats === undefined ? none : format(stats.peak) },
    {
      key: "streak",
      value: streak === undefined ? none : `${format(streak.current)} / ${format(streak.best)}`,
    },
    {
      key: "defended",
      value: isUnlocked && arena?.activeMap !== undefined ? format(arena.activeMap.wins) : none,
    },
  ] as const;

  return (
    <View style={styles.stats}>
      <Text variant="eyebrow" style={styles.section} accessibilityRole="header">
        {t("profile.stats.title")}
      </Text>
      <View style={styles.statsGrid}>
        {tiles.map(({ key, value }) => (
          <View
            key={key}
            style={styles.stat}
            testID={`profile-stat-${key}`}
            accessible
            accessibilityLabel={`${t(`profile.stats.${key}`)}: ${value}`}
          >
            <Text variant="caption" style={styles.section} numberOfLines={1}>
              {t(`profile.stats.${key}`)}
            </Text>
            <Text variant="number.counter" numberOfLines={1} adjustsFontSizeToFit>
              {value}
            </Text>
          </View>
        ))}
      </View>
      <Button
        label={t("profile.statistics.details")}
        onPress={() => router.push("/profile/statistics")}
        variant="ghost"
        size="s"
      />
    </View>
  );
};

export default ProfileStats;
