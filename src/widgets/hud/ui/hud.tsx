import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { PlayView } from "@entities/level";
import { playSound } from "@shared/audio";
import { HudCounter } from "@shared/ui/hud-counter";

import MineIcon from "@assets/icons/play/mine.svg";

import { hudValuesOf, movesToneOf } from "../model/hud-values";

import { styles } from "./hud-styles";
import HintTile from "./hint-tile";
import ModeChip from "./mode-chip";
import StarBar from "./star-bar";

interface IHud {
  view: PlayView;
  onModeInfo: () => void;
}

const Hud = ({ view, onModeInfo }: IHud) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const values = hudValuesOf(view);
  const movesTone = movesToneOf(values.movesLeft);
  const previousTone = useRef(movesTone);

  useEffect(() => {
    if (view.status === "playing" && previousTone.current === "normal" && movesTone !== "normal") {
      playSound("moves_low");
    }
    previousTone.current = movesTone;
  }, [movesTone, view.status]);
  const moves =
    values.limit === null ? String(values.movesUsed) : `${values.movesLeft} / ${values.limit}`;
  const iconSize = theme.sizes.icon.s;
  // With only moves and targets the hint fills the third tile, as in design 5.1 (когда плиток только две, подсказка занимает третью, как в дизайне 5.1).
  const isHintTile = !values.hasBombs && !values.hasBuoys;

  return (
    <View style={styles.hud}>
      <View style={styles.counters}>
        <HudCounter label={t("play.hud.moves")} value={moves} tone={movesTone} />
        <HudCounter label={t("play.hud.targets")} value={`${values.found} / ${values.targets}`} />
        {values.hasBombs ? (
          <HudCounter
            label={t("play.hud.bombs")}
            value={t("play.hud.count", { count: values.bombsLeft })}
            icon={
              <MineIcon width={iconSize} height={iconSize} color={theme.colors.status.danger} />
            }
          />
        ) : null}
        {values.hasBuoys ? (
          <HudCounter
            label={t("play.hud.buoys")}
            value={t("play.hud.count", { count: values.buoysLeft })}
          />
        ) : null}
        {isHintTile ? (
          <HintTile mode={view.rules.probeMode} fog={view.rules.fog} onInfo={onModeInfo} />
        ) : null}
      </View>
      <View style={styles.progressRow}>
        {values.starMarks === null || values.movesShare === null ? (
          <View style={styles.spacer} />
        ) : (
          <StarBar share={values.movesShare} marks={values.starMarks} />
        )}
        {isHintTile ? null : (
          <ModeChip mode={view.rules.probeMode} fog={view.rules.fog} onInfo={onModeInfo} />
        )}
      </View>
    </View>
  );
};

export default Hud;
