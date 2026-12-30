import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { ProbeMode } from "@reckon-path/engine";

import { Text } from "@shared/ui/text";

import InfoIcon from "@assets/icons/play/info.svg";

import { styles } from "./hint-tile-styles";

// Android does not break a line after a hyphen by itself (Android сам не переносит строку после дефиса).
const BREAKABLE_HYPHEN = "-\u200B";

interface IHintTile {
  mode: ProbeMode;
  fog: number | null;
  onInfo: () => void;
}

const HintTile = ({ mode, fog, onInfo }: IHintTile) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const label =
    fog === null ? t(`play.mode.${mode}`) : t("play.mode.fog", { mode: t(`play.mode.${mode}`) });
  // A single word stays on one line, otherwise a second line would split it in the middle (одно слово остаётся в одной строке, иначе вторая строка разорвала бы его посередине).
  const lineCount = /[\s-]/.test(label) ? 2 : 1;
  const iconSize = theme.sizes.icon.s;

  return (
    <Pressable
      testID="mode-info"
      accessibilityRole="button"
      accessibilityLabel={`${t("play.hud.hint")}: ${label}, ${t("rules.info")}`}
      onPress={onInfo}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <Text variant="eyebrow" style={styles.label} numberOfLines={1} adjustsFontSizeToFit>
        {t("play.hud.hint")}
      </Text>
      <View style={styles.value}>
        <Text
          variant="title.s"
          numberOfLines={lineCount}
          adjustsFontSizeToFit
          style={styles.valueText}
        >
          {label.replace("-", BREAKABLE_HYPHEN)}
        </Text>
        <InfoIcon width={iconSize} height={iconSize} color={theme.colors.accent.cyan} />
      </View>
    </Pressable>
  );
};

export default HintTile;
