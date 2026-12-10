export const lightColors = {
  bg: {
    base: "#EEF5F8",
    surface: "#FFFFFF",
    sunken: "#E7F0F5",
    overlay: "rgba(4,15,24,0.72)",
    toast: "#102B3D",
    glass: "rgba(255,255,255,0.78)",
  },
  text: {
    primary: "#102534",
    secondary: "#536878",
    disabled: "#9AABB7",
    inverse: "#FFFFFF",
    onAccent: "#FFFFFF",
    onGold: "#3D2408",
  },
  border: {
    default: "#D5E2E9",
    strong: "#B3C6D1",
  },
  focus: {
    ring: "#18D7DF",
  },
  accent: {
    cyan: "#0FB8C0",
    blue: "#5068F5",
    pink: "#F24C8C",
  },
  status: {
    success: "#1FB27E",
    warning: "#E0A21E",
    danger: "#E5484F",
    info: "#3D8BFF",
  },
  feedback: {
    hot: "#FF5A4E",
    warm: "#FF9F3D",
    cold: "#3D9BF0",
  },
  currency: {
    emerald: "#12B886",
    coin: "#E0A21E",
    trophy: "#C98A1E",
  },
  league: {
    bronze: "#B8743F",
    silver: "#8D9BA8",
    gold: "#E0A21E",
    platinum: "#25B8A8",
    diamond: "#4F7EF0",
    master: "#A34CE0",
  },
  player: {
    me: "#18D7DF",
    opponent: "#FF5D9A",
  },
  rarity: {
    common: "#7F95A4",
    rare: "#2F86F0",
    epic: "#9150F0",
    legendary: "#F09A1E",
  },
  // The text and chips on the hero gradients, design 19.1, decision 0081 (текст и чипы на градиентах геро, дизайн 19.1, решение 0081).
  onHero: {
    secondary: "rgba(255,255,255,0.78)",
    chip: "rgba(255,255,255,0.12)",
    grid: "rgba(255,255,255,0.05)",
    border: "rgba(255,255,255,0.14)",
  },
  // The dark core of the hexagon league emblem, design 13.1, decision 0084 (тёмная середина шестиугольной эмблемы лиги, дизайн 13.1, решение 0084).
  emblemCore: "rgba(0,0,0,0.6)",
  // The current level row: the design's #FF7A5A mixed into the border (60 %) and the surface (10 %), design 21.1, decision 0082 (строка текущего уровня: #FF7A5A из дизайна, подмешанный в рамку (60 %) и поверхность (10 %), дизайн 21.1, решение 0082).
  currentLevel: {
    border: "#EEA493",
    fill: "#FFF2EF",
  },
  // The app-wide grid and top glow behind every screen, design (all screens), decision 0081 (сетка и свечение сверху за всеми экранами, дизайн, решение 0081).
  backdrop: {
    grid: "rgba(16,37,52,0.035)",
    glow: "rgba(15,184,192,0.12)",
    fade: "rgba(15,184,192,0)",
  },
  // The search radar and the VS halves of design 15.1–15.5, decision 0088 (радар поиска и половины VS из дизайна 15.1–15.5, решение 0088).
  radar: {
    ring: "rgba(15,184,192,0.35)",
    sweep: "rgba(15,184,192,0.45)",
    fade: "rgba(15,184,192,0)",
  },
  versus: {
    opponent: "#F7DDE8",
    me: "#D3F1F3",
  },
  // The editor status pill of design 14.1–14.2 (decision 0090) and the new-best pill of design 12.1 (decision 0093) (подложка строки проверки редактора из дизайна 14.1–14.2, решение 0090, и плашки рекорда из дизайна 12.1, решение 0093).
  statusTint: {
    success: "rgba(31,178,126,0.12)",
    danger: "rgba(229,72,79,0.10)",
    warning: "rgba(255,200,78,0.22)",
  },
};

export type ThemeColors = typeof lightColors;

export const darkColors: ThemeColors = {
  bg: {
    base: "#06131E",
    surface: "#0D202D",
    sunken: "#122D3C",
    overlay: "rgba(0,0,0,0.72)",
    toast: "#F2F8FB",
    glass: "rgba(13,32,45,0.74)",
  },
  text: {
    primary: "#F2F8FB",
    secondary: "#91A8B8",
    disabled: "#4E6676",
    inverse: "#06131E",
    onAccent: "#FFFFFF",
    onGold: "#3D2408",
  },
  border: {
    default: "#213C4D",
    strong: "#33566B",
  },
  focus: {
    ring: "#18D7DF",
  },
  accent: {
    cyan: "#18D7DF",
    blue: "#647CFF",
    pink: "#FF5D9A",
  },
  status: {
    success: "#3ED49B",
    warning: "#FFC84E",
    danger: "#FF6D72",
    info: "#6FA8FF",
  },
  feedback: {
    hot: "#FF6D5D",
    warm: "#FFB65D",
    cold: "#5FB8FF",
  },
  currency: {
    emerald: "#3ED49B",
    coin: "#FFC84E",
    trophy: "#FFD36D",
  },
  league: {
    bronze: "#D6955F",
    silver: "#B8C4CF",
    gold: "#FFC84E",
    platinum: "#6FE3D4",
    diamond: "#86AEFF",
    master: "#D27BFF",
  },
  player: {
    me: "#18D7DF",
    opponent: "#FF5D9A",
  },
  rarity: {
    common: "#9FB3C1",
    rare: "#4FA3FF",
    epic: "#B06BFF",
    legendary: "#FFB23E",
  },
  onHero: {
    secondary: "rgba(255,255,255,0.78)",
    chip: "rgba(255,255,255,0.12)",
    grid: "rgba(255,255,255,0.05)",
    border: "rgba(255,255,255,0.14)",
  },
  emblemCore: "rgba(0,0,0,0.6)",
  currentLevel: {
    border: "#A66155",
    fill: "#252932",
  },
  backdrop: {
    grid: "rgba(24,215,223,0.05)",
    glow: "rgba(24,215,223,0.12)",
    fade: "rgba(24,215,223,0)",
  },
  radar: {
    ring: "rgba(24,215,223,0.3)",
    sweep: "rgba(24,215,223,0.5)",
    fade: "rgba(24,215,223,0)",
  },
  versus: {
    opponent: "#3A1A35",
    me: "#0F3644",
  },
  statusTint: {
    success: "rgba(62,212,155,0.12)",
    danger: "rgba(255,109,114,0.14)",
    warning: "rgba(255,200,78,0.22)",
  },
};
