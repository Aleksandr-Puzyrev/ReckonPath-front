import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { components } from "@shared/api";
import { Text } from "@shared/ui/text";

import { styles } from "./daily-screen-styles";

const DailyActivity = ({ activity }: { activity: components["schemas"]["DailyActivity"] }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.activity}>
      <Text variant="title.m" accessibilityRole="header">
        {t("economy.activity")}
      </Text>
      <Text variant="body.m">{t("economy.days", { value: activity.activeDays })}</Text>
      {activity.milestones?.map((step) => (
        <View key={step.days} style={styles.milestone}>
          <Text variant="body.s">{t("economy.dayStep", step)}</Text>
          <Text variant="caption">
            {step.claimed
              ? t("competition.claimed")
              : Math.min(activity.activeDays, step.days) + " / " + step.days}
          </Text>
        </View>
      ))}
      {activity.grantedToday ? <Text variant="caption">{t("economy.today")}</Text> : null}
    </View>
  );
};
export default DailyActivity;
