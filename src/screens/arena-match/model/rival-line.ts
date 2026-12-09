import { formatNumber } from "@shared/lib";

export const rivalLineOf = (trophies: number, title: string | undefined, language: string) => {
  const count = formatNumber(trophies, language);
  return title === undefined ? count : `«${title}» · ${count}`;
};
