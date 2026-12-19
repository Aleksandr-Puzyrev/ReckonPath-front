import templates from "./avatar-art.generated.json";
import type { AvatarColors, AvatarPalette } from "./item-type";

type PalettePatch = Readonly<Record<number, string>>;
type ThemeMode = keyof AvatarColors;

interface AvatarTemplate {
  base: string;
  patches: Readonly<Record<keyof AvatarPalette, Readonly<Record<string, PalettePatch>>>>;
  corrections?: Readonly<Record<string, PalettePatch>>;
}

// Snapshots and color patches verified against approved.html in backend c715f33.
const art: Readonly<Record<string, Readonly<Record<ThemeMode, AvatarTemplate>>>> = templates;
const SVG_COLOR = /#[\da-f]{6}(?![\da-f])|rgba?\([^)]*\)/gi;

const DEFAULT_COLORS: AvatarColors = {
  dark: { signal: "auto", face: "auto", metal: "auto" },
  light: { signal: "auto", face: "porcelain", metal: "porcelain" },
};

export const supportsAvatarArt = (key: string) => Object.hasOwn(art, key);

export const isDefaultAvatarPalette = (theme: ThemeMode, palette: AvatarPalette) => {
  const defaults = DEFAULT_COLORS[theme];
  return (
    palette.signal === defaults.signal &&
    palette.face === defaults.face &&
    palette.metal === defaults.metal
  );
};

export const renderAvatarArt = (key: string, theme: ThemeMode, palette: AvatarPalette) => {
  if (!supportsAvatarArt(key)) return null;
  const template = art[key]?.[theme];
  if (template === undefined) return null;
  const { signal, face, metal } = palette;
  const variants = template.patches;
  if (
    !Object.hasOwn(variants.signal, signal) ||
    !Object.hasOwn(variants.face, face) ||
    !Object.hasOwn(variants.metal, metal)
  )
    return null;

  const patch = {
    ...variants.signal[signal],
    ...variants.face[face],
    ...variants.metal[metal],
    ...template.corrections?.[`${signal}|${face}|${metal}`],
  };
  let position = 0;
  return template.base.replace(SVG_COLOR, (color) => patch[position++] ?? color);
};
