import * as Linking from "expo-linking";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, ScrollView, Share, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useServerMinute } from "@entities/app-config";
import {
  CompetitionReward,
  competitionKeys,
  isEventCode,
  useClaimEvent,
  useCompetitionAvailable,
  useEvent,
  useEventStandings,
  useEvents,
  useJoinEvent,
  usePlayEvent,
} from "@entities/competition";
import { itemKeys } from "@entities/item";
import { refreshWallet, useMeQuery } from "@entities/wallet";
import { apiClient, readEmpty, errorMessageKey, useIsOnline } from "@shared/api";
import { formatNumber, formatDateTime } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { Screen } from "@shared/ui/screen";
import { Text } from "@shared/ui/text";

import LockIcon from "@assets/icons/arena/lock.svg";
import ChevronRightIcon from "@assets/icons/levels/chevron-right.svg";
import GridIcon from "@assets/icons/settings/coordinates.svg";

import { eventMapsOf } from "../model/event-maps";

import EventHeader from "./event-header";
import EventHero from "./event-hero";
import EventQueryState from "./event-query-state";
import EventStandings from "./event-standings";
import { styles } from "./event-styles";

const EventDetail = ({ code }: { code: string }) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const now = useServerMinute();
  const client = useQueryClient();
  const query = useEvent(code);
  const events = useEvents();
  const standings = useEventStandings(code);
  const me = useMeQuery();
  const join = useJoinEvent(code);
  const play = usePlayEvent(code);
  const claim = useClaimEvent(code);
  const isOnline = useIsOnline();
  const event = query.data;
  const summary = events.data?.pages.flat().find((item) => item.code === code);
  const progress =
    event?.progress ?? (event?.prizeClaimed === undefined ? summary?.progress : undefined);
  const joined = event?.joined ?? (summary?.joined === true || join.isSuccess || play.isSuccess);
  const status = event?.status;
  useEffect(() => {
    if (status === "finished") {
      void client.invalidateQueries(
        { queryKey: competitionKeys.standings(code) },
        { cancelRefetch: false },
      );
    }
  }, [client, code, status]);
  const prizes = event?.prizes ?? [];
  const expired = !!event?.claimUntil && Date.parse(event.claimUntil) <= now;
  const milestone = useMutation({
    mutationFn: async (id: string) =>
      readEmpty(
        await apiClient.POST("/events/{code}/milestones/{milestone}/claim", {
          params: { path: { code, milestone: id } },
        }),
      ),
    onSettled: () =>
      Promise.all([
        refreshWallet(client),
        client.invalidateQueries({ queryKey: itemKeys.all }),
        client.invalidateQueries({ queryKey: competitionKeys.events }),
        client.invalidateQueries({ queryKey: competitionKeys.event(code) }),
      ]),
  });
  const actionError = milestone.error ?? join.error ?? play.error ?? claim.error;
  const busy =
    milestone.isPending || !isOnline || join.isPending || play.isPending || claim.isPending;
  const format = (value: number) => formatNumber(value, i18n.language);
  const place = standings.data?.pages[0]?.find((row) => row.nickname === me.data?.nickname)?.rank;
  const canClaim =
    !expired && event?.status === "finished" && place !== undefined && place <= prizes.length;

  const start = (id: string, mapNumber: number) => {
    if (join.isError) join.reset();
    play.mutate(id, {
      onSuccess: (attempt) => {
        router.push({
          pathname: "/events/[code]/attempt/[id]",
          params: { code, id: attempt.id, map: String(mapNumber) },
        });
      },
    });
  };

  const claimPrize = () =>
    claim.mutate(undefined, {
      onSuccess: async () => {
        await Promise.all([
          refreshWallet(client),
          client.invalidateQueries({ queryKey: itemKeys.inventory() }),
        ]);
      },
    });

  return (
    <Screen style={styles.screen}>
      <EventHeader title={t("competition.events")} />
      <ScrollView contentContainerStyle={styles.content}>
        {!isOnline && <Text variant="body.s">{t("competition.offline")}</Text>}
        <EventQueryState
          isLoading={query.isLoading}
          error={query.error}
          isOnline={isOnline}
          onRetry={() => void query.refetch()}
        />
        {event && (
          <>
            <EventHero event={event} now={now} code={code} progress={progress}>
              {event.status !== "finished" &&
                (joined ? (
                  <Text variant="body.s" style={styles.heroMuted}>
                    {t("competition.joined")}
                  </Text>
                ) : (
                  <Button
                    label={t("competition.join")}
                    isLoading={join.isPending}
                    variant="primary"
                    isDisabled={busy}
                    onPress={() => {
                      play.reset();
                      join.mutate();
                    }}
                  />
                ))}
            </EventHero>
            {event.status === "finished" && (
              <View style={styles.card}>
                <Text variant="body.s" accessibilityLiveRegion="polite">
                  {t("competition.eventFinished")}
                </Text>
              </View>
            )}
            <Button
              label={t("code.share.open")}
              onPress={() => {
                const url = Linking.createURL(`event-preview/${code}`);
                void Share.share({ message: `${event.title}\n${url}` });
              }}
            />
            {actionError && (
              <Text variant="body.s" accessibilityLiveRegion="polite">
                {t(errorMessageKey(actionError))}
              </Text>
            )}
            <View style={styles.section}>
              <Text variant="eyebrow" accessibilityRole="header">
                {t("competition.maps")}
              </Text>
              <Text variant="caption">
                {t("competition.attemptLimit", { value: format(event.attemptsPerMap) })}
              </Text>
              {eventMapsOf(event).map(({ id, title, position }) => {
                const disabled = busy || event.status !== "running";
                const loading = play.isPending && play.variables === id;
                const label = title || t("competition.map", { value: format(position) });
                const Icon = event.status === "running" ? ChevronRightIcon : LockIcon;
                const size = theme.sizes.iconButton.icon;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    accessibilityLabel={label}
                    accessibilityState={{ disabled, busy: loading }}
                    disabled={disabled}
                    onPress={() => start(id, position)}
                    style={({ pressed }) => [styles.card, styles.mapRow, pressed && styles.pressed]}
                  >
                    <View style={styles.mapTile} aria-hidden>
                      {title ? (
                        <Text variant="caption" style={styles.muted}>
                          {format(position)}
                        </Text>
                      ) : (
                        <GridIcon width={size} height={size} color={theme.colors.text.secondary} />
                      )}
                    </View>
                    <Text variant="title.s" style={styles.player}>
                      {label}
                    </Text>
                    {loading ? (
                      <ActivityIndicator color={theme.colors.text.secondary} />
                    ) : (
                      <Icon width={size} height={size} color={theme.colors.text.secondary} />
                    )}
                  </Pressable>
                );
              })}
            </View>
            {event.milestones?.length ? (
              <View style={styles.section}>
                <Text variant="eyebrow" accessibilityRole="header">
                  {t("economy.milestones")}
                </Text>
                {event.claimUntil ? (
                  <Text variant="caption">
                    {expired
                      ? t("economy.expired")
                      : t("economy.until", {
                          date: formatDateTime(event.claimUntil, i18n.language),
                        })}
                  </Text>
                ) : null}
                {event.milestones.map((step) => (
                  <View key={step.id} style={styles.card}>
                    <Text variant="title.s">
                      {t("economy.threshold", { value: step.threshold })}
                    </Text>
                    <CompetitionReward reward={step.reward} />
                    {step.status === "ready" && !expired ? (
                      <Button
                        label={t("season.claim")}
                        isLoading={milestone.isPending && milestone.variables === step.id}
                        isDisabled={busy}
                        onPress={() => milestone.mutate(step.id)}
                      />
                    ) : (
                      <Text variant="caption">
                        {t(
                          step.status === "claimed"
                            ? "competition.claimed"
                            : expired || step.status === "expired"
                              ? "economy.expired"
                              : "economy.locked",
                        )}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            ) : null}
            <EventStandings standings={standings} isOnline={isOnline} />
            {prizes.length > 0 && (
              <View style={styles.section}>
                <Text variant="eyebrow" accessibilityRole="header">
                  {t("competition.prizes")}
                </Text>
                {prizes.map((reward, index) => (
                  <View key={index} style={styles.card}>
                    <Text variant="title.s">
                      {t("competition.place", { value: format(index + 1) })}
                    </Text>
                    <CompetitionReward reward={reward} />
                  </View>
                ))}
                {event.prizeClaimed === true || claim.isSuccess ? (
                  <Text variant="body.s">{t("competition.claimed")}</Text>
                ) : (
                  canClaim && (
                    <Button
                      label={t("season.claim")}
                      isLoading={claim.isPending}
                      variant="primary"
                      isDisabled={busy}
                      onPress={claimPrize}
                    />
                  )
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </Screen>
  );
};

const EventScreen = () => {
  const { code = "" } = useLocalSearchParams<{ code: string }>();
  const { t } = useTranslation();
  const available = useCompetitionAvailable();
  const normalized = code.toUpperCase();
  if (available && isEventCode(normalized))
    return <EventDetail key={normalized} code={normalized} />;
  return (
    <Screen style={styles.screen}>
      <EventHeader title={t("competition.events")} />
      <View style={styles.content}>
        <Text variant="body.s">
          {t(available ? "competition.invalidCode" : "competition.unavailable")}
        </Text>
      </View>
    </Screen>
  );
};

export default EventScreen;
