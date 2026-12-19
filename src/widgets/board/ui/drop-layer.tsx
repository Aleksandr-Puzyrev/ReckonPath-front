import { Image } from "expo-image";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { AnimationPreview } from "@entities/item";
import type { BoardTexture } from "@entities/item";

import { cellOrigin } from "../model/board-geometry";
import type { BoardScene } from "../model/board-scene";
import type { CellVisual } from "../model/cell-visuals";

import { styles } from "./board-styles";

interface IDropLayer {
  scene: BoardScene;
  cells: readonly CellVisual[];
  background?: boolean;
}

const DropLayer = ({ scene, cells, background }: IDropLayer) => {
  const reduced = useReducedMotion();
  const { geometry, skin } = scene;
  const { cell, radius, width, height, frameRadius } = geometry;
  const draw = (part: BoardTexture, idx: number) => {
    const animation = skin.dropMotion?.[part];
    if (!animation) return null;
    const url = skin.textures?.[part];
    const fallback = url ? <Image source={url} contentFit="fill" style={styles.underlay} /> : null;
    const { x, y } = cellOrigin(geometry, idx);
    const bounds = background
      ? { left: 0, top: 0, width, height, borderRadius: frameRadius }
      : { left: x, top: y, width: cell, height: cell, borderRadius: radius };
    return (
      <View key={animation.url + ":" + idx} style={[styles.drop, bounds]}>
        {reduced ? (
          fallback
        ) : (
          <AnimationPreview animation={animation} loop fill fallback={fallback} />
        )}
      </View>
    );
  };
  if (background) return draw("bg", 0);
  const layers = scene.kinds.map((kind, idx) => {
    const visual = cells[idx];
    if (visual?.content.type === "target") return draw("marker", idx);
    if (visual?.isBeacon) return draw("beacon", idx);
    if (kind === "rock") return draw("rock", idx);
    if (kind === "stream" && !scene.bridges[idx]) return draw("water", idx);
    return null;
  });
  return <>{layers}</>;
};
export default DropLayer;
