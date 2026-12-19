import { queryOptions, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { apiClient, readData } from "@shared/api";

import { appConfigKeys } from "./bootstrap-queries";

const SYSTEM_STALE_MS = 5 * 60_000;
const HTTP_NO_CONTENT = 204;

export const versionQueryOptions = (locale: string) =>
  queryOptions({
    queryKey: [...appConfigKeys.version(), locale],
    queryFn: async () => readData(await apiClient.GET("/version")),
    staleTime: SYSTEM_STALE_MS,
  });

export const maintenanceQueryOptions = () =>
  queryOptions({
    queryKey: appConfigKeys.maintenance(),
    queryFn: async () => {
      const result = await apiClient.GET("/maintenance");
      return result.response.status === HTTP_NO_CONTENT ? null : readData(result);
    },
    staleTime: SYSTEM_STALE_MS,
  });

export const useVersionQuery = () => {
  const { i18n } = useTranslation();
  return useQuery(versionQueryOptions(i18n.language));
};

export const useMaintenanceQuery = () => useQuery(maintenanceQueryOptions());
