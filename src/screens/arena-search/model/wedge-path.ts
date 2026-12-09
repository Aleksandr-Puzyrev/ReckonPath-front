const DEGREES = 180;

export const wedgePath = (size: number, sweep: number) => {
  const radius = size / 2;
  const end = (sweep * Math.PI) / DEGREES;
  const x = radius + Math.cos(end) * radius;
  const y = radius + Math.sin(end) * radius;
  return `M${radius} ${radius}L${size} ${radius}A${radius} ${radius} 0 0 1 ${x} ${y}Z`;
};
