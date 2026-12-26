import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useMeQuery } from "@entities/wallet";
import type { ErrorMessageKey } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Sheet } from "@shared/ui/sheet";
import { Text } from "@shared/ui/text";

import DeleteIcon from "@assets/icons/settings/delete.svg";

import { styles } from "./delete-account-styles";
import PasswordConfirmForm from "./password-confirm-form";
import PasswordlessConfirmForm from "./passwordless-confirm-form";

interface IDeleteAccountSheet {
  isOpen: boolean;
  summary: ReactNode;
  onDeleted: () => void;
  onError: (messageKey: ErrorMessageKey) => void;
  onClose: () => void;
}

const DeleteAccountSheet = ({
  isOpen,
  summary,
  onDeleted,
  onError,
  onClose,
}: IDeleteAccountSheet) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const icon = theme.sizes.icon.xl;
  const { data: me } = useMeQuery();
  const [isConfirming, setIsConfirming] = useState(false);
  const handleClose = () => {
    setIsConfirming(false);
    onClose();
  };
  const handleDeleted = () => {
    setIsConfirming(false);
    onDeleted();
  };
  const confirmForm =
    me?.hasPassword === false ? (
      <PasswordlessConfirmForm onDeleted={handleDeleted} />
    ) : (
      <PasswordConfirmForm onDeleted={handleDeleted} onError={onError} />
    );

  return (
    <Sheet isOpen={isOpen} onDismiss={handleClose} isScrollable>
      {isConfirming ? (
        confirmForm
      ) : (
        <View style={styles.sheet}>
          <View style={styles.badge} aria-hidden>
            <DeleteIcon width={icon} height={icon} color={theme.colors.status.danger} />
          </View>
          <View style={styles.heading}>
            <Text variant="display.m" accessibilityRole="header" style={styles.center}>
              {t("settings.delete.what")}
            </Text>
            <Text variant="body.s" style={[styles.secondary, styles.center]}>
              {t("settings.delete.noRestore")}
            </Text>
          </View>
          {summary}
          <Button
            testID="delete-continue"
            label={t("settings.delete.continue").toLocaleUpperCase()}
            variant="danger"
            size="l"
            onPress={() => setIsConfirming(true)}
          />
          <Button label={t("settings.delete.cancel")} variant="ghost" onPress={handleClose} />
        </View>
      )}
    </Sheet>
  );
};

export default DeleteAccountSheet;
