const TYPE_KEY = "ty";

const reorder = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(reorder);
  if (typeof value !== "object" || value === null) return value;
  const entries = Object.entries(value).map(([key, item]) => [key, reorder(item)] as const);
  const type = entries.filter(([key]) => key === TYPE_KEY);
  return Object.fromEntries([...type, ...entries.filter(([key]) => key !== TYPE_KEY)]);
};

// The Android Lottie parser skips every key before "ty" in a shape, and the server sends keys sorted, so a sorted ellipse loses its size and crashes the app (парсер Lottie на Android пропускает все ключи фигуры до "ty", а сервер шлёт ключи отсортированными, поэтому эллипс теряет размер и роняет приложение).
export const lottieTypeFirst = <T>(source: T): T =>
  // Only key order changes, so the value keeps its type (меняется только порядок ключей, поэтому тип значения сохраняется).
  reorder(source) as T;
