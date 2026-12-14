import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Button } from "@shared/ui/button";

import MenuIcon from "@assets/icons/arena/menu.svg";
import FlagIcon from "@assets/icons/play/flag.svg";

import { styles } from "./arena-match-styles";

interface IMatchControls {
  isFlagMode: boolean;
  onFlag: () => void;
  onMenu: () => void;
  onEmotes?: () => void;
  isPickerOpen?: boolean;
}

const MatchControls = ({ isFlagMode, onFlag, onMenu, onEmotes, isPickerOpen }: IMatchControls) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const size = theme.sizes.icon.s;
  const hasEmotes = onEmotes !== undefined;
  const buttonSize = hasEmotes ? "m" : "s";

  return (
    <View style={styles.controls}>
      {onEmotes !== undefined && (
        <View style={styles.control}>
          <Button
            testID="match-emotes"
            label={t("match.emotes.title")}
            variant={isPickerOpen ? "primary" : "secondary"}
            onPress={onEmotes}
          />
        </View>
      )}
      <View style={styles.control}>
        <Button
          testID="match-flag"
          label={t("match.flag")}
          variant={isFlagMode ? "primary" : "secondary"}
          size={buttonSize}
          icon={
            hasEmotes ? undefined : (
              <FlagIcon
                width={size}
                height={size}
                color={isFlagMode ? theme.colors.text.onAccent : theme.colors.text.primary}
              />
            )
          }
          onPress={onFlag}
        />
      </View>
      <View style={styles.control}>
        <Button
          testID="match-menu"
          label={t("match.menu")}
          variant="secondary"
          size={buttonSize}
          icon={
            hasEmotes ? undefined : (
              <MenuIcon width={size} height={size} color={theme.colors.text.primary} />
            )
          }
          onPress={onMenu}
        />
      </View>
    </View>
  );
};

export default MatchControls;
