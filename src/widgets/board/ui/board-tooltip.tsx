import { useState } from "react";
import { View } from "react-native";

import type { Idx } from "@reckon-path/engine";

import { Text } from "@shared/ui/text";

import type { BoardGeometry } from "../model/board-geometry";
import { cellOrigin } from "../model/board-geometry";

import { styles } from "./board-tooltip-styles";

interface IBoardTooltip {
  geometry: BoardGeometry;
  idx: Idx;
  text: string;
}

const BoardTooltip = ({ geometry, idx, text }: IBoardTooltip) => {
  const [width, setWidth] = useState<number | null>(null);
  const { x, y } = cellOrigin(geometry, idx);
  const centred = x + geometry.cell / 2 - (width ?? 0) / 2;
  const offset = Math.max(0, Math.min(centred, geometry.width - (width ?? 0)));

  return (
    <View
      pointerEvents="none"
      style={[styles.anchor, { width: geometry.width, bottom: geometry.height - y }]}
    >
      <View
        testID="board-tooltip"
        accessibilityLiveRegion="polite"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={[
          styles.bubble,
          // A left offset would narrow the bubble and wrap its text (отступ слева сузил бы подсказку и перенёс текст).
          { transform: [{ translateX: offset }], opacity: width === null ? 0 : 1 },
        ]}
      >
        <Text variant="caption" style={styles.text}>
          {text}
        </Text>
      </View>
    </View>
  );
};

export default BoardTooltip;
