import { useArenaAccess } from "@features/arena-access";
import { useIsOnline } from "@shared/api";
import { HAS_ARENA_SERVER } from "@shared/config";

export const useAreChallengesShown = () => {
  const isOnline = useIsOnline();
  const { isUnlocked, isBanned } = useArenaAccess();
  return HAS_ARENA_SERVER && isOnline && isUnlocked && !isBanned;
};
