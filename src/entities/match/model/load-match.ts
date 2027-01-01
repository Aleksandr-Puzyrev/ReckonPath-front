import { fetchMatch, loadCurrentMatch } from "../api/match-queries";

import { useMatchStore } from "./match-store";

// A match that is no longer the live one (it ended while the player was away) is read by its id, so its screen shows the result instead of waiting forever (матч, который уже не живой — закончился, пока игрока не было, — читается по id, и его экран показывает итог, а не ждёт вечно).
export const loadMatch = async (id: string) => {
  try {
    const current = await loadCurrentMatch();
    useMatchStore.getState().receive(current?.id === id ? current : await fetchMatch(id));
    return true;
  } catch {
    // TODO: report failed match loads to Sentry once it is set up
    return false;
  }
};
