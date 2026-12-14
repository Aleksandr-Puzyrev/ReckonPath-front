import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { errorMessageKey } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { styles } from "./event-styles";

interface IEventQueryState {
  isLoading: boolean;
  isOnline: boolean;
  error: Error | null;
  onRetry: () => void;
}

const EventQueryState = ({ isLoading, isOnline, error, onRetry }: IEventQueryState) => {
  const { t } = useTranslation();
  return (
    <>
      {isLoading && (
        <View accessible accessibilityLabel={t("competition.loading")} style={styles.skeleton}>
          <View style={styles.skeletonTitle} />
          <View style={styles.skeletonLine} />
          <View style={styles.skeletonLine} />
        </View>
      )}
      {error !== null && (
        <>
          <Text variant="body.s" accessibilityLiveRegion="polite">
            {t(errorMessageKey(error))}
          </Text>
          <Button label={t("common.retry")} isDisabled={!isOnline} onPress={onRetry} />
        </>
      )}
    </>
  );
};

export default EventQueryState;
