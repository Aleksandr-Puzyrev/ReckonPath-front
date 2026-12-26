import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { ErrorMessageKey } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { useDeleteAccount } from "../model/use-delete-account";

import { styles } from "./delete-account-styles";

interface IPasswordlessConfirmForm {
  onDeleted: () => void;
}

const PasswordlessConfirmForm = ({ onDeleted }: IPasswordlessConfirmForm) => {
  const { t } = useTranslation();
  const [errorKey, setErrorKey] = useState<ErrorMessageKey | null>(null);
  const account = useDeleteAccount({
    onDeleted,
    onWrongPassword: () => setErrorKey("errors.wrong_password"),
    onError: setErrorKey,
  });

  const handleConfirm = () => {
    setErrorKey(null);
    account.remove(undefined);
  };

  return (
    <View style={styles.sheet}>
      <Text variant="title.m" accessibilityRole="header">
        {t("settings.delete.title")}
      </Text>
      <Text variant="body.m" style={styles.secondary}>
        {t("settings.delete.noRestore")}
      </Text>
      {errorKey !== null && (
        <Text variant="body.s" style={styles.error} accessibilityLiveRegion="polite">
          {t(errorKey)}
        </Text>
      )}
      <Button
        testID="delete-forever"
        label={t("settings.delete.forever").toLocaleUpperCase()}
        variant="danger"
        size="l"
        isDisabled={account.isPending}
        isLoading={account.isPending}
        onPress={handleConfirm}
      />
    </View>
  );
};

export default PasswordlessConfirmForm;
