import { useTranslation } from "react-i18next";

import type { MatchView } from "@entities/match";
import { openPlayerProfile, PlayerLink } from "@entities/player";
import { Text } from "@shared/ui/text";

import { styles } from "./match-details-styles";

interface IDetailsTitle {
  match: MatchView;
}

const DetailsTitle = ({ match }: IDetailsTitle) => {
  const { t } = useTranslation();
  const { rival } = match;
  const rivalId = rival.bot === true ? undefined : rival.id;
  const title = (
    <Text variant="title.m" accessibilityRole="header" numberOfLines={1} style={styles.title}>
      {t("arena.details.title", { name: rival.name })}
    </Text>
  );

  if (rivalId === undefined) return title;
  return (
    <PlayerLink
      testID="details-rival"
      name={rival.name}
      style={styles.titleLink}
      onPress={() => openPlayerProfile(rivalId)}
    >
      {title}
    </PlayerLink>
  );
};

export default DetailsTitle;
