const HIDDEN_ARENA_SCREENS: readonly string[] = ["match", "search", "onboarding"];

const HOME_SCREENS: readonly (string | undefined)[] = [undefined, "index"];

// A game, a match and the screens leading into a match keep the player's attention; the arena result does not. Home shows the challenge as its own card, decision 0081 (игра, матч и экраны перед матчем держат внимание игрока; результат арены — нет. Главная показывает вызов своей карточкой, решение 0081).
export const isBannerHiddenOn = ([section, screen]: readonly string[]) => {
  if (section === "(tabs)" && HOME_SCREENS.includes(screen)) return true;
  if (section === "play") return true;
  if (section === "editor") return screen === "tryout";
  return section === "arena" && screen !== undefined && HIDDEN_ARENA_SCREENS.includes(screen);
};
