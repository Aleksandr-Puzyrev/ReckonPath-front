import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useCompetitionAvailable } from "@entities/competition";
import { IconButton } from "@shared/ui/icon-button";
import { Screen } from "@shared/ui/screen";
import { Text } from "@shared/ui/text";
import { AchievementList } from "@widgets/achievements";

import ChevronLeftIcon from "@assets/icons/levels/chevron-left.svg";

import { styles } from "./achievements-screen-styles";

const AchievementsScreen = () => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const isAvailable = useCompetitionAvailable();
  const iconSize = theme.sizes.iconButton.icon;

  return (
    <Screen style={styles.screen}>
      <View style={styles.header}>
        <IconButton
          accessibilityLabel={t("common.back")}
          icon={
            <ChevronLeftIcon width={iconSize} height={iconSize} color={theme.colors.text.primary} />
          }
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/profile");
          }}
        />
        <Text variant="title.m" accessibilityRole="header" style={styles.title}>
          {t("competition.achievements")}
        </Text>
        <View style={styles.side} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {isAvailable ? (
          <AchievementList />
        ) : (
          <Text variant="body.s">{t("competition.unavailable")}</Text>
        )}
      </ScrollView>
    </Screen>
  );
};

export default AchievementsScreen;
