import type { SkCanvas } from "@shopify/react-native-skia";

import type { BoardScene } from "../model/board-scene";

import { drawTexture, glowPaint, roundRect, solidPaint } from "./draw-helpers";

const FENCE_GLOW = 5;
const QUARTER_TURN = 90;

export const drawFences = (canvas: SkCanvas, scene: BoardScene) => {
  "worklet";
  const glow = glowPaint(scene.skin.elements.fence, FENCE_GLOW);
  const bar = solidPaint(scene.skin.elements.fence);
  scene.fences.forEach((fence) => {
    const { fenceMotion, textures } = scene.skin;
    const vertical = fence.height > fence.width;
    if (
      vertical
        ? fenceMotion?.vertical && textures?.fenceVertical
        : fenceMotion?.horizontal && textures?.fence
    )
      return;
    const ownTexture = vertical ? scene.textures?.fenceVertical : scene.textures?.fence;
    const texture = ownTexture ?? scene.textures?.fence;
    if (texture) {
      const isTurned = vertical && !ownTexture;
      const length = isTurned ? fence.height : fence.width;
      const thickness = isTurned ? fence.width : fence.height;
      const scale = Math.min(length / texture.width(), thickness / texture.height());
      const width = texture.width() * scale;
      const height = texture.height() * scale;
      const centerX = fence.x + fence.width / 2;
      const centerY = fence.y + fence.height / 2;
      canvas.save();
      if (isTurned) canvas.rotate(QUARTER_TURN, centerX, centerY);
      const isDrawn = drawTexture(canvas, texture, {
        x: centerX - width / 2,
        y: centerY - height / 2,
        width,
        height,
      });
      canvas.restore();
      if (isDrawn) return;
    }
    const rect = roundRect(
      fence.x,
      fence.y,
      fence.width,
      fence.height,
      Math.min(fence.width, fence.height) / 2,
    );
    canvas.drawRRect(rect, glow);
    canvas.drawRRect(rect, bar);
  });
};
