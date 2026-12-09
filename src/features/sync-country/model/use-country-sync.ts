import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { meQueryOptions, updateCountryMutationOptions, useMeQuery } from "@entities/wallet";
import { deviceCountry } from "@shared/i18n";

// The country leaderboards need the player's country; it follows the device region, once per launch (лидерборды страны требуют страну игрока; она следует за регионом устройства, раз за запуск).
export const useCountrySync = () => {
  const queryClient = useQueryClient();
  const { data: me } = useMeQuery();
  const [country] = useState(deviceCountry);
  const { mutate, isIdle } = useMutation({
    ...updateCountryMutationOptions(),
    onSuccess: (updated) => queryClient.setQueryData(meQueryOptions().queryKey, updated),
  });

  useEffect(() => {
    if (me === undefined || country === null || me.country === country || !isIdle) return;
    mutate(country);
  }, [me, country, isIdle, mutate]);
};
