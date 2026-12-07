import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";
import { uuidv7 } from "uuidv7";

import { deviceKeys } from "@entities/device";
import { useSettingsStore } from "@entities/settings";
import {
  apiClient,
  clearCurrentPushTokens,
  errorMessageKey,
  readData,
  runCurrentPushOperation,
  useIsOnline,
} from "@shared/api";
import { Button } from "@shared/ui/button";
import { SettingsRow } from "@shared/ui/settings-row";
import { Text } from "@shared/ui/text";
import { Toggle } from "@shared/ui/toggle";

import BellIcon from "@assets/icons/settings/bell.svg";

import { setUpNativeDelivery } from "../model/native-push";

import { styles } from "./push-controls-styles";

const PushControls = () => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const client = useQueryClient();
  const enabled = useSettingsStore((state) => state.isPushDeliveryEnabled);
  const setEnabled = useSettingsStore((state) => state.setPushDelivery);
  const online = useIsOnline();
  const [denied, setDenied] = useState(false);
  const enable = useMutation({
    networkMode: "always",
    mutationFn: () => setUpNativeDelivery(t("deviceNotifications.title"), true, () => true),
    onSuccess: (result) => {
      setDenied(result === "permissionDenied");
      if (result === "registered") {
        setEnabled(true);
        void client.invalidateQueries({ queryKey: deviceKeys.all });
      }
    },
  });

  const disable = useMutation({
    networkMode: "always",
    onMutate: () => setEnabled(false),
    mutationFn: () => runCurrentPushOperation(clearCurrentPushTokens),
    onError: () => setEnabled(true),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: deviceKeys.all });
    },
  });

  const test = useMutation({
    networkMode: "always",
    mutationFn: async () => {
      if (!__DEV__) return null;
      return runCurrentPushOperation(async () =>
        readData(
          await apiClient.POST("/me/devices/current/test-push", {
            headers: { "Idempotency-Key": uuidv7() },
          }),
        ),
      );
    },
  });

  const handleDelivery = () => {
    setDenied(false);
    enable.reset();
    disable.reset();
    test.reset();
    if (enabled) disable.mutate();
    else enable.mutate();
  };

  const busy = !online || enable.isPending || disable.isPending || test.isPending;
  const error = enable.error ?? disable.error ?? test.error;
  const label = t("deviceNotifications.delivery");
  const canTest = __DEV__ && enabled;
  const hasDetails = denied || canTest || test.data !== undefined || error !== null;

  return (
    <>
      <SettingsRow
        label={label}
        Icon={BellIcon}
        iconColor={theme.colors.accent.cyan}
        isFirst
        accessory={
          <Toggle
            testID="push-delivery"
            label={label}
            isOn={enabled}
            isDisabled={busy}
            onToggle={handleDelivery}
          />
        }
      />
      {hasDetails ? (
        <View style={styles.controls}>
          {denied && (
            <>
              <Text variant="body.s">{t("deviceNotifications.systemDisabled")}</Text>
              <Button
                label={t("deviceNotifications.openSettings")}
                onPress={() => void Linking.openSettings()}
              />
            </>
          )}
          {canTest && (
            <Button
              label={t("deviceNotifications.testPush")}
              isDisabled={busy}
              isLoading={test.isPending}
              onPress={() => test.mutate()}
            />
          )}
          {test.data && (
            <Text variant="body.s" accessibilityLiveRegion="polite">
              {t(
                test.data.sent > 0
                  ? "deviceNotifications.testSent"
                  : "deviceNotifications.testNotSent",
              )}
            </Text>
          )}
          {error !== null && (
            <Text variant="body.s" accessibilityLiveRegion="polite">
              {t(errorMessageKey(error))}
            </Text>
          )}
        </View>
      ) : null}
    </>
  );
};

export default PushControls;
