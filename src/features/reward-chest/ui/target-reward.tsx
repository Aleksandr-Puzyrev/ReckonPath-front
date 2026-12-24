import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { arenaKeys } from "@entities/arena";
import { dailyGameKey } from "@entities/daily";
import { campaignGameKey } from "@entities/level";
import { matchKeys } from "@entities/match";
import { refreshWallet } from "@entities/wallet";
import { rewardAttemptAdsProvider } from "@shared/ads";
import { useIsOnline } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { placementKey, usePlacement, watchReward } from "../api/reward-chest-mutation";
import type { Purpose } from "../api/reward-chest-mutation";

interface ITargetReward {
  purpose: Exclude<Purpose, "reward_chest">;
  id: string;
  disabled?: boolean;
  onBusy?: (busy: boolean) => void;
  onContinued?: () => void;
}

const TargetReward = ({ purpose, id, disabled, onBusy, onContinued }: ITargetReward) => {
  const { t } = useTranslation();
  const client = useQueryClient();
  const online = useIsOnline();
  const { data } = usePlacement(purpose);
  const [pending, setPending] = useState<string>();
  const claim = useMutation({
    mutationFn: (previous: string | undefined) => watchReward(purpose, id, previous),
    retry: false,
    onMutate: () => onBusy?.(true),
    onSuccess: async (attempt) => {
      setPending(attempt.status === "pending" ? attempt.id : undefined);
      if (attempt.status !== "granted") return;
      void client.invalidateQueries({ queryKey: placementKey });
      if (purpose === "campaign_extra_moves" || purpose === "daily_extra_moves") {
        const queryKey =
          purpose === "campaign_extra_moves" ? campaignGameKey(id) : dailyGameKey(id);
        await client.invalidateQueries({ queryKey });
        if (client.getQueryData(queryKey)?.status === "play") onContinued?.();
      } else {
        await Promise.all([
          refreshWallet(client),
          client.invalidateQueries({ queryKey: arenaKeys.all }),
          client.invalidateQueries({ queryKey: matchKeys.all }),
        ]);
      }
    },
    onSettled: (attempt, error, previous) =>
      onBusy?.(error ? !!previous : attempt?.status === "pending"),
  });
  if (claim.data?.status === "granted")
    return claim.data.reward?.trophies ? (
      <Text variant="body.m">{t("economy.bonus", { value: claim.data.reward.trophies })}</Text>
    ) : null;
  if (!rewardAttemptAdsProvider || (!pending && (!data?.enabled || !data.remaining)) || !online)
    return null;

  const label =
    purpose === "pvp_win_double"
      ? "economy.double"
      : purpose === "pvp_loss_restore"
        ? "economy.restore"
        : "economy.moves";
  return (
    <>
      <Button
        testID={purpose}
        label={t(pending ? "ads.chest.check" : label)}
        caption={data && !pending ? t("economy.left", { value: data.remaining }) : undefined}
        isDisabled={!!disabled || claim.isPending}
        isLoading={claim.isPending}
        onPress={() => claim.mutate(pending)}
      />
      {claim.error || claim.data?.status === "rejected" || claim.data?.status === "expired" ? (
        <Text variant="caption">{t("ads.unavailable")}</Text>
      ) : null}
    </>
  );
};
export default TargetReward;
