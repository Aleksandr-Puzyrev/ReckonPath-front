import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@shared/ui/text";
import { Toggle } from "@shared/ui/toggle";

import { styles } from "./arena-match-styles";

interface IMatchMuteRow {
  isMuted: boolean;
  onToggle: () => void;
}

const MatchMuteRow = ({ isMuted, onToggle }: IMatchMuteRow) => {
  const { t } = useTranslation();
  const label = t("match.emotes.mute");

  return (
    <View style={styles.muteRow}>
      <Text variant="body.s" style={styles.flex}>
        {label}
      </Text>
      <Toggle label={label} isOn={isMuted} onToggle={onToggle} />
    </View>
  );
};

export default MatchMuteRow;
