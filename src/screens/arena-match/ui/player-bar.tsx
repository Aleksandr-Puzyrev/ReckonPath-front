import type { ReactNode } from "react";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { ProfilePortrait, profileTexturesOf } from "@entities/item";
import type { PlayerView } from "@entities/match";
import { Text } from "@shared/ui/text";
import { TimerRing } from "@shared/ui/timer-ring";

import { styles } from "./arena-match-styles";

interface IPlayerBar {
  side: "me" | "opponent";
  nickname: string;
  look: PlayerView["look"];
  title: string;
  status: ReactNode;
  aside?: ReactNode;
  emote?: string;
  timerShare: number;
  isWarning: boolean;
}

const PlayerBar = ({
  side,
  nickname,
  look,
  title,
  status,
  aside,
  emote,
  timerShare,
  isWarning,
}: IPlayerBar) => {
  const { theme } = useUnistyles();
  const avatarSize = theme.sizes.avatar.match - theme.sizes.timerRing.stroke * 2;
  const color = isWarning ? theme.colors.status.danger : theme.colors.player[side];

  return (
    <View style={styles.bar} testID={`bar-${side}`}>
      <TimerRing share={timerShare} color={color}>
        <View style={styles.avatar}>
          <ProfilePortrait
            animate
            name={nickname}
            avatar={profileTexturesOf(look.avatar)}
            frame={profileTexturesOf(look.frame)}
            radius={avatarSize / 2}
            size={avatarSize}
          />
        </View>
      </TimerRing>
      <View style={styles.barTexts}>
        <Text variant="title.s" numberOfLines={1}>
          {title}
        </Text>
        {status}
      </View>
      {aside}
      {emote !== undefined && (
        <View
          pointerEvents="none"
          style={[styles.emoteBubble, side === "opponent" && styles.rivalEmoteBubble]}
        >
          <Text variant="button.s" accessibilityLiveRegion="polite">
            {emote}
          </Text>
        </View>
      )}
    </View>
  );
};

export default PlayerBar;
