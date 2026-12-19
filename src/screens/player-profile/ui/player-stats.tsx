import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { PlayerProfile } from "@entities/player";
import { formatNumber, formatPercent } from "@shared/lib";
import { Text } from "@shared/ui/text";

import { styles } from "./player-profile-styles";

interface IPlayerStats {
  profile: PlayerProfile;
}

const PlayerStats = ({ profile }: IPlayerStats) => {
  const { t, i18n } = useTranslation();
  const { stats } = profile;
  const format = (count: number) => formatNumber(count, i18n.language);
  const campaign = [
    { key: "defended", label: t("profile.stats.defended"), value: profile.defenseWins },
    { key: "levels", label: t("profile.stats.levels"), value: profile.levelsDone },
    { key: "stars", label: t("profile.stats.stars"), value: profile.stars },
  ];
  const tiles = [
    {
      key: "wins",
      label: t("player.wins"),
      value: `${formatNumber(stats.wins, i18n.language)} · ${formatPercent(stats.winRate, i18n.language)}`,
    },
    { key: "peak", label: t("player.peak"), value: format(stats.peak) },
    ...campaign.flatMap(({ key, label, value }) =>
      value === undefined ? [] : [{ key, label, value: format(value) }],
    ),
    {
      key: "streak",
      label: t("player.streak"),
      value: `${format(stats.streak)} / ${format(stats.bestStreak)}`,
    },
  ];

  const renderTile = ({ key, label, value }: (typeof tiles)[number]) => (
    <View key={key} style={styles.stat} testID={`player-stat-${key}`}>
      <Text variant="caption" style={styles.secondary} numberOfLines={1}>
        {label}
      </Text>
      <Text variant="title.s" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );

  return (
    <View style={styles.stats}>
      <View style={styles.statRow}>{tiles.slice(0, 3).map(renderTile)}</View>
      {tiles.length > 3 ? (
        <View style={styles.statRow}>{tiles.slice(3).map(renderTile)}</View>
      ) : null}
    </View>
  );
};

export default PlayerStats;
