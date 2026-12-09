import { useUnistyles } from "react-native-unistyles";

import type { DailyDay } from "@entities/daily";
import { blankPublicBoard, levelOfPublicBoard } from "@entities/level";
import { BoardPreview } from "@widgets/board";

interface IDailyPreview {
  day: DailyDay;
}

const PLACEHOLDER_ID = "daily-placeholder";

// The day's board before the start; without it (an older server) closed cells of the day's size, decisions 0083 #1, 0087 (поле дня до старта; без него — у старого сервера — закрытые клетки размера дня, решения 0083 #1, 0087).
const DailyPreview = ({ day }: IDailyPreview) => {
  const { theme } = useUnistyles();
  const [rows, cols] = day.size ?? [];
  const board =
    day.board ?? (rows === undefined || cols === undefined ? null : blankPublicBoard(rows, cols));

  if (board === null) return null;
  return (
    <BoardPreview
      level={levelOfPublicBoard(board, PLACEHOLDER_ID)}
      size={theme.sizes.daily.preview}
    />
  );
};

export default DailyPreview;
