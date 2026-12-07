import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useAchievements } from "@entities/competition";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { styles } from "./achievement-styles";

interface IAchievementPreview {
  onOpenAll: () => void;
}

const AchievementPreview = ({ onOpenAll }: IAchievementPreview) => {
  const { t } = useTranslation();
  const { data } = useAchievements();
  const preview = data?.filter(({ eligible, claimed }) => eligible || claimed).slice(0, 4);

  return (
    <View style={styles.list}>
      <View style={styles.previewHeader}>
        <Text variant="eyebrow" accessibilityRole="header" style={styles.previewTitle}>
          {t("competition.achievements")}
        </Text>
        <Button
          label={t("competition.allAchievements")}
          accessibilityLabel={t("competition.achievements")}
          variant="ghost"
          onPress={onOpenAll}
        />
      </View>
      {preview && preview.length > 0 && (
        <View style={styles.grid}>
          {preview.map(({ id, title }) => (
            <View key={id} style={styles.card}>
              <Text variant="body.s">{title}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default AchievementPreview;
