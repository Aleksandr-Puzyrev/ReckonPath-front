import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";

import { FriendAvatar } from "@entities/friend";
import { formatDuration, formatNumber } from "@shared/lib";
import { RankBadge } from "@shared/ui/rank-badge";
import { Text } from "@shared/ui/text";

import type { BoardEntry } from "../model/board-rows";

import { styles } from "./board-row-styles";

interface IBoardRow {
  entry: BoardEntry;
  isPinned: boolean;
  onOpenProfile?: (playerId: string) => void;
}

const MEDAL_PLACES = 3;

// My own row is not a link: my profile is the Profile tab (моя строка не ссылка: мой профиль — вкладка «Профиль»).
const BoardRow = ({ entry, isPinned, onOpenProfile }: IBoardRow) => {
  const { t, i18n } = useTranslation();
  const { rank, value, isMine, id } = entry;
  const isCard = isPinned || (rank !== null && rank <= MEDAL_PLACES);
  styles.useVariants({ isCard, isMine });
  const name = isMine ? t("daily.you") : entry.name;
  const valueText =
    value.kind === "trophies"
      ? formatNumber(value.count, i18n.language)
      : t("daily.movesShort", { count: value.count });
  const label =
    value.kind === "trophies"
      ? t("leaderboard.rowLabel", {
          rank: rank ?? "",
          name,
          trophies: t("friends.trophies", { count: value.count, value: valueText }),
        })
      : t("daily.rowLabel", {
          rank: rank ?? "",
          name,
          moves: t("daily.moves", { count: value.count }),
        });
  const canOpen = !isMine && id !== undefined && onOpenProfile !== undefined;

  return (
    <Pressable
      testID={`leader-${entry.key}`}
      accessible
      accessibilityRole={canOpen ? "button" : undefined}
      accessibilityLabel={label}
      accessibilityHint={canOpen ? t("player.open", { name }) : undefined}
      disabled={!canOpen}
      onPress={canOpen ? () => onOpenProfile(id) : undefined}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      {isPinned ? (
        <Text variant="title.s" style={styles.pinnedRank}>
          {rank === null ? "—" : `#${rank}`}
        </Text>
      ) : (
        <RankBadge rank={rank} />
      )}
      <FriendAvatar name={entry.name} size="list" />
      <Text variant="body.m" style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      {value.kind === "moves" && value.timeMs !== null ? (
        <Text variant="body.s" style={styles.time}>
          {formatDuration(value.timeMs)}
        </Text>
      ) : null}
      <Text variant="title.s" style={styles.value}>
        {valueText}
      </Text>
    </Pressable>
  );
};

export default BoardRow;
