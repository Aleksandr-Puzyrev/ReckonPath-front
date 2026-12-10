// TODO: add hero.event once its gradient angle is clarified

export interface GradientGlow {
  x: number;
  y: number;
  rx: number;
  ry: number;
  colors: readonly [string, string];
  end: number;
}

interface Gradient {
  colors: readonly [string, string, ...string[]];
  locations?: readonly [number, number, ...number[]];
  angle: number;
  glow?: GradientGlow;
}

export const gradients = {
  primary: { colors: ["#18D7DF", "#647CFF"], angle: 135 },
  hot: { colors: ["#FF4F9D", "#FF7B69"], angle: 135 },
  done: { colors: ["#36D4B0", "#5E86FF"], angle: 135 },
  // The highlight is design 19.1's radial glow, decision 0081 (блик — радиальное свечение из дизайна 19.1, решение 0081).
  heroHome: {
    colors: ["#102E43", "#187E9D", "#6653B8"],
    locations: [0, 0.48, 1],
    angle: 145,
    glow: {
      x: 0.18,
      y: 0,
      rx: 0.6,
      ry: 0.5,
      colors: ["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"],
      end: 0.7,
    },
  },
  // Part 3 hero.shop at the design's 150° with its pink glow, design 22.1, decision 0085 (hero.shop из Части 3 под углом 150° из дизайна, с розовым свечением, дизайн 22.1, решение 0085).
  heroShop: {
    colors: ["#122E42", "#167D98", "#7352B7"],
    locations: [0, 0.52, 1],
    angle: 150,
    glow: {
      x: 0.9,
      y: 0,
      rx: 0.6,
      ry: 0.5,
      colors: ["rgba(255,93,154,0.3)", "rgba(255,93,154,0)"],
      end: 0.7,
    },
  },
  // The Home live event banner of design 19.1, decision 0081 (баннер идущего события на главной из дизайна 19.1, решение 0081).
  liveEvent: {
    colors: ["#3A1F4A", "#5B2A3A"],
    angle: 135,
    glow: {
      x: 1,
      y: 0,
      rx: 0.6,
      ry: 0.8,
      colors: ["rgba(255,159,61,0.45)", "rgba(255,159,61,0)"],
      end: 0.7,
    },
  },
  // The item reward tile of the season track, from the epic rarity colours, decision 0084 (плитка награды-предмета сезонного трека из цветов эпической редкости, решение 0084).
  // The star bar of design 5.1, decision 0092 (полоса звёзд из дизайна 5.1, решение 0092).
  starBar: { colors: ["#18D7DF", "#FFC84E"], angle: 90 },
  rewardItem: { colors: ["#B06BFF", "#9150F0"], angle: 145 },
  // The element dots of the Home hero chips, design 19.1, decision 0081 (точки элементов в чипах геро главной, дизайн 19.1, решение 0081).
  elementTarget: { colors: ["#FFF0A7", "#FF6F61"], angle: 145 },
  // The default field swatch of the profile collection, from Part 3 cell.top / cell.bottom, decision 0086 (образец поля по умолчанию в коллекции профиля из cell.top / cell.bottom Части 3, решение 0086).
  elementField: { colors: ["#2B687D", "#133444"], angle: 145 },
  elementStream: { colors: ["#8CEAF0", "#217DA2"], angle: 145 },
  elementBridge: { colors: ["#E4C083", "#9C6C3D"], angle: 90 },
  elementHeavy: { colors: ["#FFD36D", "#8C5624"], angle: 145 },
  elementRock: { colors: ["#D3DBE0", "#4A5864"], angle: 135 },
  elementFence: { colors: ["#FFC84E", "#FFC84E"], angle: 145 },
  elementBeacon: { colors: ["#FFF6C8", "#FFD36D"], angle: 145 },
  elementBomb: { colors: ["#FF6D72", "#6A2C26"], angle: 145 },
  elementBuoy: { colors: ["#FF5D6A", "#FFFFFF"], angle: 145 },
  // Part 3 gives hero.arena no angle; it takes hero.home's 145° (у hero.arena в Части 3 нет угла; берётся 145° от hero.home).
  heroArena: { colors: ["#112F45", "#205C79", "#6953B6"], locations: [0, 0.5, 1], angle: 145 },
  levelDone: { colors: ["#3ED49B", "#1F9C74"], angle: 145 },
  levelCurrent: { colors: ["#FFB65D", "#FF5D6A"], angle: 145 },
  perfectBadge: { colors: ["#FFE59A", "#FFC84E"], angle: 135 },
  world1: { colors: ["#2E7D6B", "#4FB39A", "#9BE8C8"], locations: [0, 0.6, 1], angle: 135 },
  world2: { colors: ["#1C5A86", "#2FA8C9", "#8CEAF0"], locations: [0, 0.6, 1], angle: 135 },
  world3: { colors: ["#5A2230", "#A5404F", "#FF8A6A"], locations: [0, 0.55, 1], angle: 135 },
  world4: { colors: ["#40506A", "#7A8CA8"], angle: 135 },
  world5: { colors: ["#4A1F2B", "#B4473A", "#FFB65D"], locations: [0, 0.6, 1], angle: 135 },
  world6: { colors: ["#2F3B45", "#6B7C86", "#D9C9A3"], locations: [0, 0.6, 1], angle: 135 },
  world7: { colors: ["#3B3F63", "#7C86B8", "#D6DDF0"], locations: [0, 0.6, 1], angle: 135 },
  world8: { colors: ["#0B2547", "#1F5FA8", "#4FD6E3"], locations: [0, 0.6, 1], angle: 135 },
} satisfies Record<string, Gradient>;
