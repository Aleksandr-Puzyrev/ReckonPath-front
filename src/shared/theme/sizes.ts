export const sizes = {
  touchTarget: 44,
  contentMaxWidth: 480,
  button: { l: 56, m: 48, s: 36 },
  iconButton: { size: 44, icon: 24 },
  icon: { s: 16, m: 20, l: 24, xl: 32 },
  topBar: { height: 56, blur: 14, emblem: 36, brandRuler: 400 },
  // The spec sets radius 20 for the tab bar, not radius.xl (в ТЗ для таб-бара радиус 20, а не radius.xl).
  tabBar: { height: 64, inset: 10, radius: 20, blur: 18 },
  // tileRadius and tileBorder: the rounded avatar tile with a player-colour frame of design 15.4 / 16.1, decision 0088 (скруглённая плитка аватара с рамкой цвета игрока из дизайна 15.4 / 16.1, решение 0088).
  avatar: { list: 32, match: 48, profile: 72, versus: 96, tileRadius: 0.3, tileBorder: 3 },
  // The design's row and tile, decision 0011 #3 (строка и плитка из дизайна, решение 0011 #3).
  levelRow: { height: 66, tile: 44 },
  worldHeader: { height: 104, lockedHeight: 96, gridStep: 22 },
  chip: { height: 34 },
  floatingButton: { height: 44 },
  // The rule card's demo area from design 11.1, decision 0013 (область демо карточки из дизайна 11.1, решение 0013).
  ruleCard: { demoMinHeight: 236, demoShare: 0.55 },
  // The radar illustration of the system screens from design 28.1 / 28.3, decision 0014 (радар системных экранов из дизайна 28.1 / 28.3, решение 0014).
  systemIllustration: {
    size: 170,
    ringGap: 23,
    tile: 84,
    tileRadius: 26,
    icon: 40,
    ringOpacity: 0.22,
    tintOpacity: 0.2,
  },
  // The bomb coach's icon tile with a faint danger tint (плитка иконки подсказки про бомбу с лёгким красным фоном).
  bombCoach: { tile: 40, tileRadius: 12, icon: 22, tintOpacity: 0.16 },
  // The soft update sheet's badge from design 28.2, decision 0014 (значок листа мягкого обновления из дизайна 28.2, решение 0014).
  softUpdateBadge: { size: 52, radius: 16, icon: 26 },
  // The splash emblem matches the native splash image width; the sonar ring grows to the ring size, design 1.1, decision 0042 (знак сплэша совпадает с шириной картинки системного сплэша; сонарное кольцо растёт до размера кольца, дизайн 1.1, решение 0042).
  splash: { emblem: 96, ring: 240, ringStroke: 1.5 },
  // The board preview of the Home hero, design 19.1, decision 0041 (превью поля в геро главной, дизайн 19.1, решение 0041).
  home: { heroBoard: 200, skeletonTile: 96, elementDot: 10, emblem: 28, challengeRing: 2 },
  // The grid step and the glow ellipse of the screen backdrop, design (all screens), decision 0081 (шаг сетки и эллипс свечения фона экрана, дизайн, решение 0081).
  backdrop: { gridStep: 36, gridLine: 1, glowWidth: 0.9, glowHeight: 0.45, glowEnd: 0.7 },
  // The settings row tile and the volume slider of design 25.1, decision 0040 (плашка строки настроек и слайдер громкости из дизайна 25.1, решение 0040).
  settings: { iconTile: 30, iconTileRadius: 9, sliderTrack: 6, sliderThumb: 22 },
  // The daily screen's preview, streak track and calendar from design 20.1, decision 0017 (превью, шкала серии и календарь экрана дейли из дизайна 20.1, решение 0017).
  daily: {
    preview: 120,
    milestone: 28,
    milestoneColumn: 44,
    track: 6,
    calendarGap: 5,
    rankBadge: 26,
    scopeMinWidth: 160,
  },
  timerRing: { size: 56, stroke: 4 },
  toast: { minHeight: 44, offset: 12 },
  // The fields, consent box and progress bars (password strength, XP) of design 1.3 / 1.4, decision 0019 (поля, галочка согласия и полоски прогресса (надёжность пароля, опыт) из дизайна 1.3 / 1.4, решение 0019).
  input: { height: 52, border: 1.5 },
  checkbox: { size: 24, border: 1.5 },
  progressBar: { height: 4 },
  // The shop hero board (22.1), the skeleton card shape and the preview visual (22.2–22.4), decisions 0022–0023 (поле в геро (22.1), форма карточки-скелетона и превью (22.2–22.4), решения 0022–0023).
  shop: { heroBoard: 112, skeletonCardRatio: 0.7, previewVisual: 200 },
  // The link sheet's badge from design 26.1, decision 0019 (значок листа привязки из дизайна 26.1, решение 0019).
  linkBadge: { size: 96, radius: 30, icon: 44 },
  // The collection tile swatch of design 23.1, decision 0086 (образец в плитке коллекции из дизайна 23.1, решение 0086).
  collection: { swatch: 34 },
  friends: { badge: 22, tabDot: 8, statusDot: 14, statusBorder: 3 },
  // The league emblem (Part 4 §8.1), map previews, season step and history avatar of design 13.1 / 13.6 / 32.4, decision 0031 (эмблема лиги (Часть 4 §8.1), превью карт, ступень трека и аватар истории из дизайна 13.1 / 13.6 / 32.4, решение 0031).
  // The element swatch in the editor tool tiles, design 14.1, decision 0090 (образец элемента в плитках инструментов редактора, дизайн 14.1, решение 0090).
  editor: { swatch: 22 },
  // The signal dots of the rival card, design 16.1, decision 0088 (точки сигналов в карточке соперника, дизайн 16.1, решение 0088).
  match: { signalDot: 8 },
  // The search radar of design 15.1: diameter, sweep width in degrees, blip size (радар поиска из дизайна 15.1: диаметр, ширина луча в градусах, размер точки).
  radar: { size: 240, sweep: 70, blip: 8 },
  arena: {
    emblem: 64,
    emblemHeight: 72,
    // The emblem in a player line, in the trophy card and in the promotion moment of design 15.4 / 17.1 / 17.5, decision 0088 (эмблема в строке игрока, в карточке кубков и в моменте повышения из дизайна 15.4 / 17.1 / 17.5, решение 0088).
    emblemSmall: 22,
    emblemCard: 44,
    emblemHero: 140,
    emblemCore: 0.72,
    asyncButton: 120,
    myMap: 86,
    switchMap: 64,
    detailsMap: 150,
    // The single map card of the map-match result, design 17.4, decision 0088 (одна карта в итоге матча против карты, дизайн 17.4, решение 0088).
    resultMap: 200,
    trackStep: 88,
    trackIcon: 40,
    historyAvatar: 40,
    progress: 8,
    coordinates: 16,
  },
} as const;
