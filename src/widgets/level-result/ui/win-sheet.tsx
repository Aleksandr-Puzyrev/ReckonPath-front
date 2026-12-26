import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { CampaignGameResult } from "@entities/level";
import { Button } from "@shared/ui/button";
import { Sheet } from "@shared/ui/sheet";
import { StarRating } from "@shared/ui/star-rating";
import { Text } from "@shared/ui/text";

import ResultLink from "./result-link";
import TutorialWinSheet from "./tutorial-win-sheet";
import WinRewards from "./win-rewards";
import { styles } from "./win-sheet-styles";
import WinStats from "./win-stats";

interface IWinSheet {
  isOpen: boolean;
  levelNumber: number;
  result: CampaignGameResult;
  limit: number | null;
  isContinued: boolean;
  isTutorial: boolean;
  onNext: () => void;
  onAgain: () => void;
  onExit: () => void;
}

const WinSheet = ({
  isOpen,
  levelNumber,
  result,
  limit,
  isContinued,
  isTutorial,
  onNext,
  onAgain,
  onExit,
}: IWinSheet) => {
  const { t, i18n } = useTranslation();
  const { stars, moves } = result;
  if (isTutorial) {
    return <TutorialWinSheet isOpen={isOpen} stars={stars} onNext={onNext} onExit={onExit} />;
  }

  return (
    <Sheet isOpen={isOpen} onDismiss={onExit} isDismissible={false} isFullWindow>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text variant="eyebrow" style={styles.eyebrow}>
            {t("result.win.eyebrow", { n: levelNumber })}
          </Text>
          <Text variant="display.m">{t("result.win.title")}</Text>
        </View>
        <StarRating
          stars={stars}
          size="l"
          accessibilityLabel={t("result.stars", { count: stars })}
        />
      </View>
      {result.newRecord ? (
        <View style={styles.record}>
          <Text variant="eyebrow" style={styles.recordText}>
            {t("result.win.record").toLocaleUpperCase(i18n.language)}
          </Text>
        </View>
      ) : null}
      <WinStats
        moves={moves}
        limit={limit}
        best={result.bestMoves ?? moves}
        coins={result.reward}
      />
      <WinRewards xp={result.xp} gems={result.worldGems ?? 0} />
      {isContinued ? (
        <Text variant="body.s" style={styles.secondary}>
          {t("result.win.continued")}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <View style={styles.again}>
          <Button testID="win-again" label={t("result.win.again")} onPress={onAgain} size="l" />
        </View>
        {result.nextLevel === undefined ? null : (
          <View style={styles.next}>
            <Button
              testID="win-next"
              label={t("result.win.next").toLocaleUpperCase(i18n.language)}
              onPress={onNext}
              variant="primary"
              size="l"
            />
          </View>
        )}
      </View>
      <View style={styles.link}>
        <ResultLink testID="win-exit" label={t("play.pause.exit")} onPress={onExit} />
      </View>
    </Sheet>
  );
};

export default WinSheet;
