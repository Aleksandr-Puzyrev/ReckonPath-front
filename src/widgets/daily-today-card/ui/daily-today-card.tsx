import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { dayResultOf } from "@entities/daily";
import { publicBoardElements } from "@entities/level";
import type { DailyDay } from "@entities/daily";
import { Button } from "@shared/ui/button";
import { StarRating } from "@shared/ui/star-rating";
import { Text } from "@shared/ui/text";

import { styles } from "./daily-today-card-styles";

interface IDailyTodayCard {
  day: DailyDay;
  preview: ReactNode;
  onPlay: () => void;
  onReplay: () => void;
}

const NO_LIMIT = 0;

const DailyTodayCard = ({ day, preview, onPlay, onReplay }: IDailyTodayCard) => {
  const { t, i18n } = useTranslation();
  const result = dayResultOf(day);
  const [rows, cols] = day.size ?? [];
  const { board } = day;
  const sizeLine =
    rows === undefined || cols === undefined
      ? null
      : [
          t("levels.size", { rows, cols }),
          board === undefined ? null : t("home.targets", { count: board.targets }),
        ]
          .filter(Boolean)
          .join(" · ");
  const elementsLine =
    board === undefined
      ? ""
      : publicBoardElements(board)
          .map(({ element, count }) => t(`levels.element.${element}`, { count }))
          .join(", ");
  const [three] = board?.stars ?? [];
  const limitLine =
    board === undefined || board.limit === NO_LIMIT || three === undefined
      ? null
      : t("daily.limitLine", { moves: t("levels.sheet.moves", { count: board.limit }), three });

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        {preview}
        <View style={styles.details}>
          <Text variant="eyebrow" style={styles.secondary}>
            {t("daily.today")}
          </Text>
          {day.title === undefined || day.title === "" ? null : (
            <Text variant="body.s" style={styles.secondary}>
              {day.title}
            </Text>
          )}
          {sizeLine === null ? null : <Text variant="title.s">{sizeLine}</Text>}
          {elementsLine === "" ? null : (
            <Text variant="body.s" style={styles.secondary}>
              {elementsLine}
            </Text>
          )}
          {limitLine === null ? null : (
            <Text variant="body.s" style={styles.secondary}>
              {limitLine}
            </Text>
          )}
        </View>
      </View>
      {result === null ? null : (
        <View style={styles.played} testID="daily-won">
          <View style={styles.playedText}>
            <Text variant="title.s">
              {t("daily.doneNoRank", { moves: t("daily.moves", { count: result.moves }) })}
            </Text>
            {result.place === null ? null : (
              <Text variant="body.s" style={styles.secondary}>
                {t("daily.place", { rank: result.place.rank, total: result.place.total })}
              </Text>
            )}
          </View>
          <StarRating
            stars={result.stars}
            accessibilityLabel={t("result.stars", { count: result.stars })}
          />
        </View>
      )}
      {result === null ? (
        <Button
          testID="daily-play"
          label={t(day.status === "play" ? "home.continue" : "home.play").toLocaleUpperCase(
            i18n.language,
          )}
          onPress={onPlay}
          variant="primary"
          size="l"
        />
      ) : (
        <Button
          testID="daily-replay"
          label={t("daily.replay")}
          onPress={onReplay}
          variant="secondary"
          size="m"
        />
      )}
    </View>
  );
};

export default DailyTodayCard;
