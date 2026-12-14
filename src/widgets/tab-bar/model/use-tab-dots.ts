import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useDailyToday, useDailyUnlock } from "@features/daily-today";
import { useServerMinute } from "@entities/app-config";
import { useArenaQuery } from "@entities/arena";
import { todayOf, useDailyQuery } from "@entities/daily";
import { useFriendsQuery } from "@entities/friend";
import { useShopQuery } from "@entities/item";
import { keyValueStorage } from "@shared/storage";

const SEEN_DROP_KEY = "tab-seen-drop";

export const useTabDots = (activeRoute: string | undefined) => {
  const { t } = useTranslation();
  const { todayKey } = useDailyToday();
  const { isUnlocked } = useDailyUnlock();
  const { data: daily } = useDailyQuery();
  const { data: arena } = useArenaQuery();
  const { data: shop } = useShopQuery();
  const { data: friends } = useFriendsQuery();
  const now = useServerMinute();
  const day = todayOf(daily?.day, todayKey);
  const dayNotice =
    isUnlocked &&
    day !== undefined &&
    day.status === undefined &&
    day.gameId === undefined &&
    day.mine === undefined
      ? day.date
      : null;
  const season = arena?.unlocked === true ? arena.season : undefined;
  const readySteps = season?.track.filter(({ state }) => state === "ready") ?? [];
  const seasonNotice =
    season !== undefined && readySteps.length > 0
      ? `${season.number}:${readySteps.map(({ id }) => id).join(",")}`
      : null;
  const featured = shop?.featured;
  const dropNotice =
    featured && Date.parse(featured.endsAt) > now ? `${featured.id}:${featured.endsAt}` : null;
  const notices = { index: dayNotice, arena: seasonNotice, shop: dropNotice };
  const [seen, setSeen] = useState<Record<keyof typeof notices, string | null>>(() => ({
    index: null,
    arena: null,
    shop: keyValueStorage.getItem(SEEN_DROP_KEY),
  }));
  const seenDrop = seen.shop;
  const incoming = friends?.counts.incoming ?? 0;

  if (activeRoute === "index" || activeRoute === "arena" || activeRoute === "shop") {
    const activeNotice = notices[activeRoute];
    if (activeNotice !== null && activeNotice !== seen[activeRoute]) {
      setSeen({ ...seen, [activeRoute]: activeNotice });
    }
  }

  useEffect(() => {
    if (seenDrop !== null) keyValueStorage.setItem(SEEN_DROP_KEY, seenDrop);
  }, [seenDrop]);

  return {
    index: dayNotice !== null && dayNotice !== seen.index ? t("daily.notPlayed") : null,
    levels: null,
    arena: seasonNotice !== null && seasonNotice !== seen.arena ? t("tabs.seasonReward") : null,
    shop: dropNotice !== null && dropNotice !== seenDrop ? t("tabs.newDrop") : null,
    profile: incoming > 0 ? t("friends.requestsCount", { count: incoming }) : null,
  };
};
