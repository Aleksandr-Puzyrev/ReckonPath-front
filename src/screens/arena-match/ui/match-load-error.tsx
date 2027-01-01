import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useIsOnline } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { styles } from "./arena-match-styles";

interface IMatchLoadError {
  onRetry: () => void;
}

const MatchLoadError = ({ onRetry }: IMatchLoadError) => {
  const { t } = useTranslation();
  const isOnline = useIsOnline();

  return (
    <View style={styles.loadError}>
      <Text variant="body.m" style={styles.turnLine} accessibilityLiveRegion="polite">
        {t(isOnline ? "errors.generic" : "common.offline")}
      </Text>
      <Button testID="match-retry" label={t("common.retry")} variant="primary" onPress={onRetry} />
      <Button
        testID="match-leave"
        label={t("common.back")}
        onPress={() => router.dismissTo("/arena")}
      />
    </View>
  );
};

export default MatchLoadError;
