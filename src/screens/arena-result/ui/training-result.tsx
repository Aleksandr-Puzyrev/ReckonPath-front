import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";

import { arenaKeys, markRulesSeenMutationOptions, useArenaQuery } from "@entities/arena";
import { TUTORIAL_MAP_ID } from "@entities/arena-map";
import { useMatchStore } from "@entities/match";
import type { MatchResultView } from "@entities/match";
import { useSeenGuides } from "@features/mark-guides-seen";
import { errorMessageKey } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Screen } from "@shared/ui/screen";

import { styles } from "./arena-result-styles";
import ResultTitle from "./result-title";

interface ITrainingResult {
  outcome: MatchResultView["outcome"];
  onError: (message: string) => void;
}

const TrainingResult = ({ outcome, onError }: ITrainingResult) => {
  const { t } = useTranslation();
  const client = useQueryClient();
  const arena = useArenaQuery();
  const seen = useSeenGuides();
  const hasMap = arena.data?.activeMap !== undefined || seen.isArenaEditorSeen;
  const finish = useMutation({
    ...markRulesSeenMutationOptions(),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: arenaKeys.all });
      useMatchStore.getState().reset();
      if (hasMap) router.back();
      else router.replace({ pathname: "/arena/map/[id]", params: { id: TUTORIAL_MAP_ID } });
    },
    onError: (error) => onError(t(errorMessageKey(error))),
  });

  return (
    <Screen style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <ResultTitle outcome={outcome} title={t(`arenaTraining.result.${outcome}`)} />
        <Button
          testID="training-next"
          label={t(hasMap ? "search.toArena" : "arenaTraining.toEditor")}
          variant="primary"
          size="l"
          isLoading={finish.isPending}
          onPress={() => finish.mutate()}
        />
      </ScrollView>
    </Screen>
  );
};

export default TrainingResult;
