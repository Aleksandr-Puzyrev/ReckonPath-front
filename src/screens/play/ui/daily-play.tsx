import { useIsFocused } from "expo-router";
import { useTranslation } from "react-i18next";

import { TargetReward } from "@features/reward-chest";
import { rewardAttemptAdsProvider } from "@shared/ads";
import type { DailyGame, DayPlace } from "@entities/daily";
import { formatDayMonth } from "@shared/lib";
import { Dialog } from "@shared/ui/dialog";
import { Screen } from "@shared/ui/screen";
import { Toast } from "@shared/ui/toast";
import { DailyResultSheet } from "@widgets/daily-result";
import { LoseSheet } from "@widgets/level-result";
import { PauseSheet } from "@widgets/pause-menu";

import { useDailyPlay } from "../model/use-daily-play";

import DailyAttempt from "./daily-attempt";
import PlayField from "./play-field";
import PlayGuides from "./play-guides";
import { styles } from "./play-screen-styles";
import RetryBar from "./retry-bar";

interface IDailyPlay {
  game: DailyGame;
  place: DayPlace | null;
  onRestart: () => void;
}

const DailyPlay = ({ game, place, onRestart }: IDailyPlay) => {
  const { t, i18n } = useTranslation();
  const play = useDailyPlay({ game, onRestart });
  const { view, guides, overlay } = play;
  const isFocused = useIsFocused();

  return (
    <Screen style={styles.screen}>
      <PlayField
        title={t("daily.title")}
        eyebrow={formatDayMonth(game.date, i18n.language)}
        view={view}
        flags={play.flags}
        fx={play.fx}
        guides={guides}
        isFlagMode={play.isFlagMode}
        isDeclined={false}
        notice={
          play.isTapFailed ? (
            <RetryBar isPending={play.isTapPending} onRetry={play.handleRetryTap} />
          ) : (
            <DailyAttempt attempt={game.attempt} isPractice={game.practice === true} />
          )
        }
        onPause={play.handlePause}
        onRestartRequest={play.handleRestartRequest}
        onRestart={play.handleRestart}
        onExit={play.handleExit}
        onTutorialSkip={play.handleExit}
        onCellPress={play.handleCellPress}
        onCellLongPress={play.handleCellLongPress}
        onToggleFlagMode={play.handleToggleFlagMode}
      />
      {/* Sheets and dialogs are drawn above every screen, so a covered level removes them; a sheet that is only closed before it has opened never opens again (шторки и диалоги рисуются поверх всех экранов, поэтому закрытый другим экраном уровень их убирает; лист, который лишь закрыли до открытия, больше не откроется). */}
      {isFocused ? (
        <>
          <PauseSheet
            isOpen={overlay === "pause"}
            onResume={play.handleResume}
            onRestart={play.handleRestartRequest}
            onRules={play.handleRules}
            onExit={play.handleExit}
          />
          {game.result === undefined || game.status !== "won" ? null : (
            <DailyResultSheet
              isOpen={overlay === "win"}
              result={game.result}
              limit={view.moveLimit}
              place={place}
              isPractice={game.practice === true}
              onHome={play.handleHome}
            />
          )}
          <LoseSheet
            isOpen={overlay === "lose"}
            isBombLoss={play.isBombLoss}
            found={view.foundCount}
            total={view.targetCount}
            continueOptions={
              rewardAttemptAdsProvider &&
              overlay === "lose" &&
              !game.practice &&
              !play.isBombLoss &&
              game.limit > 0 &&
              game.moves >= game.limit ? (
                <TargetReward
                  key={game.id}
                  purpose="daily_extra_moves"
                  id={game.id}
                  onContinued={play.handleContinued}
                />
              ) : null
            }
            onRestart={play.handleRestart}
            onDecline={play.handleExit}
            onExit={play.handleExit}
          />
          <Dialog
            isOpen={overlay === "restartConfirm"}
            title={t("play.restartConfirm")}
            onCancel={play.handleResume}
            actions={[
              { label: t("common.cancel"), variant: "secondary", onPress: play.handleResume },
              { label: t("play.restartAction"), variant: "danger", onPress: play.handleRestart },
            ]}
          />
          <PlayGuides fog={view.rules.fog} guides={guides} />
        </>
      ) : null}
      <Toast message={play.toast} onHide={play.handleToastHide} />
    </Screen>
  );
};

export default DailyPlay;
