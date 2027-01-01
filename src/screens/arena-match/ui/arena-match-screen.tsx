import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams } from "expo-router";
import { use, useEffect, useState } from "react";
import { View } from "react-native";

import { loadMatch, useMatchEvents, useMatchStore } from "@entities/match";
import { Screen } from "@shared/ui/screen";
import { ScreenFocusContext } from "@shared/ui/screen-focus";
import { Toast } from "@shared/ui/toast";
import type { ToastMessage } from "@shared/ui/toast";

import { styles } from "./arena-match-styles";
import MatchBody from "./match-body";
import MatchLoadError from "./match-load-error";

const ArenaMatchScreen = () => {
  useKeepAwake();
  useMatchEvents();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const showToast = (text: string) => setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  const view = useMatchStore((state) => (state.view?.id === id ? state.view : null));
  const isMissing = view === null;
  const isFocused = use(ScreenFocusContext);
  const [failedId, setFailedId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // A match opened from the arena home or after a restart is read from the server (матч, открытый с главной арены или после перезапуска, читается с сервера).
  // A covered screen must not push its old match into the store over a newer one (закрытый другим экраном матч не должен затирать в хранилище более новый).
  useEffect(() => {
    if (!isMissing || !isFocused) return;
    const load = async () => {
      const isLoaded = await loadMatch(id);
      setFailedId(isLoaded ? null : id);
    };
    void load();
  }, [isMissing, isFocused, id, attempt]);

  return (
    <>
      {view === null ? (
        <Screen style={styles.screen}>
          {failedId === id ? (
            <MatchLoadError
              onRetry={() => {
                setFailedId(null);
                setAttempt((current) => current + 1);
              }}
            />
          ) : (
            <View style={styles.boardArea} testID="match-loading" accessibilityElementsHidden />
          )}
        </Screen>
      ) : (
        <MatchBody key={view.id} view={view} onToast={showToast} />
      )}
      <Toast message={toast} onHide={() => setToast(null)} />
    </>
  );
};

export default ArenaMatchScreen;
