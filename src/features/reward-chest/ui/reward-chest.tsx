import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { useServerMinute } from "@entities/app-config";
import { dayKeyOf } from "@entities/daily";
import { refreshWallet } from "@entities/wallet";
import { AdUnavailableError, rewardAttemptAdsProvider } from "@shared/ads";
import { errorMessageKey, isApiError, useIsOnline } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Sheet } from "@shared/ui/sheet";
import { Text } from "@shared/ui/text";

import CoinIcon from "@assets/icons/play/coin.svg";
import EmeraldIcon from "@assets/icons/play/emerald.svg";
import ChevronRightIcon from "@assets/icons/levels/chevron-right.svg";
import VideoIcon from "@assets/icons/play/video.svg";

import { placementKey, rewardChestOptions, usePlacement } from "../api/reward-chest-mutation";
import type { RewardAttempt } from "../api/reward-chest-mutation";

const PRIZES = [
  { currency: "coins", count: 50, chance: 60 },
  { currency: "coins", count: 100, chance: 25 },
  { currency: "gems", count: 5, chance: 12 },
  { currency: "gems", count: 15, chance: 3 },
] as const;

const RewardChest = () => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const [isOpen, setOpen] = useState(false);
  const [usedDay, setUsedDay] = useState<string | null>(null);
  const today = dayKeyOf(useServerMinute());
  const placement = usePlacement("reward_chest");
  const [review, setReview] = useState<RewardAttempt["odds"]>();
  const odds = review ?? placement.data?.odds;
  const prizes =
    odds?.map((entry) => ({
      currency: entry.coins > 0 ? ("coins" as const) : ("gems" as const),
      count: entry.coins || entry.gems,
      chance: entry.weight,
    })) ?? PRIZES;
  const isUsed = usedDay === today || placement.data?.remaining === 0;
  const isOnline = useIsOnline();
  const client = useQueryClient();
  const claim = useMutation({
    ...rewardChestOptions(odds),
    onSuccess: async (attempt) => {
      if ("review" in attempt) {
        setReview(attempt.odds);
        return;
      }
      if (attempt.status !== "granted") return;
      setReview(undefined);
      void client.invalidateQueries({ queryKey: placementKey });
      setUsedDay(today);
      await refreshWallet(client);
    },
    onError: (error) => {
      if (isApiError(error) && error.code === "ad_reward_limit") setUsedDay(today);
    },
  });
  const status = claim.data?.status;
  const pendingId =
    status === "pending" && claim.data && !("review" in claim.data)
      ? (claim.data?.id ?? null)
      : null;
  const reward = isUsed && status === "granted" ? claim.data?.reward : undefined;
  const isConfigured = rewardAttemptAdsProvider !== null;
  const canWatch =
    isConfigured &&
    isOnline &&
    !isUsed &&
    !placement.isLoading &&
    placement.data?.enabled !== false &&
    (!odds || odds.every((o) => !o.itemKey && !o.xp && (o.coins > 0 || o.gems > 0)));
  const coinIconSize = theme.sizes.icon.m;
  const formatChance = (chance: number) =>
    new Intl.NumberFormat(i18n.language, { style: "percent" }).format(chance / 100);
  const error = claim.error;
  const errorText =
    error === null
      ? null
      : error instanceof AdUnavailableError ||
          (isApiError(error) && error.code === "ad_reward_unavailable")
        ? t("ads.unavailable")
        : t(errorMessageKey(error));
  const dismiss = () => setOpen(false);

  if (placement.data?.enabled === false) return null;
  return (
    <>
      <Pressable style={styles.card} accessibilityRole="button" onPress={() => setOpen(true)}>
        <View style={styles.icon}>
          <VideoIcon width={coinIconSize} height={coinIconSize} color={theme.colors.accent.cyan} />
        </View>
        <View style={styles.label}>
          <Text variant="title.s">{t("ads.chest.title")}</Text>
          <Text variant="caption" style={styles.secondary}>
            {t(isUsed ? "ads.chest.used" : "ads.chest.daily")}
          </Text>
        </View>
        <ChevronRightIcon
          width={coinIconSize}
          height={coinIconSize}
          color={theme.colors.text.secondary}
        />
      </Pressable>
      <Sheet isOpen={isOpen} onDismiss={dismiss} isDismissible={!claim.isPending} isFullWindow>
        <Text variant="title.l" accessibilityRole="header">
          {t("ads.chest.title")}
        </Text>
        <Text variant="body.s" style={styles.secondary}>
          {t("ads.chest.prizes")}
        </Text>
        <View style={styles.prizes}>
          {prizes.map(({ currency, count, chance }) => {
            const Icon = currency === "coins" ? CoinIcon : EmeraldIcon;
            return (
              <View key={`${currency}-${count}`} style={styles.prize}>
                <Icon
                  width={coinIconSize}
                  height={coinIconSize}
                  color={
                    currency === "coins"
                      ? theme.colors.currency.coin
                      : theme.colors.currency.emerald
                  }
                />
                <Text variant="body.m" style={styles.label}>
                  {t(`ads.chest.${currency}`, { count })}
                </Text>
                <Text variant="caption" style={styles.secondary}>
                  {formatChance(chance)}
                </Text>
              </View>
            );
          })}
        </View>
        {review ? <Text variant="body.s">{t("economy.oddsChanged")}</Text> : null}
        {reward?.coins !== undefined ? (
          <Text variant="body.m">{t("ads.chest.coinsWon", { count: reward.coins })}</Text>
        ) : null}
        {reward?.gems !== undefined ? (
          <Text variant="body.m">{t("ads.chest.gemsWon", { count: reward.gems })}</Text>
        ) : null}
        {isUsed && reward === undefined ? (
          <Text variant="body.s">{t("ads.chest.used")}</Text>
        ) : null}
        {!isConfigured ? <Text variant="body.s">{t("ads.unavailable")}</Text> : null}
        {isConfigured && !isOnline ? <Text variant="body.s">{t("ads.offline")}</Text> : null}
        {pendingId !== null && error === null ? (
          <Text variant="body.s">{t("ads.rewardLater")}</Text>
        ) : null}
        {status === "rejected" || status === "expired" ? (
          <Text variant="body.s">{t("ads.unavailable")}</Text>
        ) : null}
        {errorText !== null && !isUsed ? <Text variant="body.s">{errorText}</Text> : null}
        <Button
          label={t(pendingId === null ? "ads.chest.watch" : "ads.chest.check")}
          variant="primary"
          size="l"
          isDisabled={!canWatch || claim.isPending}
          isLoading={claim.isPending}
          onPress={() => claim.mutate(pendingId)}
        />
      </Sheet>
    </>
  );
};

const styles = StyleSheet.create((theme) => ({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[4],
    backgroundColor: theme.colors.bg.surface,
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  icon: {
    width: theme.sizes.touchTarget,
    height: theme.sizes.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.bg.sunken,
    borderRadius: theme.radius.m,
  },
  label: { flex: 1, gap: theme.space[1] },
  secondary: { color: theme.colors.text.secondary },
  prizes: { gap: theme.space[2] },
  prize: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[2],
  },
}));

export default RewardChest;
