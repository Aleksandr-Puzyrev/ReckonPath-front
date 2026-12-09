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

const RESULT_KEYS = {
  win: "result.pvp.win",
  loss: "result.pvp.lose",
  draw: "result.pvp.draw",
} as const;
const CARD_BORDER = 1;

interface IMatchDetailsBody {
  match: MatchView;
}

const MatchDetailsBody = ({ match }: IMatchDetailsBody) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const { width } = useWindowDimensions();
  const { rival, myMap, rivalMap, result, format, log } = match;
  const name = rival.name;
  // Two map cards share the row (две карточки карт делят строку).
  const size =
    (width - theme.space[5] * 2 - theme.space[3]) / 2 - (theme.space[3] + CARD_BORDER) * 2;
  styles.useVariants({ outcome: result?.outcome });

  return (
    <>
      <View style={styles.summary}>
        <View style={styles.summaryTexts}>
          {result === undefined ? null : (
            <Text variant="title.l" style={styles.outcome} numberOfLines={1}>
              {`${t(RESULT_KEYS[result.outcome])} · ${trophyTextOf({ friendly: match.friendly, trophies: result.trophies }, t)}`}
            </Text>
          )}
          <Text variant="caption" style={styles.secondary}>
            {[
              t("arena.details.meta", {
                date: formatDateTime(match.serverTime, i18n.language),
                size: `${format.rows}×${format.cols}`,
              }),
              format.leagueTitle.toUpperCase(),
            ].join(" · ")}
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
              taps={tapsOfLog(log, "rival", myMap.cols)}
              size={size}
            />
            <Text variant="caption" style={styles.secondary} numberOfLines={1}>
              {t("arena.details.myMap", { name })}
            </Text>
          </View>
        )}
        {rivalMap === undefined ? null : (
          <View style={styles.map}>
            <BoardMapPreview
              testID="details-their-map"
              level={levelOfBoard(rivalMap)}
              taps={tapsOfLog(log, "me", rivalMap.cols)}
              size={size}
            />
            <Text variant="caption" style={styles.secondary} numberOfLines={1}>
              {t("arena.details.theirMap", { name })}
            </Text>
          </View>
        )}
      </View>
    </>
  );
};

export default MatchDetailsBody;
