import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { IconButton } from "@shared/ui/icon-button";
import { Screen } from "@shared/ui/screen";
import { Segmented } from "@shared/ui/segmented";
import { Text } from "@shared/ui/text";

import ChevronLeftIcon from "@assets/icons/levels/chevron-left.svg";

import { styles } from "./profile-statistics-styles";
import { ArenaStatisticsTab, CampaignStatisticsTab, DailyStatisticsTab } from "./statistics-tabs";

const TABS = {
  campaign: CampaignStatisticsTab,
  arena: ArenaStatisticsTab,
  daily: DailyStatisticsTab,
};

const ProfileStatisticsScreen = () => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const [tab, setTab] = useState<keyof typeof TABS>("campaign");
  const ActiveTab = TABS[tab];
  const iconSize = theme.sizes.iconButton.icon;
  return (
    <Screen style={styles.screen}>
      <View style={styles.header}>
        <IconButton
          accessibilityLabel={t("common.back")}
          icon={
            <ChevronLeftIcon width={iconSize} height={iconSize} color={theme.colors.text.primary} />
          }
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/profile"))}
        />
        <Text variant="title.m" accessibilityRole="header" style={styles.title}>
          {t("profile.stats.title")}
        </Text>
        <View style={styles.spacer} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Segmented
          options={[
            { value: "campaign", label: t("profile.statistics.campaign") },
            { value: "arena", label: t("tabs.arena") },
            { value: "daily", label: t("profile.statistics.daily") },
          ]}
          value={tab}
          onChange={setTab}
          testID="statistics-tabs"
        />
        <ActiveTab />
      </ScrollView>
    </Screen>
  );
};

export default ProfileStatisticsScreen;
