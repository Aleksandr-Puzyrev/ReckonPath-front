import type { ReactNode } from "react";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "@shared/ui/text";
import { TimerRing } from "@shared/ui/timer-ring";

import { styles } from "./arena-match-styles";

interface IPlayerBar {
  side: "me" | "opponent";
  nickname: string;
  title: string;
  status: ReactNode;
  aside?: ReactNode;
  timerShare: number;
  isWarning: boolean;
}

const PlayerBar = ({ side, nickname, title, status, aside, timerShare, isWarning }: IPlayerBar) => {
  const { theme } = useUnistyles();
  const color = isWarning ? theme.colors.status.danger : theme.colors.player[side];
  styles.useVariants({ side });

  return (
    <View style={styles.bar} testID={`bar-${side}`}>
      <TimerRing share={timerShare} color={color}>
        <View style={styles.avatar}>
          <Text variant="title.m" style={styles.avatarLetter}>
            {nickname.slice(0, 1).toUpperCase()}
          </Text>
        </View>
      </TimerRing>
      <View style={styles.barTexts}>
        <Text variant="title.s" numberOfLines={1}>
          {title}
        </Text>
        {status}
      </View>
      {aside}
    </View>
  );
};

export default PlayerBar;
