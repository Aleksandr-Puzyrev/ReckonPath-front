import { Canvas, Path } from "@shopify/react-native-skia";
import { useState } from "react";
import { View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { gridPath } from "./grid-path";
import { styles } from "./grid-pattern-styles";

interface IGridPattern {
  step: number;
  color: string;
}

const GridPattern = ({ step, color }: IGridPattern) => {
  const { theme } = useUnistyles();
  const [size, setSize] = useState({ width: 0, height: 0 });

  const handleLayout = ({ nativeEvent }: LayoutChangeEvent) =>
    setSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height });

  return (
    <View style={styles.fill} pointerEvents="none" onLayout={handleLayout}>
      {size.width === 0 ? null : (
        <Canvas style={styles.fill}>
          <Path
            path={gridPath(size.width, size.height, step)}
            style="stroke"
            strokeWidth={theme.sizes.backdrop.gridLine}
            color={color}
          />
        </Canvas>
      )}
    </View>
  );
};

export default GridPattern;
