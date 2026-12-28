import { useState } from "react";

import { Screen } from "@shared/ui/screen";
import { useHardwareBack } from "@shared/ui/screen-focus";
import { Toast } from "@shared/ui/toast";
import type { ToastMessage } from "@shared/ui/toast";

import { useArenaSearch } from "../model/use-arena-search";

import { styles } from "./arena-search-styles";
import SearchingView from "./searching-view";

const ArenaSearchScreen = () => {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const showToast = (text: string) => setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  const search = useArenaSearch(showToast);

  useHardwareBack(() => {
    search.handleCancel();
    return true;
  });

  return (
    <Screen style={styles.screen}>
      <SearchingView
        nickname={search.nickname}
        queue={search.queue}
        activeMap={search.activeMap}
        waitedMs={search.waitedMs}
        botSeconds={search.botSeconds}
        isLocked={search.isLocked}
        isBotDue={search.isBotDue}
        canPlayMap={search.canPlayMap}
        isLeaving={search.isLeaving}
        onVsMap={search.handleVsMap}
        onCancel={search.handleCancel}
      />
      <Toast message={toast} onHide={() => setToast(null)} />
    </Screen>
  );
};

export default ArenaSearchScreen;
