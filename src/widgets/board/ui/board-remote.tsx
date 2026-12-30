import { useEffect } from "react";
import { View } from "react-native";
import { useSharedValue } from "react-native-reanimated";

import { createBoard } from "@reckon-path/engine";
import type { Idx, LevelInput } from "@reckon-path/engine";

import type { BoardSkinSource } from "@entities/item";

import { computeBoardGeometry } from "../model/board-geometry";
import type { CellVisual } from "../model/cell-visuals";
import { remoteGameOf } from "../model/remote-game";
import { remoteVisualsOf } from "../model/remote-visuals";
import type { RemoteTap } from "../model/remote-visuals";
import type { BoardFx } from "../model/use-board-fx";
import { useCoordinatesSize } from "../model/use-coordinates-size";
import { useScreenReader } from "../model/use-screen-reader";

import BoardA11yOverlay from "./board-a11y-overlay";
import BoardCanvas from "./board-canvas";
import BoardCoordinates from "./board-coordinates";
import EquippedBoardEffects from "./equipped-board-effects";
import { styles } from "./board-styles";

interface IBoardRemote {
  layout: LevelInput;
  size: number;
  fx: BoardFx;
  taps: readonly RemoteTap[];
  flags: readonly Idx[];
  pendingCell: Idx | null;
  isDimmed: boolean;
  ownerSkins: readonly BoardSkinSource[];
  hasEquippedEffects: boolean;
  onCellPress: (idx: Idx) => void;
  onCellLongPress: (idx: Idx) => void;
}

const BoardRemote = ({
  layout,
  size,
  fx,
  taps,
  flags,
  pendingCell,
  isDimmed,
  ownerSkins,
  hasEquippedEffects,
  onCellPress,
  onCellLongPress,
}: IBoardRemote) => {
  const { isCoordinatesOn, boardSize } = useCoordinatesSize(size);
  const isScreenReader = useScreenReader();
  const { board, rules } = createBoard(layout);
  const geometry = computeBoardGeometry(board.rows, board.cols, boardSize);
  const cells = remoteVisualsOf(board, rules, taps, { flags, pendingCell, isDimmed });
  const visuals = useSharedValue<CellVisual[]>(cells);

  useEffect(() => {
    visuals.set(cells);
  }, [visuals, cells]);

  const content = (
    <View
      testID="board-remote"
      style={[
        styles.board,
        { width: geometry.width, height: geometry.height, borderRadius: geometry.frameRadius },
      ]}
    >
      <BoardCanvas
        board={board}
        geometry={geometry}
        visuals={visuals}
        cells={cells}
        fx={fx}
        ownerSkins={ownerSkins}
        onCellPress={onCellPress}
        onCellLongPress={onCellLongPress}
      />
      {hasEquippedEffects ? <EquippedBoardEffects geometry={geometry} fx={fx} /> : null}
      {isScreenReader ? (
        <BoardA11yOverlay
          game={remoteGameOf(board, rules, taps)}
          flags={flags}
          geometry={geometry}
          onCellPress={onCellPress}
          onCellLongPress={onCellLongPress}
        />
      ) : null}
    </View>
  );

  return isCoordinatesOn ? (
    <BoardCoordinates geometry={geometry}>{content}</BoardCoordinates>
  ) : (
    content
  );
};

export default BoardRemote;
