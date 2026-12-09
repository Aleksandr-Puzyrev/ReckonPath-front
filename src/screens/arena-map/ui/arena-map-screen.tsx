import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, ScrollView, View } from "react-native";

import { NEW_MAP_ID } from "@entities/arena-map";
import { PrepareTimer } from "@entities/match";
import { Screen } from "@shared/ui/screen";
import { Text } from "@shared/ui/text";
import { Toast } from "@shared/ui/toast";
import type { ToastMessage } from "@shared/ui/toast";
import { EditorHeader, StatusLine } from "@widgets/editor-kit";

import { checkedStatusOf } from "../model/checked-status";
import { useMapEditor } from "../model/use-map-editor";

import { styles } from "./arena-map-styles";
import EditorBoard from "./editor-board";
import EditorDialogs from "./editor-dialogs";
import EditorFooter from "./editor-footer";
import EditorStatus from "./editor-status";
import FormatChip from "./format-chip";
import ToolPalette from "./tool-palette";
import TutorialEditor from "./tutorial-editor";

const ArenaMapScreen = () => {
  const { t } = useTranslation();
  const { id = NEW_MAP_ID, matchId } = useLocalSearchParams<{ id: string; matchId?: string }>();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const showToast = (text: string) => setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  const editor = useMapEditor(id, matchId ?? null, showToast);
  const onBack = editor.isReady ? editor.handleBack : null;

  useEffect(() => {
    if (onBack === null) return undefined;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);

  if (!editor.isReady) {
    return (
      <EditorStatus
        isPending={editor.isPending}
        isFailed={editor.isFailed}
        onRetry={editor.handleRetry}
        onLeave={editor.handleLeave}
      />
    );
  }

  const { session, format, check } = editor;
  const canSave = editor.isOnline && !editor.isSaving;
  if (editor.isTutorial) {
    return (
      <>
        <TutorialEditor editor={editor} canSave={canSave} />
        <Toast message={toast} onHide={() => setToast(null)} />
      </>
    );
  }

  return (
    <Screen style={styles.screen}>
      <View style={styles.top}>
        <EditorHeader
          name={session.name}
          canUndo={session.past.length > 0}
          canRedo={session.future.length > 0}
          canSave={canSave}
          isSaving={editor.isSaving}
          onBack={editor.handleBack}
          onRename={editor.handleRenameOpen}
          onUndo={editor.handleUndo}
          onRedo={editor.handleRedo}
          onSave={editor.handleSave}
        />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {editor.prepareDeadline === null ? null : (
          <PrepareTimer deadline={editor.prepareDeadline} />
        )}
        <View style={styles.hintRow}>
          <FormatChip
            label={[`${format.rows}×${format.cols}`, editor.leagueLabel]
              .filter((part) => part !== "")
              .join(" · ")}
          />
          <Text variant="caption" style={[styles.secondary, styles.hint]} numberOfLines={1}>
            {t(`map.hints.${editor.tool}`)}
          </Text>
          <Text
            variant="button.s"
            style={styles.link}
            accessibilityRole="button"
            onPress={editor.handleClear}
            testID="editor-clear"
          >
            {t("map.clear")}
          </Text>
        </View>
        <View>
          <EditorBoard editor={editor} />
          {check.check === null || check.isDone ? null : (
            <View style={styles.checkChip} testID="editor-check">
              <View style={styles.checkDot} />
              <Text variant="caption">{t("map.checking", { n: check.taps.length })}</Text>
            </View>
          )}
        </View>
        <StatusLine
          text={checkedStatusOf(editor.status, check, format.targets, t) ?? editor.statusText}
          isValid={editor.status.kind === "valid"}
        />
        <ToolPalette
          tool={editor.tool}
          counts={editor.counts}
          limits={editor.limits}
          flash={editor.flash}
          isRandomDisabled={editor.isRandomPending}
          onSelect={editor.handleToolSelect}
          onRandom={editor.handleRandom}
        />
        <EditorFooter
          isValid={editor.status.kind === "valid"}
          isOnline={editor.isOnline}
          canSave={canSave}
          isChecking={editor.isChecking}
          isSaving={editor.isSaving}
          onCheck={editor.handleCheck}
          onSave={editor.handleSave}
        />
      </ScrollView>
      <EditorDialogs
        dialog={editor.dialog}
        name={session.name}
        onRandomConfirm={editor.handleRandomConfirm}
        onExitSave={editor.handleExitSave}
        onExitDiscard={editor.handleExitDiscard}
        onRename={editor.handleRename}
        onClose={editor.handleDialogClose}
      />
      <Toast message={toast} onHide={() => setToast(null)} />
    </Screen>
  );
};

export default ArenaMapScreen;
