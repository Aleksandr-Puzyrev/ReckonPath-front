import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { levelOfMap } from "@entities/arena-map";
import type { ArenaMap } from "@entities/arena-map";
import { levelOfBoard } from "@entities/match";
import type { MatchView } from "@entities/match";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";
import { BoardMapPreview } from "@widgets/board";

import EditorIcon from "@assets/icons/levels/editor.svg";
import RestartIcon from "@assets/icons/play/restart.svg";

import PrepareRing from "./prepare-ring";
import { styles } from "./prepare-styles";
import SourceTile from "./source-tile";

interface IPrepareView {
  view: MatchView;
  activeMap: ArenaMap | null;
  totalSeconds: number;
  isPending: boolean;
  onSaved: (mapId: string) => void;
  onRandom: () => void;
  onDraw: () => void;
  onReady: () => void;
  onSurrender: () => void;
}

const PrepareView = ({
  view,
  activeMap,
  totalSeconds,
  isPending,
  onSaved,
  onRandom,
  onDraw,
  onReady,
  onSurrender,
}: IPrepareView) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { me, rival, myMap } = view;
  const canChoose = !me.ready && !isPending;
  const iconSize = theme.sizes.icon.l;
  // The match reports one pending request, so the view remembers which button sent it (матч сообщает об одном идущем запросе, поэтому экран помнит, какая кнопка его отправила).
  const [pressed, setPressed] = useState<"saved" | "random" | "ready" | null>(null);
  const isLoadingOf = (action: "saved" | "random" | "ready") => isPending && pressed === action;

  return (
    <ScrollView contentContainerStyle={styles.prepare} testID="prepare">
      <View style={styles.top}>
        <Text variant="title.l" accessibilityRole="header" style={styles.title}>
          {t("prepare.title")}
        </Text>
        <PrepareRing deadline={view.deadline} totalSeconds={totalSeconds} />
      </View>
      {myMap === undefined ? null : (
        <View style={styles.mapCard}>
          <Text variant="caption" style={styles.mapLabel}>
            {t("search.myMap")}
          </Text>
          <BoardMapPreview
            testID="prepare-map"
            level={levelOfBoard(myMap)}
            taps={[]}
            size={theme.sizes.arena.detailsMap}
          />
          {view.mapSeenByRival === true ? (
            <Text
              variant="body.s"
              style={[styles.secondary, styles.centered]}
              testID="prepare-seen"
            >
              {t("prepare.seen")}
            </Text>
          ) : null}
        </View>
      )}
      <View style={styles.sources}>
        <SourceTile
          testID="prepare-saved"
          label={t("prepare.saved")}
          visual={
            activeMap === null ? null : (
              <BoardMapPreview
                level={levelOfMap(activeMap.map)}
                taps={[]}
                size={theme.sizes.arena.switchMap}
              />
            )
          }
          isDisabled={!canChoose || activeMap === null}
          isLoading={isLoadingOf("saved")}
          onPress={() => {
            if (activeMap === null) return;
            setPressed("saved");
            onSaved(activeMap.id);
          }}
        />
        <SourceTile
          testID="prepare-random"
          label={t("prepare.random")}
          visual={
            <RestartIcon width={iconSize} height={iconSize} color={theme.colors.text.secondary} />
          }
          isDisabled={!canChoose}
          isLoading={isLoadingOf("random")}
          onPress={() => {
            setPressed("random");
            onRandom();
          }}
        />
        <SourceTile
          testID="prepare-draw"
          label={t("prepare.draw")}
          visual={
            <EditorIcon width={iconSize} height={iconSize} color={theme.colors.text.secondary} />
          }
          isDisabled={!canChoose}
          isLoading={false}
          onPress={onDraw}
        />
      </View>
      <Text variant="caption" style={[styles.secondary, styles.centered]}>
        {t("prepare.auto")}
      </Text>
      <View style={styles.spacer} />
      <View style={styles.actions}>
        {rival.ready ? (
          <Text variant="body.s" style={styles.centered} testID="prepare-rival-ready">
            {t("prepare.rivalReady")}
          </Text>
        ) : null}
        <Button
          testID="prepare-ready"
          label={me.ready ? t("prepare.waiting") : t("prepare.ready")}
          variant="primary"
          size="l"
          isDisabled={!canChoose}
          isLoading={isLoadingOf("ready")}
          onPress={() => {
            setPressed("ready");
            onReady();
          }}
        />
        <Button
          testID="prepare-surrender"
          label={t("match.surrender.action")}
          variant="ghost"
          onPress={onSurrender}
        />
      </View>
    </ScrollView>
  );
};

export default PrepareView;
