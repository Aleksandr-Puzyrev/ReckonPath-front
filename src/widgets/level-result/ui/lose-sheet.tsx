import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@shared/ui/button";
import { Sheet } from "@shared/ui/sheet";
import { Text } from "@shared/ui/text";

import { styles } from "./lose-sheet-styles";
import ResultLink from "./result-link";

interface ILoseSheet {
  isOpen: boolean;
  isBombLoss: boolean;
  found: number;
  total: number;
  continueOptions: ReactNode;
  onRestart: () => void;
  onDecline: () => void;
  onExit: () => void;
}

const LoseSheet = ({
  isOpen,
  isBombLoss,
  found,
  total,
  continueOptions,
  onRestart,
  onDecline,
  onExit,
}: ILoseSheet) => {
  const { t } = useTranslation();
  const canContinue = continueOptions !== null;

  return (
    <Sheet isOpen={isOpen} onDismiss={onDecline} isDismissible={false} isFullWindow>
      <View style={styles.heading}>
        <Text variant="display.m">
          {t(isBombLoss ? "result.lose.bombTitle" : "result.lose.title")}
        </Text>
        <Text variant="body.m" style={styles.secondary}>
          {t("result.lose.found", { found, total })}
        </Text>
      </View>
      {continueOptions}
      <Button testID="lose-restart" label={t("play.pause.restart")} onPress={onRestart} />
      <View style={canContinue ? styles.links : styles.single}>
        <ResultLink testID="lose-exit" label={t("play.pause.exit")} onPress={onExit} />
        {canContinue ? (
          <ResultLink testID="lose-decline" label={t("result.lose.decline")} onPress={onDecline} />
        ) : null}
      </View>
    </Sheet>
  );
};

export default LoseSheet;
