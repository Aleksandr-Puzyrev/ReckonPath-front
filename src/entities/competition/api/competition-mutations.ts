import { mutationOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { uuidv7 } from "uuidv7";

import { apiClient, readData, readEmpty } from "@shared/api";

import { competitionKeys, eventOptions, storeEventAttempt } from "./competition-queries";

const writeHeaders = () => ({ "Idempotency-Key": uuidv7() });

const joinEvent = async (code: string) =>
  readData(
    await apiClient.POST("/events/{code}/join", {
      params: { path: { code } },
      headers: writeHeaders(),
    }),
  );

const joinAndStore = async (client: QueryClient, code: string) => {
  const event = await joinEvent(code);
  const queryKey = eventOptions(code).queryKey;
  await client.cancelQueries({ queryKey, exact: true });
  client.setQueryData(queryKey, { ...event, joined: true });
  void client.invalidateQueries({ queryKey: competitionKeys.events });
  return event;
};

export const joinEventOptions = (code: string, client: QueryClient) =>
  mutationOptions({ mutationFn: () => joinAndStore(client, code) });

export const playEventOptions = (code: string, client: QueryClient) =>
  mutationOptions({
    mutationFn: async (id: string) => {
      if (client.getQueryData(eventOptions(code).queryKey)?.joined !== true) {
        await joinAndStore(client, code);
      }
      return readData(
        await apiClient.POST("/events/{code}/maps/{id}/play", {
          params: { path: { code, id } },
          headers: writeHeaders(),
        }),
      );
    },
  });

interface EventTap {
  seq: number;
  cell: number;
  idempotencyKey: string;
}

export const tapEventOptions = (code: string, id: string) =>
  mutationOptions({
    mutationFn: async ({ seq, cell, idempotencyKey }: EventTap) =>
      readData(
        await apiClient.POST("/events/{code}/attempts/{id}/tap", {
          params: { path: { code, id } },
          headers: { "Idempotency-Key": idempotencyKey },
          body: { seq, cell },
        }),
      ),
  });

export const claimEventOptions = (code: string) =>
  mutationOptions({
    mutationFn: async () =>
      readEmpty(
        await apiClient.POST("/events/{code}/claim", {
          params: { path: { code } },
          headers: writeHeaders(),
        }),
      ),
  });

export const claimAchievementOptions = () =>
  mutationOptions({
    mutationFn: async (id: string) =>
      readEmpty(
        await apiClient.POST("/me/achievements/{id}/claim", {
          params: { path: { id } },
          headers: writeHeaders(),
        }),
      ),
  });

export const useJoinEvent = (code: string) => useMutation(joinEventOptions(code, useQueryClient()));
export const usePlayEvent = (code: string) => {
  const client = useQueryClient();
  return useMutation({
    ...playEventOptions(code, client),
    onSuccess: (attempt) => storeEventAttempt(client, code, attempt),
  });
};
export const useTapEvent = (code: string, id: string) => {
  const client = useQueryClient();
  return useMutation({
    ...tapEventOptions(code, id),
    networkMode: "always",
    onSuccess: (attempt) => storeEventAttempt(client, code, attempt),
  });
};
export const useClaimEvent = (code: string) => {
  const client = useQueryClient();
  return useMutation({
    ...claimEventOptions(code),
    onSuccess: async () => {
      const queryKey = eventOptions(code).queryKey;
      await client.cancelQueries({ queryKey, exact: true });
      client.setQueryData(queryKey, (event) => event && { ...event, prizeClaimed: true });
      void client.invalidateQueries({ queryKey, exact: true, refetchType: "none" });
    },
  });
};
export const useClaimAchievement = () => useMutation(claimAchievementOptions());
