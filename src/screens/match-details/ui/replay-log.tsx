import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { BoardView, MoveView } from "@entities/match";
import { cellsRange, formatNumber } from "@shared/lib";
import { Text } from "@shared/ui/text";

import { styles } from "./match-details-styles";

interface IReplayLog {
  moves: readonly MoveView[];
  position: number;
  rival: string;
  myMap: BoardView | undefined;
  rivalMap: BoardView | undefined;
}

const ReplayLog = ({ moves, position, rival, myMap, rivalMap }: IReplayLog) => {
  const { t, i18n } = useTranslation();
  return (
    <View style={styles.log}>
      {moves.map((move, index) => {
        const { by, cell, kind, turn, at } = move;
        const [row, col] = cell ?? [];
        const coordinate = row === undefined || col === undefined ? null : cellsRange([[row, col]]);
        const name = by === "me" ? t("match.you") : rival;
        const board = by === "me" ? rivalMap : myMap;
        const value = board?.revealed.find(
          (reveal) => reveal.row === row && reveal.col === col,
        )?.value;
        const result =
          kind === "number" && value !== undefined
            ? formatNumber(value, i18n.language)
            : t(`arena.details.replay.move.${kind}`);

        return (
          <View
            key={`${turn}-${by}-${kind}-${at}`}
            style={[styles.logRow, position === index + 1 && styles.currentMove]}
            accessibilityState={{ selected: position === index + 1 }}
            accessible
          >
            <Text variant="caption" style={styles.step}>
              {formatNumber(turn, i18n.language)}
            </Text>
            <View style={[styles.moveDot, by === "rival" && styles.rivalDot]} aria-hidden />
            <Text variant="body.s" style={styles.flex}>
              {coordinate === null ? name : `${name} · ${coordinate}`}
            </Text>
            <Text variant="button.s">{result}</Text>
          </View>
        );
      })}
    </View>
  );
};

export default ReplayLog;
