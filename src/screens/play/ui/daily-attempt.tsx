import { useTranslation } from "react-i18next";

import { Text } from "@shared/ui/text";

import { styles } from "./daily-attempt-styles";

interface IDailyAttempt {
  attempt: number;
  isPractice: boolean;
}

const DailyAttempt = ({ attempt, isPractice }: IDailyAttempt) => {
  const { t } = useTranslation();

  return (
    <Text variant="caption" style={styles.text} testID="daily-attempt">
      {isPractice ? t("daily.result.practice") : t("daily.attempt", { n: attempt })}
    </Text>
  );
};

export default DailyAttempt;
