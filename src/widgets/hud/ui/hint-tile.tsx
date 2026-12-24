import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { ProbeMode } from "@reckon-path/engine";

import { Text } from "@shared/ui/text";

import InfoIcon from "@assets/icons/play/info.svg";

import { styles } from "./hint-tile-styles";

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
        <Text variant="title.s" numberOfLines={1} adjustsFontSizeToFit style={styles.valueText}>
          {label}
        </Text>
        <InfoIcon width={iconSize} height={iconSize} color={theme.colors.accent.cyan} />
      </View>
    </Pressable>
  );
};

export default HintTile;
