import { Image } from "expo-image";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { formatDropLeft } from "@entities/item";
import type { components } from "@shared/api";
import { formatDateTime, formatNumber } from "@shared/lib";
import { Gradient } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";
import { accentOf } from "@widgets/live-event";

import { styles } from "./event-styles";

interface IEventHero {
  event: Pick<
    components["schemas"]["CompetitiveEvent"],
    "title" | "description" | "status" | "startsAt" | "endsAt" | "accent" | "coverUrl"
  >;
  now: number;
  code?: string;
  progress?: components["schemas"]["EventSummary"]["progress"];
  compact?: boolean;
  children?: ReactNode;
}

const EventHero = ({ event, now, code, progress, compact, children }: IEventHero) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const scheduled = event.status === "scheduled";
  const left = Date.parse(event.endsAt) - now;
  const date =
    event.status === "running" && left > 0
      ? t("home.event.left", { time: formatDropLeft(t, left) })
      : t(scheduled ? "competition.starts" : "competition.ends", {
          date: formatDateTime(scheduled ? event.startsAt : event.endsAt, i18n.language),
        });
  const accent = accentOf(event.accent);
  const radius = theme.radius.xl;
  const showProgress =
    progress !== undefined &&
    Number.isFinite(progress.value) &&
    Number.isFinite(progress.goal) &&
    progress.goal > 0;
  const value = showProgress ? Math.max(0, progress.value) : 0;
  const fraction = showProgress ? Math.min(value / progress.goal, 1) : 0;

  return (
    <View style={styles.hero}>
      <Gradient name="liveEvent" radius={radius} />
      {accent !== null && <Gradient colors={[`${accent}40`, `${accent}00`]} radius={radius} />}
      {event.coverUrl ? (
        <View style={styles.heroCover} pointerEvents="none" aria-hidden>
          <Image
            source={{ uri: event.coverUrl }}
            style={styles.heroCover}
            contentFit="cover"
            testID="event-cover"
          />
          <View style={styles.heroCoverShade} />
        </View>
      ) : null}
      <View style={styles.heroMeta}>
        <Text variant="eyebrow" style={styles.heroStatus}>
          {t(`competition.status.${event.status}`)}
        </Text>
        <Text variant="caption" style={[styles.heroMuted, styles.heroDate]}>
          {date}
        </Text>
      </View>
      <Text
        variant={compact ? "title.l" : "display.m"}
        style={styles.heroTitle}
        accessibilityRole="header"
      >
        {event.title}
      </Text>
      {event.description !== "" && (
        <Text variant="body.s" style={styles.heroMuted}>
          {event.description}
        </Text>
      )}
      {showProgress && (
        <View style={styles.heroProgress}>
          <Text variant="caption" style={styles.heroMuted}>
            {t("competition.eventProgress", {
              value: formatNumber(value, i18n.language),
              goal: formatNumber(progress.goal, i18n.language),
            })}
          </Text>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={t("competition.eventProgressLabel")}
            accessibilityValue={{ min: 0, max: progress.goal, now: Math.min(value, progress.goal) }}
            style={styles.progressTrack}
          >
            <View style={[styles.progressFill, { width: `${fraction * 100}%` }]}>
              <Gradient name="starBar" radius={theme.radius.full} />
            </View>
          </View>
        </View>
      )}
      {code !== undefined && (
        <Text variant="caption" selectable style={styles.heroMuted}>
          {t("competition.eventCode", { code })}
        </Text>
      )}
      {children}
    </View>
  );
};

export default EventHero;
