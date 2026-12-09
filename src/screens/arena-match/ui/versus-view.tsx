import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import { useUnistyles } from "react-native-unistyles";

import type { MatchView } from "@entities/match";
import { Text } from "@shared/ui/text";

import VersusHalf from "./versus-half";
import { styles } from "./versus-styles";

interface IVersusView {
  view: MatchView;
}

// The diagonal between the halves in a 100×100 box, from design 15.4 (диагональ между половинами в квадрате 100×100, из дизайна 15.4).
const OPPONENT_SHAPE = "0,0 100,0 100,46 0,54";
const ME_SHAPE = "0,54 100,46 100,100 0,100";

const VersusView = ({ view }: IVersusView) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { first, rival, me } = view;
  const coinText = () => {
    if (first === undefined) return t("vs.coin");
    return first === "me" ? t("vs.firstMe") : t("vs.first", { name: rival.name });
  };

  return (
    <View style={styles.versus} testID="versus">
      <Svg
        style={StyleSheet.absoluteFill}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        pointerEvents="none"
      >
        <Polygon points={OPPONENT_SHAPE} fill={theme.colors.versus.opponent} />
        <Polygon points={ME_SHAPE} fill={theme.colors.versus.me} />
      </Svg>
      <VersusHalf side="opponent" player={rival} />
      <View style={styles.vs}>
        <Text variant="display.m">{t("vs.title")}</Text>
      </View>
      <VersusHalf side="me" player={me} />
      <View style={styles.coin}>
        <Text variant="title.s" accessibilityLiveRegion="polite" testID="versus-coin">
          {coinText()}
        </Text>
      </View>
    </View>
  );
};

export default VersusView;
