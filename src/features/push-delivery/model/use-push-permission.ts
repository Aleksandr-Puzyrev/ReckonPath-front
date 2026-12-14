import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { HAS_FCM } from "@shared/config";

import { readNativePushPermission } from "./native-push";

export const usePushPermission = () => {
  const [isSystemBlocked, setSystemBlocked] = useState(false);
  const revision = useRef(0);

  const handlePermissionChange = (isGranted: boolean) => {
    revision.current += 1;
    setSystemBlocked(!isGranted);
  };

  useEffect(() => {
    if (!HAS_FCM) return;
    const refresh = () => {
      const readRevision = ++revision.current;
      void readNativePushPermission()
        .then((isGranted) => {
          if (revision.current === readRevision) setSystemBlocked(!isGranted);
        })
        .catch(() => undefined);
    };
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    refresh();
    return () => {
      revision.current += 1;
      subscription.remove();
    };
  }, []);

  return { isSystemBlocked, handlePermissionChange };
};
