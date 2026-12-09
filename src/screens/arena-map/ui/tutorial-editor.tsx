import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Button } from "@shared/ui/button";
import { Screen } from "@shared/ui/screen";
import { Text } from "@shared/ui/text";
import { StatusLine, ToolTile } from "@widgets/editor-kit";

import InfoIcon from "@assets/icons/play/info.svg";

import { TUTORIAL_TOOLS } from "../model/editor-tutorial";
import type { ReadyMapEditor } from "../model/use-map-editor";

import { styles } from "./arena-map-styles";
import EditorBoard from "./editor-board";
import FormatChip from "./format-chip";
import TutorialStep from "./tutorial-step";

interface ITutorialEditor {
  editor: ReadyMapEditor;
  canSave: boolean;
}

const TutorialEditor = ({ editor, canSave }: ITutorialEditor) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { session, format, counts, limits } = editor;
  const steps = [
    { key: "targets", label: t("map.tutorial.stepTarget"), n: counts.targets, max: limits.targets },
    { key: "bombs", label: t("map.tutorial.stepBomb"), n: counts.bombs, max: limits.bombs },
  ];

  const countOf = (tool: (typeof TUTORIAL_TOOLS)[number]) => {
    if (tool === "erase") return null;
    return tool === "target" ? counts.targets : counts.bombs;
  };
  const maxOf = (tool: (typeof TUTORIAL_TOOLS)[number]) => {
    if (tool === "erase") return null;
    return tool === "target" ? limits.targets : limits.bombs;
  };

  return (
    <Screen style={styles.tutorialScreen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.tutorialHeader}>
          <Text variant="title.m" accessibilityRole="header" style={styles.hint} numberOfLines={1}>
            {session.name}
          </Text>
          <FormatChip
            label={[`${format.rows}×${format.cols}`, editor.leagueLabel]
              .filter((part) => part !== "")
              .join(" · ")}
          />
        </View>
        <View style={styles.tutorialSteps}>
          <Text variant="eyebrow" style={styles.link}>
            {t("map.tutorial.subtitle")}
          </Text>
          {steps.map((step) => (
            <TutorialStep key={step.key} label={step.label} count={step.n} max={step.max} />
          ))}
        </View>
        <EditorBoard editor={editor} />
        {editor.tutorialHintKey === null ? (
          <StatusLine text={editor.statusText} isValid={editor.status.kind === "valid"} />
        ) : (
          <View style={styles.tutorialHint} testID="editor-status" accessibilityLiveRegion="polite">
            <InfoIcon
              width={theme.sizes.icon.s}
              height={theme.sizes.icon.s}
              color={theme.colors.accent.cyan}
            />
            <Text variant="button.s" style={styles.hint}>
              {t(editor.tutorialHintKey)}
            </Text>
          </View>
        )}
        <View style={styles.palette}>
          {TUTORIAL_TOOLS.map((tool) => (
            <View key={tool} style={styles.tutorialTool}>
              <ToolTile
                tool={tool}
                label={t(`map.tools.${tool}`)}
                count={countOf(tool)}
                max={maxOf(tool)}
                isSelected={editor.tool === tool}
                isDisabled={false}
                flashKey={editor.flash.tool === tool ? editor.flash.key : 0}
                onPress={() => editor.handleToolSelect(tool)}
              />
            </View>
          ))}
        </View>
        <View style={styles.spacer} />
        <Button
          testID="tutorial-save"
          label={t("map.save").toLocaleUpperCase()}
          variant="primary"
          size="l"
          isDisabled={!canSave || editor.status.kind !== "valid"}
          isLoading={editor.isSaving}
          onPress={editor.handleSave}
        />
      </ScrollView>
    </Screen>
  );
};

export default TutorialEditor;
