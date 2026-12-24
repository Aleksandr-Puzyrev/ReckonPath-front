import { Canvas, Group, Picture, createPicture, useFont } from "@shopify/react-native-skia";
import { Image } from "expo-image";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useDerivedValue,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";

import type { Board, Idx } from "@reckon-path/engine";

import { AnimationPreview } from "@entities/item";
import type { BoardSkinSource } from "@entities/item";

import type { BoardGeometry } from "../model/board-geometry";
import { hitTest } from "../model/board-geometry";
import { createBoardPaths } from "../model/board-paths";
import { createBoardScene } from "../model/board-scene";
import { useBoardTextures } from "../model/use-board-textures";
import { useBoardSkin } from "../model/use-board-skin";
import type { BoardLook } from "../model/use-board-skin";
import type { CellVisual } from "../model/cell-visuals";
import type { BoardFx } from "../model/use-board-fx";

import DropLayer from "./drop-layer";
import { styles } from "./board-styles";
import { drawCellLayer } from "./draw-cell-layer";
import { drawStaticLayer } from "./draw-static-layer";

const LONG_PRESS_MS = 400;
const NO_CELL = -1;
const LABEL_FONT_SHARE = 0.5;
const paths = createBoardPaths();
const numberFontSource = require("@expo-google-fonts/unbounded/800ExtraBold/Unbounded_800ExtraBold.ttf");
const labelFontSource = require("@expo-google-fonts/inter/800ExtraBold/Inter_800ExtraBold.ttf");

interface IBoardCanvas {
  board: Board;
  geometry: BoardGeometry;
  cells?: readonly CellVisual[];
  visuals: SharedValue<CellVisual[]>;
  fx: BoardFx;
  onCellPress?: (idx: Idx) => void;
  onCellLongPress?: (idx: Idx) => void;
  isInteractive?: boolean;
  look?: BoardLook;
  ownerSkins?: readonly BoardSkinSource[];
}

const ignoreCell = () => undefined;

const BoardCanvas = ({
  board,
  geometry,
  visuals,
  cells,
  fx,
  onCellPress = ignoreCell,
  onCellLongPress = ignoreCell,
  isInteractive = true,
  look,
  ownerSkins,
}: IBoardCanvas) => {
  const skin = useBoardSkin(look, ownerSkins);
  const textures = useBoardTextures(skin.textures);
  const numberFont = useFont(numberFontSource, geometry.fontSize);
  const labelFont = useFont(labelFontSource, geometry.fontSize * LABEL_FONT_SHARE);
  const reduced = useReducedMotion();
  const motion = isInteractive && !reduced ? skin.fenceMotion : undefined;
  const drops = isInteractive && cells ? skin.dropMotion : undefined;
  const scene = createBoardScene(board, geometry, {
    skin: { ...skin, dropMotion: drops, fenceMotion: motion },
    textures,
    paths,
    font: numberFont,
    labelFont,
  });
  const staticPicture = createPicture((canvas) => drawStaticLayer(canvas, scene));

  const cellPicture = useDerivedValue(() =>
    createPicture((canvas) =>
      drawCellLayer(canvas, scene, visuals.value, {
        popCell: fx.popCell.value,
        pop: fx.pop.value,
        shakeCell: fx.shakeCell.value,
        cellShake: fx.cellShake.value,
        pressedCell: fx.pressedCell.value,
      }),
    ),
  );
  const shakeTransform = useDerivedValue(() => [{ translateX: fx.boardShake.value }]);

  const cellAt = (x: number, y: number) => hitTest(geometry, x, y);

  const tap = Gesture.Tap()
    .runOnJS(true)
    .maxDistance(geometry.cell / 2)
    .onBegin(({ x, y }) => {
      fx.pressedCell.set(cellAt(x, y) ?? NO_CELL);
    })
    .onEnd(({ x, y }, isSuccess) => {
      const idx = cellAt(x, y);
      if (isSuccess && idx !== null) onCellPress(idx);
    })
    .onFinalize(() => {
      fx.pressedCell.set(NO_CELL);
    });
  const longPress = Gesture.LongPress()
    .runOnJS(true)
    .minDuration(LONG_PRESS_MS)
    .onStart(({ x, y }) => {
      const idx = cellAt(x, y);
      if (idx !== null) onCellLongPress(idx);
    });

  const canvas = (
    <Canvas style={styles.canvas}>
      <Group transform={shakeTransform}>
        {drops ? null : <Picture picture={staticPicture} />}
        <Picture picture={cellPicture} />
      </Group>
    </Canvas>
  );

  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: fx.boardShake.value }] }));

  const surface = isInteractive ? (
    <GestureDetector gesture={Gesture.Exclusive(longPress, tap)}>{canvas}</GestureDetector>
  ) : (
    canvas
  );
  if (!drops && !motion) return surface;
  return (
    <>
      {drops && cells ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.underlay, shake]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <DropLayer scene={scene} cells={cells} background />
          <Canvas style={styles.underlay}>
            <Picture picture={staticPicture} />
          </Canvas>
          <DropLayer scene={scene} cells={cells} subscribeBomb={fx.subscribeBomb} />
        </Animated.View>
      ) : null}
      {surface}
      {motion &&
        scene.fences.map(({ x, y, width, height }) => {
          const animation = height > width ? motion.vertical : motion.horizontal;
          if (!animation) return null;
          const texture = height > width ? skin.textures?.fenceVertical : skin.textures?.fence;
          const fallback = texture ? (
            <Image style={styles.underlay} contentFit="contain" source={texture} />
          ) : null;
          return (
            <Animated.View
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              key={animation.url + ":" + x + ":" + y}
              style={[{ position: "absolute", left: x, top: y, width, height }, shake]}
            >
              <AnimationPreview animation={animation} loop={motion.loop} fallback={fallback} fill />
            </Animated.View>
          );
        })}
    </>
  );
};

export default BoardCanvas;
