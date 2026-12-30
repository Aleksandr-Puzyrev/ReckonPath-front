import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { levelOfMap } from "@entities/arena-map";
import type { ArenaMap } from "@entities/arena-map";
import type { QueueView } from "@entities/match";
import { formatDuration } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { IconButton } from "@shared/ui/icon-button";
import { Text } from "@shared/ui/text";
import { BoardMapPreview } from "@widgets/board";
import { PlayerTile } from "@widgets/player-tile";

import ChevronLeftIcon from "@assets/icons/levels/chevron-left.svg";

import { styles } from "./arena-search-styles";
import Radar from "./radar";

interface ISearchingView {
  nickname: string;
  queue: QueueView | null;
  activeMap: ArenaMap | null;
  waitedMs: number;
  botSeconds: number;
  isLocked: boolean;
  isBotDue: boolean;
  canPlayMap: boolean;
  isLeaving: boolean;
  onVsMap: () => void;
  onCancel: () => void;
}

const SearchingView = ({
  nickname,
  queue,
  activeMap,
  waitedMs,
  botSeconds,
  isLocked,
  isBotDue,
  canPlayMap,
  isLeaving,
  onVsMap,
  onCancel,
}: ISearchingView) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const iconSize = theme.sizes.iconButton.icon;

  return (
    <View style={styles.view}>
      <View style={styles.top}>
        <IconButton
          testID="search-back"
          accessibilityLabel={t("common.back")}
          isDisabled={isLeaving}
          onPress={onCancel}
          icon={
            <ChevronLeftIcon width={iconSize} height={iconSize} color={theme.colors.text.primary} />
          }
        />
        <Text variant="title.m" accessibilityRole="header" style={styles.header}>
          {t("search.header")}
        </Text>
        <View style={styles.side} />
      </View>
      <ScrollView
        testID="search-body"
        style={styles.scroll}
        contentContainerStyle={styles.body}
        alwaysBounceVertical={false}
      >
        <Radar isLocked={isLocked}>
          <PlayerTile name={nickname} side="me" size="profile" />
        </Radar>
        <View style={styles.texts}>
          <Text
            variant="display.m"
            style={styles.centered}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLiveRegion="polite"
          >
            {isLocked ? t("search.locked") : t("search.title")}
          </Text>
          {isBotDue ? (
            <Text variant="body.s" style={[styles.secondary, styles.centered]}>
              {t("search.lockedNote", { sec: botSeconds })}
            </Text>
          ) : null}
          {!isLocked && queue !== null ? (
            <Text variant="body.s" style={[styles.secondary, styles.centered]} testID="search-line">
              {t("search.line", {
                time: formatDuration(waitedMs),
                size: `${queue.format.rows}×${queue.format.cols}`,
                league: queue.format.leagueTitle.toUpperCase(),
                count: queue.format.targets,
              })}
            </Text>
          ) : null}
        </View>
        {activeMap === null ? null : (
          <View style={styles.mapCard}>
            <BoardMapPreview
              level={levelOfMap(activeMap.map)}
              taps={[]}
              size={theme.sizes.arena.switchMap}
            />
            <View style={styles.mapTexts}>
              <Text variant="caption" style={styles.secondary}>
                {t("search.myMap")}
              </Text>
              <Text variant="title.s" numberOfLines={1}>
                {activeMap.name}
              </Text>
              {activeMap.botMoves === null ? null : (
                <Text variant="caption" style={styles.secondary}>
                  {t("arena.botEstimate", { count: activeMap.botMoves })}
                </Text>
              )}
            </View>
          </View>
        )}
      </ScrollView>
      <View style={styles.actions}>
        {canPlayMap && !isLocked ? (
          <Button
            testID="search-vs-map"
            label={t("search.vsMap")}
            variant="primary"
            size="l"
            onPress={onVsMap}
          />
        ) : null}
        <Button
          testID="search-cancel"
          label={t("common.cancel")}
          variant="ghost"
          isDisabled={isLeaving}
          isLoading={isLeaving}
          onPress={onCancel}
        />
      </View>
    </View>
  );
};

export default SearchingView;
