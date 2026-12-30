import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useConfigNumber } from "@entities/app-config";
import type { MatchView } from "@entities/match";
import { Text } from "@shared/ui/text";
import { stepLabelOf } from "@widgets/arena-hero";
import { BoardMapPreview, BoardRemote } from "@widgets/board";

import MineIcon from "@assets/icons/play/mine.svg";

import { bannerTextOf } from "../model/banner-text";
import { rivalLineOf } from "../model/rival-line";
import { useArenaMatch } from "../model/use-arena-match";
import type { useMatchActions } from "../model/use-match-actions";
import type { useMatchEmotes } from "../model/use-match-emotes";

import { styles } from "./arena-match-styles";
import EmotePicker from "./emote-picker";
import MatchControls from "./match-controls";
import SignalDots from "./signal-dots";
import TimedPlayerBar from "./timed-player-bar";
import TurnBanner from "./turn-banner";

interface IPlayView {
  view: MatchView;
  actions: ReturnType<typeof useMatchActions>;
  emotes: ReturnType<typeof useMatchEmotes>;
  onMenu: () => void;
}

const MS_PER_SECOND = 1000;
const MAX_TURNS_KEY = "arena.maxTurns";

const PlayView = ({ view, actions, emotes, onMenu }: IPlayView) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const [boardSize, setBoardSize] = useState(0);
  const maxTurns = useConfigNumber(MAX_TURNS_KEY, 0);
  const game = useArenaMatch(view, actions);
  const { me, rival, format } = view;
  const isMap = view.kind === "map";
  const isTraining = view.kind === "training";
  const turnMs = format.moveSeconds * MS_PER_SECOND;
  const gameMs = Date.parse(view.deadline) - Date.parse(view.startsAt ?? view.serverTime);
  const rivalDescription =
    rival.bot === true
      ? t("vs.bot")
      : rivalLineOf(rival.trophies, rival.look.title?.title, i18n.language);
  const firstTurnHint = me.moves === 0 ? "arenaTraining.tap" : "arenaTraining.turns";
  const trainingHint =
    view.last?.kind === "bomb" && view.last.by === "me" ? "arenaTraining.bomb" : firstTurnHint;
  const handleLayout = ({ nativeEvent }: LayoutChangeEvent) =>
    setBoardSize(Math.min(nativeEvent.layout.width, nativeEvent.layout.height));

  return (
    <>
      <View style={styles.card}>
        <View style={styles.flex}>
          <TimedPlayerBar
            side="opponent"
            nickname={rival.name}
            look={rival.look}
            emote={
              emotes.rivalEmote === null
                ? undefined
                : t(`match.emotes.phrases.${emotes.rivalEmote}`)
            }
            title={rival.bot === true ? rival.name : `${rival.name} · ${stepLabelOf(rival.league)}`}
            status={
              <>
                <Text
                  variant="caption"
                  style={styles.secondary}
                  numberOfLines={rival.bot === true || isTraining ? 2 : 1}
                >
                  {isTraining ? t("arenaTraining.subtitle") : rivalDescription}
                </Text>
                <SignalDots found={rival.found} total={format.targets} />
              </>
            }
            deadline={!isMap && view.turn === "rival" ? view.deadline : undefined}
            totalMs={turnMs}
          />
        </View>
        {game.myLevel === null ? null : (
          <View style={[styles.myMap, view.turn === "rival" && !isMap && styles.myMapActive]}>
            <BoardMapPreview
              testID="match-my-map"
              level={game.myLevel}
              taps={game.myMapTaps}
              size={theme.sizes.arena.myMap}
            />
            <Text variant="caption" style={styles.myMapLabel}>
              {t("match.yourMap")}
            </Text>
          </View>
        )}
      </View>
      <TurnBanner text={bannerTextOf(view, t)} isMine={game.isMyTurn} />
      {isTraining && (
        <Text variant="body.s" style={styles.turnLine} accessibilityLiveRegion="polite">
          {t(trainingHint)}
        </Text>
      )}
      {view.rivalOnline === false ? (
        <Text
          variant="caption"
          style={styles.turnLine}
          testID="rival-offline"
          accessibilityLiveRegion="polite"
        >
          {t("match.oppReconnecting")}
        </Text>
      ) : null}
      <View testID="match-board-area" style={styles.boardArea} onLayout={handleLayout}>
        {game.layout === null || boardSize === 0 ? null : (
          <BoardRemote
            layout={game.layout}
            size={boardSize}
            fx={game.fx}
            taps={game.taps}
            flags={game.flags}
            pendingCell={game.pendingCell}
            isDimmed={game.isDimmed}
            ownerSkins={game.ownerSkins}
            hasEquippedEffects
            onCellPress={game.handleCellPress}
            onCellLongPress={game.handleCellLongPress}
          />
        )}
      </View>
      {isMap || isTraining || maxTurns === 0 ? null : (
        <Text variant="caption" style={styles.turnLine}>
          {t("match.turn", { n: me.moves + rival.moves, max: maxTurns })}
        </Text>
      )}
      <View style={styles.card}>
        <TimedPlayerBar
          side="me"
          nickname={me.name}
          look={me.look}
          emote={emotes.myEmote === null ? undefined : t(`match.emotes.phrases.${emotes.myEmote}`)}
          title={`${t("match.you")} · ${stepLabelOf(me.league)}`}
          status={
            <Text variant="caption" style={styles.secondary}>
              {isMap
                ? [
                    t("match.myFound", { found: me.found, total: format.targets }),
                    t("async.bomb"),
                  ].join(" · ")
                : t("match.myFound", { found: me.found, total: format.targets })}
            </Text>
          }
          aside={
            isMap ? undefined : (
              <View style={styles.bombs} testID="match-bombs">
                <MineIcon
                  width={theme.sizes.icon.s}
                  height={theme.sizes.icon.s}
                  color={theme.colors.player.opponent}
                />
                <Text variant="button.s">
                  {t("match.bombs", { count: view.rivalMap?.bombs ?? 0 })}
                </Text>
              </View>
            )
          }
          deadline={isMap || view.turn === "me" ? view.deadline : undefined}
          totalMs={isMap ? gameMs : turnMs}
        />
      </View>
      <MatchControls
        isFlagMode={game.isFlagMode}
        onFlag={game.handleFlagMode}
        onMenu={onMenu}
        onEmotes={emotes.isAvailable ? emotes.togglePicker : undefined}
        isPickerOpen={emotes.isPickerOpen}
      />
      {emotes.isPickerOpen && (
        <EmotePicker
          isCoolingDown={emotes.isCoolingDown}
          isMuted={emotes.isMuted}
          onSelect={emotes.sendEmote}
          onMute={emotes.toggleMute}
        />
      )}
    </>
  );
};

export default PlayView;
