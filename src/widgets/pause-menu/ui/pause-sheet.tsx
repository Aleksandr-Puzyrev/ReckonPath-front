import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { useSettingsStore } from "@entities/settings";
import { Button } from "@shared/ui/button";
import { Sheet } from "@shared/ui/sheet";
import { SwitchRow } from "@shared/ui/switch-row";
import { Text } from "@shared/ui/text";

import { styles } from "./pause-sheet-styles";

interface IPauseSheet {
  isOpen: boolean;
  onResume: () => void;
  onRestart: () => void;
  onRules: () => void;
  onExit: () => void;
}

const PauseSheet = ({ isOpen, onResume, onRestart, onRules, onExit }: IPauseSheet) => {
  const { t } = useTranslation();
  const isSoundOn = useSettingsStore((state) => state.volume.sound > 0);
  const isMusicOn = useSettingsStore((state) => state.volume.music > 0);
  const { toggleVolume } = useSettingsStore.getState();

  return (
    <Sheet isOpen={isOpen} onDismiss={onResume} isFullWindow>
      <View style={styles.head}>
        <Text variant="display.m" accessibilityRole="header">
          {t("play.pause.title")}
        </Text>
        <Text variant="caption" style={styles.secondary}>
          {t("play.pause.saved")}
        </Text>
      </View>
      <Button
        label={t("play.pause.resume").toLocaleUpperCase()}
        onPress={onResume}
        variant="primary"
        size="l"
      />
      <View style={styles.row}>
        <View style={styles.cell}>
          <Button label={t("play.pause.restart")} onPress={onRestart} />
        </View>
        <View style={styles.cell}>
          <Button testID="pause-rules" label={t("play.pause.rules")} onPress={onRules} />
        </View>
      </View>
      {/* TODO: play sound and music by these toggles once the assets exist */}
      <View style={styles.switches}>
        <SwitchRow
          testID="sound"
          label={t("play.pause.sound")}
          isOn={isSoundOn}
          onToggle={() => toggleVolume("sound")}
        />
        <SwitchRow
          testID="music"
          label={t("play.pause.music")}
          isOn={isMusicOn}
          onToggle={() => toggleVolume("music")}
        />
      </View>
      <Pressable
        testID="pause-exit"
        accessibilityRole="button"
        onPress={onExit}
        style={({ pressed }) => [styles.leave, pressed ? styles.pressed : null]}
      >
        <Text variant="button.m" style={styles.secondary}>
          {t("play.pause.leave")}
        </Text>
      </Pressable>
    </Sheet>
  );
};

export default PauseSheet;
