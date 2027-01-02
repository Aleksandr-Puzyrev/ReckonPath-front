import type { SkCanvas } from "@shopify/react-native-skia";

import type { BoardScene } from "../model/board-scene";

import { drawTexture, glowPaint, roundRect, solidPaint } from "./draw-helpers";

const FENCE_GLOW = 5;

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
    const texture =
      fence.height > fence.width
        ? (scene.textures?.fenceVertical ?? scene.textures?.fence)
        : scene.textures?.fence;
    if (texture) {
      const scale = Math.min(fence.width / texture.width(), fence.height / texture.height());
      const width = texture.width() * scale,
        height = texture.height() * scale;
      if (
        drawTexture(canvas, texture, {
          x: fence.x + (fence.width - width) / 2,
          y: fence.y + (fence.height - height) / 2,
          width,
          height,
        })
      )
        return;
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
