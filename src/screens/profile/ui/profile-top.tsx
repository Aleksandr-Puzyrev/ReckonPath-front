import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { IconButton } from "@shared/ui/icon-button";
import { Text } from "@shared/ui/text";

import SettingsIcon from "@assets/icons/profile/settings.svg";

import { styles } from "./profile-top-styles";

interface IProfileTop {
  onSettings: () => void;
}

const ProfileTop = ({ onSettings }: IProfileTop) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <View style={styles.bar}>
      <Text variant="title.s" style={styles.brand} numberOfLines={1}>
        {t("brand.first")}
        <Text variant="title.s" style={[styles.brand, styles.accent]}>
          {t("brand.second")}
        </Text>
      </Text>
      <IconButton
        testID="profile-settings-top"
        accessibilityLabel={t("settings.title")}
        icon={
          <SettingsIcon
            width={theme.sizes.icon.m}
            height={theme.sizes.icon.m}
            color={theme.colors.text.primary}
          />
        }
        onPress={onSettings}
      />
    </View>
  );
};

export default ProfileTop;
