import { useTranslation } from "react-i18next";

import { Text } from "@shared/ui/text";

import type { BoardEntry } from "../model/board-rows";
import type { BoardTab } from "../model/use-leaderboards-screen";

import BoardRow from "./board-row";
import { styles } from "./leaderboards-styles";

interface IPinnedMine {
  mine: BoardEntry | null;
  tab: BoardTab;
}

const HINT_KEYS = {
  week: "leaderboard.noMeWeek",
  season: "leaderboard.noMeSeason",
  daily: "daily.rankAfter",
} as const;

// The server sends my row only after a match or an attempt in the period, otherwise a hint is shown (сервер присылает мою строку только после матча или попытки в периоде, иначе показывается подсказка).
const PinnedMine = ({ mine, tab }: IPinnedMine) => {
  const { t } = useTranslation();

  if (mine !== null) return <BoardRow entry={mine} isPinned />;
  return (
    <Text variant="body.s" style={styles.message} testID="leaders-no-me">
      {t(HINT_KEYS[tab])}
    </Text>
  );
};

export default PinnedMine;
