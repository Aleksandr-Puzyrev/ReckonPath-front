import { router, usePathname, useRootNavigationState } from "expo-router";
import { useEffect, useEffectEvent, useRef } from "react";

import { subscribeNativeNotificationOpens, usePushRegistration } from "@features/push-delivery";

const DAILY_KINDS = ["daily_available", "daily_reminder", "streak_warning"];

const isDailyPush = (data: unknown) =>
  typeof data === "object" &&
  data !== null &&
  "type" in data &&
  typeof data.type === "string" &&
  DAILY_KINDS.includes(data.type);

const PushHost = () => {
  usePushRegistration();
  const pathname = usePathname();
  const isReady = useRootNavigationState()?.key !== undefined;
  const lastOpenedId = useRef<string | undefined>(undefined);
  const onOpen = useEffectEvent((data: unknown, id?: string) => {
    if (!isDailyPush(data)) return false;
    if (id !== undefined && lastOpenedId.current === id) return true;
    lastOpenedId.current = id;
    if (pathname !== "/daily") router.push("/daily");
    return true;
  });

  useEffect(() => {
    if (!isReady) return;
    return subscribeNativeNotificationOpens((data, id) => onOpen(data, id));
  }, [isReady]);
  return null;
};

export default PushHost;
