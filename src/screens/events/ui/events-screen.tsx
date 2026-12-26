import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, ScrollView, View } from "react-native";

import { useServerMinute } from "@entities/app-config";
import { isEventCode, useCompetitionAvailable, useEvents } from "@entities/competition";
import { apiClient, isApiError, readData, useIsOnline } from "@shared/api";
import { formatDateTime } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { Screen } from "@shared/ui/screen";
import { SystemIllustration } from "@shared/ui/system-illustration";
import { Text } from "@shared/ui/text";
import { TextField } from "@shared/ui/text-field";

import FlagIcon from "@assets/icons/play/flag.svg";

import EventHeader from "./event-header";
import EventHero from "./event-hero";
import EventQueryState from "./event-query-state";
import { styles } from "./event-styles";

// A server without the finished events answers 404 (сервер без завершённых событий отвечает 404).
const HTTP_NOT_FOUND = 404;

// The code field keeps the keyboard open above the pushed event card otherwise (иначе клавиатура поля кода остаётся открытой поверх карточки события).
const openEvent = (code: string) => {
  Keyboard.dismiss();
  router.push({ pathname: "/events/[code]", params: { code } });
};

const EventsScreen = () => {
  const { t, i18n } = useTranslation();
  const [input, setInput] = useState("");
  const code = input.trim().toUpperCase();
  const available = useCompetitionAvailable();
  const now = useServerMinute();
  const isOnline = useIsOnline();
  const events = useEvents();
  const past = useQuery({
    queryKey: ["events", "claimable"],
    queryFn: async () => readData(await apiClient.GET("/me/events/claimable")),
    enabled: available,
    retry: false,
  });
  const isPastMissing = isApiError(past.error) && past.error.status === HTTP_NOT_FOUND;
  const current = events.data?.pages.flat() ?? [];
  const client = useQueryClient();
  const previous = (past.data ?? [])
    .filter(
      (e) =>
        e.status === "finished" &&
        !current.some((c) => c.id === e.id) &&
        (!e.claimUntil || Date.parse(e.claimUntil) > now),
    )
    .map((event) => {
      const key = client
        .getQueriesData<{ id: string }>({
          queryKey: ["event"],
          predicate: (q) => q.queryKey.length === 2,
        })
        .find(([, detail]) => detail?.id === event.id)?.[0][1];
      return { ...event, code: event.code ?? (typeof key === "string" ? key : "") };
    });
  const rows = [...current, ...previous];
  const next = rows.find((event) => event.status === "scheduled");

  return (
    <Screen style={styles.screen}>
      <EventHeader title={t("competition.events")} isList />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {!available ? (
          <Text variant="body.s">{t("competition.unavailable")}</Text>
        ) : (
          <>
            {!isOnline && <Text variant="body.s">{t("competition.offline")}</Text>}
            <View style={styles.section}>
              <TextField label={t("competition.code")} value={input} onChangeText={setInput} />
              <Button
                label={t("competition.find")}
                isDisabled={!isOnline || !isEventCode(code)}
                onPress={() => openEvent(code)}
              />
            </View>
            <EventQueryState
              isLoading={events.isLoading}
              error={events.error}
              isOnline={isOnline}
              onRetry={() => void events.refetch()}
            />
            {events.isSuccess && !rows.some((event) => event.status === "running") && (
              <View style={[styles.card, styles.empty]}>
                {rows.length === 0 && <SystemIllustration tone="accent" Icon={FlagIcon} />}
                <Text variant="title.l" accessibilityRole="header" style={styles.emptyText}>
                  {t("competition.noEvents")}
                </Text>
                {next !== undefined && (
                  <Text variant="body.s" style={[styles.muted, styles.emptyText]}>
                    {t("competition.nextEvent", {
                      title: next.title,
                      date: formatDateTime(next.startsAt, i18n.language),
                    })}
                  </Text>
                )}
                {rows.length === 0 && (
                  <Button label={t("daily.result.home")} onPress={() => router.replace("/")} />
                )}
              </View>
            )}
            {rows.map((event) => (
              <EventHero key={event.id} event={event} now={now} progress={event.progress} compact>
                <Button
                  isDisabled={!event.code}
                  label={event.code ? t("competition.details") : t("competition.code")}
                  accessibilityLabel={t("competition.openEvent", { title: event.title })}
                  onPress={() => openEvent(event.code)}
                />
              </EventHero>
            ))}
            {events.isSuccess && past.isError && !isPastMissing && (
              <EventQueryState
                isLoading={false}
                error={past.error}
                isOnline={isOnline}
                onRetry={() => void past.refetch()}
              />
            )}
            {events.hasNextPage && (
              <Button
                label={t("competition.more")}
                isDisabled={!isOnline || events.isFetchingNextPage}
                onPress={() => void events.fetchNextPage()}
              />
            )}
          </>
        )}
      </ScrollView>
    </Screen>
  );
};

export default EventsScreen;
