import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { arenaKeys } from "@entities/arena";
import { itemKeys } from "@entities/item";
import { refreshWallet } from "@entities/wallet";
import { apiClient, isApiError, readData, readEmpty } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";
import { SeasonTrack } from "@widgets/season-track";

import { styles } from "./arena-home-styles";

const archiveKey = ["season-history"] as const;
// A server without the season archive answers 404 (сервер без архива сезонов отвечает 404).
const HTTP_NOT_FOUND = 404;

const PastSeasons = ({ online }: { online: boolean }) => {
  const { t } = useTranslation();
  const client = useQueryClient();
  const [season, setSeason] = useState<number | null>(null);
  const results = useQuery({
    queryKey: archiveKey,
    queryFn: async () => readData(await apiClient.GET("/arena/seasons/results")),
    retry: false,
  });
  const track = useQuery({
    queryKey: [...archiveKey, season],
    enabled: season !== null,
    retry: false,
    queryFn: async () =>
      readData(
        await apiClient.GET("/arena/seasons/{season}/track", {
          params: { path: { season: season ?? 0 } },
        }),
      ),
  });
  const claim = useMutation({
    mutationFn: async ({ id, step }: { id: number; step?: number }) => {
      if (step === undefined)
        return readEmpty(
          await apiClient.POST("/arena/seasons/{season}/result/claim", {
            params: { path: { season: id } },
          }),
        );
      return readEmpty(
        await apiClient.POST("/arena/seasons/{season}/track/{step}/claim", {
          params: { path: { season: id, step } },
        }),
      );
    },
    onSettled: () =>
      Promise.all([
        refreshWallet(client),
        ...[archiveKey, arenaKeys.all, itemKeys.all].map((queryKey) =>
          client.invalidateQueries({ queryKey }),
        ),
      ]),
  });
  if (results.isError && results.data === undefined) {
    if (isApiError(results.error) && results.error.status === HTTP_NOT_FOUND) return null;
    return (
      <View style={styles.fight}>
        <Text variant="title.m">{t("economy.archive")}</Text>
        <Text variant="body.m">{t("errors.generic")}</Text>
        <Button
          testID="past-seasons-retry"
          label={t("common.retry")}
          isDisabled={!online}
          isLoading={results.isFetching}
          onPress={() => void results.refetch()}
        />
      </View>
    );
  }
  if (!results.data?.length) return null;
  return (
    <View style={styles.fight}>
      <Text variant="title.m">{t("economy.archive")}</Text>
      {results.data.map((row) => {
        const id = row.seasonId;
        const show = season === id;
        const hasReward =
          (row.placementEnabled &&
            row.placementEligible &&
            (row.placementCoins > 0 || row.placementGems > 0)) ||
          row.coins > 0 ||
          row.gems > 0 ||
          !!row.itemId ||
          !!row.rewardItems?.length;
        return (
          <View key={id} style={styles.fight}>
            <Button
              label={
                row.leagueTitle +
                " · " +
                (show && track.data
                  ? t("economy.season", { number: track.data.number })
                  : "ID " + id)
              }
              isDisabled={claim.isPending}
              onPress={() => {
                claim.reset();
                setSeason(show ? null : id);
              }}
            />
            {show ? (
              <>
                <Text variant="body.m">
                  {t("competition.coins", { value: row.coins }) +
                    " · " +
                    t("competition.gems", { value: row.gems })}
                </Text>
                {row.placementEnabled && row.placementEligible ? (
                  <Text variant="caption">
                    {t("economy.placement", { coins: row.placementCoins, gems: row.placementGems })}
                  </Text>
                ) : null}
                {row.claimedAt ? (
                  <Text variant="caption">{t("competition.claimed")}</Text>
                ) : hasReward ? (
                  <Button
                    label={t("season.claim")}
                    isDisabled={!online || claim.isPending}
                    onPress={() => claim.mutate({ id })}
                  />
                ) : null}
                {track.data?.track?.length ? (
                  <SeasonTrack
                    steps={track.data.track}
                    rp={track.data.rp}
                    isOnline={online && !claim.isPending}
                    pendingStep={claim.isPending ? (claim.variables.step ?? null) : null}
                    onClaim={(step) => claim.mutate({ id, step })}
                  />
                ) : null}
                {track.isError ? (
                  <Button label={t("common.retry")} onPress={() => void track.refetch()} />
                ) : null}
                {claim.isError ? (
                  <Text variant="body.s">{t("economy.unavailableReward")}</Text>
                ) : null}
              </>
            ) : null}
          </View>
        );
      })}
    </View>
  );
};
export default PastSeasons;
