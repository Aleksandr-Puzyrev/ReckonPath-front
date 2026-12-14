import { router } from "expo-router";
import type { Href } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { IconButton } from "@shared/ui/icon-button";
import { Text } from "@shared/ui/text";

import ChevronLeftIcon from "@assets/icons/levels/chevron-left.svg";

import { styles } from "./event-styles";

const EventHeader = ({
  title,
  context,
  isList = false,
  fallback,
}: {
  title: string;
  context?: string | undefined;
  isList?: boolean;
  fallback?: Href;
}) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const size = theme.sizes.iconButton.icon;
  return (
    <View style={styles.header}>
      <IconButton
        accessibilityLabel={t("common.back")}
        icon={<ChevronLeftIcon width={size} height={size} color={theme.colors.text.primary} />}
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace(fallback ?? (isList ? "/" : "/events"));
        }}
      />
      <View style={styles.heading}>
        {context !== undefined && (
          <Text variant="eyebrow" style={styles.context}>
            {context}
          </Text>
        )}
        <Text variant={context === undefined ? "title.m" : "title.l"} accessibilityRole="header">
          {title}
        </Text>
      </View>
    </View>
  );
};

export default EventHeader;
