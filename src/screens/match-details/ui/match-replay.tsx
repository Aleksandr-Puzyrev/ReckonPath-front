import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Button } from "@shared/ui/button";
import { IconButton } from "@shared/ui/icon-button";
import { Slider } from "@shared/ui/slider";
import { Text } from "@shared/ui/text";

import PreviousIcon from "@assets/icons/levels/chevron-left.svg";
import NextIcon from "@assets/icons/levels/chevron-right.svg";

import { styles } from "./match-details-styles";

interface IMatchReplay {
  position: number;
  count: number;
  isPlaying: boolean;
  onSeek: (step: number) => void;
  onToggle: () => void;
}

const MatchReplay = ({ position, count, isPlaying, onSeek, onToggle }: IMatchReplay) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const icon = theme.sizes.iconButton.icon;
  const color = theme.colors.text.primary;
  const title = t("arena.details.replay.title");

  return (
    <View style={styles.replay}>
      <View style={styles.replayHeading}>
        <Text variant="eyebrow" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="caption" style={styles.step}>
          {position} / {count}
        </Text>
      </View>
      <Slider label={title} value={position} max={count} step={1} onChange={onSeek} />
      <View style={styles.replayControls}>
        <IconButton
          accessibilityLabel={t("arena.details.replay.previous")}
          icon={<PreviousIcon width={icon} height={icon} color={color} />}
          isDisabled={position === 0}
          onPress={() => onSeek(position - 1)}
        />
        <View style={styles.flex}>
          <Button
            label={t(isPlaying ? "arena.details.replay.pause" : "arena.details.replay.play")}
            variant="primary"
            onPress={onToggle}
          />
        </View>
        <IconButton
          accessibilityLabel={t("arena.details.replay.next")}
          icon={<NextIcon width={icon} height={icon} color={color} />}
          isDisabled={position === count}
          onPress={() => onSeek(position + 1)}
        />
      </View>
    </View>
  );
};

export default MatchReplay;
