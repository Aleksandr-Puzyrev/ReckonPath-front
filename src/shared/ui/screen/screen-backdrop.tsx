import { Canvas, RadialGradient, Rect, vec } from "@shopify/react-native-skia";
import { useState } from "react";
import { View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { GridPattern } from "../grid-pattern";

import { styles } from "./screen-styles";

const ScreenBackdrop = () => {
  const { theme } = useUnistyles();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { gridStep, glowWidth, glowHeight, glowEnd } = theme.sizes.backdrop;
  const { width, height } = size;
  const center = vec(width / 2, 0);

  const handleLayout = ({ nativeEvent }: LayoutChangeEvent) =>
    setSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height });

  return (
    <View style={styles.backdrop} pointerEvents="none" onLayout={handleLayout}>
      <GridPattern step={gridStep} color={theme.colors.backdrop.grid} />
      {width === 0 ? null : (
        <Canvas style={styles.backdrop}>
          <Rect x={0} y={0} width={width} height={height}>
            <RadialGradient
              c={center}
              r={glowWidth * width}
              colors={[theme.colors.backdrop.glow, theme.colors.backdrop.fade]}
              positions={[0, glowEnd]}
              transform={[{ scaleY: (glowHeight * height) / (glowWidth * width) }]}
              origin={center}
            />
          </Rect>
        </Canvas>
      )}
    </View>
  );
};

export default ScreenBackdrop;
