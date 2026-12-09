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
}

const MatchControls = ({ isFlagMode, onFlag, onMenu }: IMatchControls) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const size = theme.sizes.icon.s;

  return (
    <View style={styles.controls}>
      <View style={styles.control}>
        <Button
          testID="match-flag"
          label={t("match.flag")}
          variant={isFlagMode ? "primary" : "secondary"}
          size="s"
          icon={
            <FlagIcon
              width={size}
              height={size}
              color={isFlagMode ? theme.colors.text.onAccent : theme.colors.text.primary}
            />
          }
          onPress={onFlag}
        />
      </View>
      <View style={styles.control}>
        <Button
          testID="match-menu"
          label={t("match.menu")}
          variant="secondary"
          size="s"
          icon={<MenuIcon width={size} height={size} color={theme.colors.text.primary} />}
          onPress={onMenu}
        />
      </View>
    </View>
  );
};

export default MatchControls;
