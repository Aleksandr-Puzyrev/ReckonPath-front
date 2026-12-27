import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useServerMinute } from "@entities/app-config";
import { useEvents } from "@entities/competition";
import { formatDropLeft } from "@entities/item";
import { Gradient } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";

import { accentOf } from "../model/accent-of";
import { runningEventOf } from "../model/running-event-of";
import { standingOf } from "../model/standing-of";

import { styles } from "./live-event-banner-styles";

interface ILiveEventBanner {
  onOpen: (code: string) => void;
  onAll: () => void;
}

const LiveEventBanner = ({ onOpen, onAll }: ILiveEventBanner) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const now = useServerMinute();
  const { data } = useEvents();
  const event = runningEventOf(data?.pages.flat() ?? [], now);

  if (event === null) {
    return (
      <Pressable
        testID="home-events"
        accessibilityRole="button"
        onPress={onAll}
        style={({ pressed }) => [styles.all, pressed ? styles.pressed : null]}
      >
        <Text variant="title.s">{t("competition.events")}</Text>
      </Pressable>
    );
  }

  const left = t("home.event.left", { time: formatDropLeft(t, Date.parse(event.endsAt) - now) });
  const standing = standingOf(t, event);
  const accent = accentOf(event.accent);

  return (
    <Pressable
      // Without its own key Android reuses the "all events" button and stops drawing it (без своего key Android переиспользует кнопку «Все события» и перестаёт её рисовать).
      key="event"
      testID="home-event"
      accessibilityRole="button"
      accessibilityLabel={[t("home.event.live"), event.title, left, standing]
        .filter(Boolean)
        .join(", ")}
      onPress={() => onOpen(event.code)}
      style={({ pressed }) => [styles.banner, pressed ? styles.pressed : null]}
    >
      {accent === null ? (
        <Gradient name="liveEvent" radius={theme.radius.xl} />
      ) : (
        <Gradient colors={[accent, theme.gradients.liveEvent.colors[1]]} radius={theme.radius.xl} />
      )}
      <View style={styles.head}>
        <Text variant="eyebrow" style={styles.live}>
          {t("home.event.live")}
        </Text>
        <Text variant="caption" style={styles.left}>
          {left}
        </Text>
      </View>
      <Text variant="title.m" style={styles.title} numberOfLines={1}>
        {event.title}
      </Text>
      {standing === null ? null : (
        <Text variant="caption" style={styles.left}>
          {standing}
        </Text>
      )}
    </Pressable>
  );
};

export default LiveEventBanner;
