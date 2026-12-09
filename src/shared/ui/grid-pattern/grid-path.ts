export const gridPath = (width: number, height: number, step: number) => {
  const rows = Array.from({ length: Math.floor(height / step) }, (_, i) => (i + 1) * step);
  const columns = Array.from({ length: Math.floor(width / step) }, (_, i) => (i + 1) * step);
  return [...rows.map((y) => `M0 ${y}H${width}`), ...columns.map((x) => `M${x} 0V${height}`)].join(
    "",
  );
};
