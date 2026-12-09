// The design's hexagon: corners at 24 % and 76 % of the height (шестиугольник из дизайна: углы на 24 % и 76 % высоты).
const SHOULDER = 0.24;

export const hexagonPoints = (width: number, height: number, scale: number) => {
  const w = width * scale;
  const h = height * scale;
  const left = (width - w) / 2;
  const top = (height - h) / 2;
  return [
    [left + w / 2, top],
    [left + w, top + h * SHOULDER],
    [left + w, top + h * (1 - SHOULDER)],
    [left + w / 2, top + h],
    [left, top + h * (1 - SHOULDER)],
    [left, top + h * SHOULDER],
  ]
    .map(([x, y]) => `${x},${y}`)
    .join(" ");
};
