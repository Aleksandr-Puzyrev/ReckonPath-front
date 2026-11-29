import { QueryClient } from "@tanstack/react-query";

import { mockServer } from "@shared/test-utils/api-mock";

import { applyWallet, walletQueryOptions } from "./wallet-queries";

const createClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { gcTime: Infinity },
    },
  });

describe("walletQueryOptions", () => {
  afterEach(() => mockServer.reset());

  test("reads the backend gems as emeralds (decision 0055 #1)", async () => {
    const wallet = await createClient().fetchQuery(walletQueryOptions());

    expect(wallet).toEqual({ emeralds: 2640, coins: 18420 });
  });
});

describe("applyWallet", () => {
  test("replaces the cached balance with the one from an answer (LVL-26)", () => {
    const queryClient = createClient();
    queryClient.setQueryData(walletQueryOptions().queryKey, { emeralds: 2640, coins: 18420 });

    applyWallet(queryClient, { emeralds: 2625, coins: 18470 });

    expect(queryClient.getQueryData(walletQueryOptions().queryKey)).toEqual({
      emeralds: 2625,
      coins: 18470,
    });
  });

  test("stores the server balance even before the first wallet query", () => {
    const queryClient = createClient();

    applyWallet(queryClient, { emeralds: 1, coins: 1 });

    expect(queryClient.getQueryData(walletQueryOptions().queryKey)).toEqual({
      emeralds: 1,
      coins: 1,
    });
  });

  test("keeps the balance from the mutation when an older wallet read finishes later", async () => {
    const queryClient = createClient();
    const { queryKey } = walletQueryOptions();
    let finishRead: (wallet: { emeralds: number; coins: number }) => void = () => undefined;
    const inFlight = queryClient.fetchQuery({
      queryKey,
      queryFn: () =>
        new Promise<{ emeralds: number; coins: number }>((resolve) => {
          finishRead = resolve;
        }),
    });
    const settled = inFlight.catch(() => undefined);

    applyWallet(queryClient, { emeralds: 1, coins: 10 });
    finishRead({ emeralds: 1, coins: 0 });
    await settled;

    expect(queryClient.getQueryData(queryKey)).toEqual({ emeralds: 1, coins: 10 });
  });
});
