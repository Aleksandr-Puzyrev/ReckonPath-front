import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState } from "react";
import { uuidv7 } from "uuidv7";
import { z } from "zod";

import { applyWallet, refreshWallet } from "@entities/wallet";
import { apiClient, isApiError, readData, useIsOnline } from "@shared/api";
import type { components } from "@shared/api";
import { API_BASE_URL, INSTALL_STORE } from "@shared/config";
import { keyValueStorage } from "@shared/storage";

type Schema = components["schemas"];
type Pack = Schema["GemPack"];
type Exchange = Schema["Exchange"];
const pendingSchema = z.object({
  requestId: z.string(),
  orderId: z.string().optional(),
  priceVersion: z.string(),
  id: z.string(),
  gems: z.number(),
  coins: z.number().optional(),
  kopecks: z.number().optional(),
  test: z.boolean().optional(),
});
type Pending = z.infer<typeof pendingSchema>;
const readPending = (key: string) => {
  try {
    return pendingSchema.parse(JSON.parse(keyValueStorage.getItem(key) ?? "null"));
  } catch {
    return null;
  }
};
export const allowedChannel = (
  catalog: Schema["CommerceCatalog"] | undefined,
  country: string | undefined,
) => {
  const markets = (process.env.EXPO_PUBLIC_YOOKASSA_MARKETS ?? "")
    .split(",")
    .map((value) => value.trim());
  return catalog?.channels?.find(
    (c) =>
      c.id === "yookassa" &&
      c.available &&
      c.currency === "RUB" &&
      (c.test
        ? __DEV__
        : !!country && markets.includes(INSTALL_STORE + "-" + country.toUpperCase())),
  );
};

export const exchangeCoins = async (op: Pending) => {
  if (op.coins === undefined) throw new Error("Missing exchange amount");
  return readData(
    await apiClient.POST("/wallet/exchanges/{exchangeId}/buy", {
      params: { path: { exchangeId: op.id } },
      headers: { "Idempotency-Key": op.requestId },
      body: {
        requestId: op.requestId,
        expectedGems: op.gems,
        expectedCoins: op.coins,
        priceVersion: op.priceVersion,
      },
    }),
  );
};
const verify = async (id: string) =>
  readData(await apiClient.POST("/commerce/orders/{id}/verify", { params: { path: { id } } }));
export const useCommerce = (user: string, country: string | undefined) => {
  const client = useQueryClient();
  const online = useIsOnline();
  const key = "economy.pending." + encodeURIComponent(API_BASE_URL ?? "") + "." + user;
  const [pending, setPending] = useState(() => readPending(key));
  const [selection, select] = useState<Pending | null>(null);
  const busy = useRef(false);
  const exchanges = useQuery({
    queryKey: ["economy", user, "exchange"],
    queryFn: async () => readData(await apiClient.GET("/wallet/exchanges")),
    retry: false,
    meta: { persist: false },
  });
  const catalog = useQuery({
    queryKey: ["economy", user, "catalog"],
    queryFn: async () => readData(await apiClient.GET("/commerce/catalog")),
    retry: false,
    meta: { persist: false },
  });
  const channel = allowedChannel(catalog.isError ? undefined : catalog.data, country);
  const activeOrder = useRef(pending?.orderId);
  const save = (value: Pending | null) => {
    if (value) keyValueStorage.setItem(key, JSON.stringify(value));
    else keyValueStorage.removeItem(key);
    activeOrder.current = value?.orderId;
    setPending(value);
  };
  const refresh = () => client.invalidateQueries({ queryKey: ["economy", user] });
  const mutation = useMutation({
    retry: false,
    mutationFn: async ({ op, open }: { op: Pending; open: boolean }) => {
      // Checked before saving: an order that was never sent must not block the exchange (проверка до сохранения: неотправленный заказ не должен блокировать обмен).
      if (op.coins === undefined && !op.orderId && (!channel || channel.test !== op.test))
        throw new Error("Channel unavailable");
      save(op);
      if (op.coins !== undefined) {
        const { wallet } = await exchangeCoins(op);
        applyWallet(client, { coins: wallet.coins, emeralds: wallet.gems });
        return "swapped" as const;
      }
      if (op.kopecks === undefined) throw new Error("Invalid order");
      const order = op.orderId
        ? readData(
            await apiClient.GET("/commerce/orders/{id}", { params: { path: { id: op.orderId } } }),
          )
        : readData(
            await apiClient.POST("/commerce/orders", {
              headers: { "Idempotency-Key": op.requestId },
              body: {
                requestId: op.requestId,
                packId: op.id,
                expectedGems: op.gems,
                expectedKopecks: op.kopecks,
                priceVersion: op.priceVersion,
                channel: "yookassa",
              },
            }),
          );
      if (
        (op.orderId && order.id !== op.orderId) ||
        order.packId !== op.id ||
        order.gems !== op.gems ||
        order.kopecks !== op.kopecks ||
        order.test !== op.test
      )
        throw new Error("Unexpected payment terms");
      save({ ...op, orderId: order.id });
      if (
        open &&
        order.status === "pending" &&
        order.checkoutUrl &&
        channel &&
        channel.test === order.test
      ) {
        const url = new URL(order.checkoutUrl);
        if (url.protocol !== "https:") throw new Error("Invalid checkout URL");
        await WebBrowser.openBrowserAsync(url.href);
      }
      const result = order.status === "pending" ? await verify(order.id) : order;
      if (
        result.id !== order.id ||
        result.packId !== op.id ||
        result.test !== op.test ||
        result.gems !== op.gems ||
        result.kopecks !== op.kopecks
      )
        throw new Error("Unexpected payment confirmation");
      if (result.status === "succeeded" && result.fulfillmentStatus === "fulfilled")
        return "paid" as const;
      if (result.status === "canceled") return "canceled" as const;
      return "pending" as const;
    },
    onSuccess: async (status) => {
      if (status !== "pending") save(null);
      await refreshWallet(client);
    },
    onError: async (error) => {
      if (
        isApiError(error) &&
        [400, 403, 404, 409, 422].includes(error.status) &&
        error.code !== "idempotency_in_progress" &&
        !activeOrder.current
      )
        save(null);
      await Promise.all([refresh(), refreshWallet(client)]);
    },
    onSettled: () => {
      busy.current = false;
    },
  });
  const submit = (op: Pending, open: boolean) => {
    if (!online || busy.current) return;
    busy.current = true;
    select(null);
    mutation.mutate({ op, open });
  };
  const choose = (item: Exchange | Pack, priceVersion: string | undefined) => {
    if (!priceVersion || pending || busy.current) return;
    mutation.reset();
    select({
      ...item,
      priceVersion,
      requestId: uuidv7(),
      ...("kopecks" in item ? { test: channel?.test } : {}),
    });
  };
  const error = mutation.error;
  const message:
    "changed" | "unavailable" | "swapped" | "pending" | "canceled" | "paid" | undefined =
    isApiError(error) && error.code === "price_changed"
      ? "changed"
      : error
        ? "unavailable"
        : mutation.data;
  return {
    online,
    selection,
    pending,
    choose,
    submit,
    channel,
    cancel: () => select(null),
    message,
    refresh,
    loading: exchanges.isLoading || catalog.isLoading,
    failed: [catalog.error, exchanges.error].some((e) => e && !(isApiError(e) && e.status === 404)),
    disabled: !online || mutation.isPending,
    exchanges: exchanges.isError ? undefined : exchanges.data,
    catalog: catalog.data,
  };
};
