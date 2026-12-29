import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { levelOfBoard } from "@entities/match";
import type { MatchView } from "@entities/match";
import { formatDateTime } from "@shared/lib";
import { Text } from "@shared/ui/text";
import { BoardMapPreview } from "@widgets/board";
import { trophyTextOf } from "@widgets/match-history";

import { tapsOfLog } from "../model/taps-of-log";

import { styles } from "./match-details-styles";
import MatchReplay from "./match-replay";
import ReplayLog from "./replay-log";

const RESULT_KEYS = {
  win: "result.pvp.win",
  loss: "result.pvp.lose",
  draw: "result.pvp.draw",
} as const;
const CARD_BORDER = 1;

interface IMatchDetailsBody {
  match: MatchView;
  finishedAt: string | null;
}

const MatchDetailsBody = ({ match, finishedAt }: IMatchDetailsBody) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const { width } = useWindowDimensions();
  const { rival, myMap, rivalMap, result, format, log } = match;
  const [position, setPosition] = useState(log.length);
  const [playing, setPlaying] = useState(false);
  const isPlaying = playing && position < log.length;
  const duration = theme.motion.animation.matchReplayStep;
  const moves = [...log].sort((a, b) => a.turn - b.turn);
  const shown = moves.slice(0, position);
  const name = rival.name;
  // Two map cards share the row (две карточки карт делят строку).
  const size =
    (width - theme.space[5] * 2 - theme.space[3]) / 2 - (theme.space[3] + CARD_BORDER) * 2;
  styles.useVariants({ outcome: result?.outcome });

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => setPosition(position + 1), duration);
    return () => clearTimeout(timer);
  }, [duration, isPlaying, position]);

  const seek = (step: number) => {
    setPlaying(false);
    setPosition(step);
  };

  const toggle = () => {
    if (position === log.length) setPosition(0);
    setPlaying(!isPlaying);
  };

  return (
    <>
      <View style={styles.summary}>
        <View style={styles.summaryTexts}>
          {result === undefined ? null : (
            <Text variant="title.l" style={styles.outcome} numberOfLines={1} adjustsFontSizeToFit>
              {`${t(RESULT_KEYS[result.outcome])} · ${trophyTextOf({ friendly: match.friendly, trophies: result.trophies }, t)}`}
            </Text>
          )}
          <Text variant="caption" style={styles.secondary}>
            {[
              // The match view has no end time, only the history row does (у матча нет времени окончания, оно есть только в строке истории).
              finishedAt === null ? null : formatDateTime(finishedAt, i18n.language),
              `${format.rows}×${format.cols}`,
              format.leagueTitle.toUpperCase(),
            ]
              .filter((part) => part !== null)
              .join(" · ")}
          </Text>
        </View>
        <Text variant="number.counter">
          {t("arena.details.score", { me: match.me.moves, opponent: rival.moves })}
        </Text>
      </View>
      <View style={styles.maps}>
        {myMap === undefined ? null : (
          <View style={styles.map}>
            <BoardMapPreview
              testID="details-my-map"
              level={levelOfBoard(myMap)}
              taps={tapsOfLog(shown, "rival", myMap.cols)}
              size={size}
            />
            <Text variant="caption" style={[styles.mapCaption, { width: size }]}>
              {t("arena.details.myMap", { name })}
            </Text>
          </View>
        )}
        {rivalMap === undefined ? null : (
          <View style={styles.map}>
            <BoardMapPreview
              testID="details-their-map"
              level={levelOfBoard(rivalMap)}
              taps={tapsOfLog(shown, "me", rivalMap.cols)}
              size={size}
            />
            <Text variant="caption" style={[styles.mapCaption, { width: size }]}>
              {t("arena.details.theirMap", { name })}
            </Text>
          </View>
        )}
      </View>
      {moves.length > 0 && (
        <>
          <MatchReplay
            position={position}
            count={moves.length}
            isPlaying={isPlaying}
            onSeek={seek}
            onToggle={toggle}
          />
          <ReplayLog
            moves={moves}
            position={position}
            rival={rival.name}
            myMap={myMap}
            rivalMap={rivalMap}
          />
        </>
      )}
    </>
  );
};

export default MatchDetailsBody;
