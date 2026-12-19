import { useTranslation } from "react-i18next";
import { Linking, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Button } from "@shared/ui/button";
import { Gradient } from "@shared/ui/gradient";
import { Sheet } from "@shared/ui/sheet";
import { Text } from "@shared/ui/text";

import UpdateIcon from "@assets/icons/system/update.svg";

import { styles } from "./soft-update-sheet-styles";

interface ISoftUpdateSheet {
  isOpen: boolean;
  version: string;
  storeUrl: string | null;
  downloadBytes?: number | undefined;
  changelog?: readonly string[] | undefined;
  onDismiss: () => void;
}

const BYTES_PER_MEGABYTE = 1_000_000;

const SoftUpdateSheet = ({
  isOpen,
  version,
  storeUrl,
  downloadBytes,
  changelog,
  onDismiss,
}: ISoftUpdateSheet) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const badge = theme.sizes.softUpdateBadge;
  const recommended = t("system.update.recommended");
  const size =
    downloadBytes === undefined
      ? null
      : new Intl.NumberFormat(i18n.language, {
          style: "unit",
          unit: "megabyte",
          maximumFractionDigits: 1,
        }).format(downloadBytes / BYTES_PER_MEGABYTE);

  const handleUpdate = (url: string) => {
    onDismiss();
    Linking.openURL(url);
  };

  return (
    <Sheet isOpen={isOpen} onDismiss={onDismiss} isScrollable>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Gradient name="primary" radius={badge.radius} />
          <UpdateIcon width={badge.icon} height={badge.icon} color={theme.colors.text.onAccent} />
        </View>
        <View style={styles.heading}>
          <Text variant="title.l" accessibilityRole="header">
            {t("system.update.softTitle", { version })}
          </Text>
          <Text variant="caption" style={styles.recommended}>
            {size === null ? recommended : `${size} · ${recommended}`}
          </Text>
        </View>
      </View>
      {changelog?.length ? (
        <View style={styles.changes}>
          {changelog.map((change, index) => (
            <Text key={`${change}-${index}`} variant="body.s">
              {`• ${change}`}
            </Text>
          ))}
        </View>
      ) : null}
      <View style={styles.actions}>
        <View style={styles.later}>
          <Button label={t("system.update.later")} onPress={onDismiss} size="l" />
        </View>
        {storeUrl === null ? null : (
          <View style={styles.update}>
            <Button
              label={t("system.update.cta")}
              onPress={() => handleUpdate(storeUrl)}
              variant="primary"
              size="l"
            />
          </View>
        )}
      </View>
    </Sheet>
  );
};

export default SoftUpdateSheet;
