import { useTranslation } from "react-i18next";

import type { DayPlace } from "@entities/daily";
import { Text } from "@shared/ui/text";

import { styles } from "./daily-result-sheet-styles";

interface IDailyResultStanding {
  isPractice: boolean;
  place: DayPlace | null;
}

const DailyResultStanding = ({ isPractice, place }: IDailyResultStanding) => {
  const { t } = useTranslation();

  if (isPractice) {
    return (
      <Text variant="body.s" style={styles.muted}>
        {t("daily.result.practice")}
      </Text>
    );
  }
  if (place === null) {
    return (
      <Text variant="body.s" style={styles.muted}>
        {t("daily.result.counting")}
      </Text>
    );
  }
  return (
    <Text variant="title.m" style={styles.place}>
      {t("daily.place", { rank: place.rank, total: place.total })}
    </Text>
  );
};

export default DailyResultStanding;
