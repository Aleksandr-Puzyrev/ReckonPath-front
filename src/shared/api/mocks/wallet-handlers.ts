import { http, HttpResponse } from "msw/http";
import { z } from "zod";

import { chargeEmeralds, creditCoins, mockWallet } from "./mock-wallet";
import { mockUrl } from "./mock-url";

const version = "economy_v2";
const exchanges = [
  [10, 200],
  [25, 550],
  [50, 1200],
  [100, 2500],
  [250, 7000],
  [500, 15000],
  [1000, 35000],
].map(([gems, coins]) => ({ id: "exchange_" + gems, gems: gems ?? 0, coins: coins ?? 0 }));
const receipt = new Map<string, { signature: string; wallet: { gems: number; coins: number } }>();
export const resetExchanges = () => receipt.clear();
const requestSchema = z.object({
  requestId: z.string().uuid(),
  priceVersion: z.string(),
  expectedGems: z.number(),
  expectedCoins: z.number(),
});
const fail = (code: string) => HttpResponse.json({ error: { code } }, { status: 409 });
export const walletHandlers = [
  http.get(mockUrl("/wallet/exchanges"), () =>
    HttpResponse.json({ priceVersion: version, exchanges }),
  ),
  http.get(mockUrl("/commerce/catalog"), () =>
    HttpResponse.json({ offers: [], channels: [], priceVersion: version }),
  ),
  http.get(mockUrl("/me/monthly-card"), () => HttpResponse.json({ enabled: false })),
  http.get(mockUrl("/me/events/claimable"), () => HttpResponse.json([])),
  http.post(mockUrl("/wallet/exchanges/:id/buy"), async ({ params, request }) => {
    const parsed = requestSchema.safeParse(await request.json());
    if (!parsed.success || parsed.data.requestId !== request.headers.get("Idempotency-Key"))
      return fail("idempotency_mismatch");
    const { requestId, priceVersion, expectedGems, expectedCoins } = parsed.data;
    const signature = JSON.stringify([params.id, priceVersion, expectedGems, expectedCoins]);
    const previous = receipt.get(requestId);
    if (previous && previous.signature !== signature) return fail("idempotency_mismatch");
    const offer = exchanges.find((e) => e.id === params.id);
    if (
      !offer ||
      offer.gems !== expectedGems ||
      offer.coins !== expectedCoins ||
      priceVersion !== version
    )
      return fail("price_changed");
    if (!previous) {
      if (!chargeEmeralds(offer.gems)) return fail("not_enough_gems");
      creditCoins(offer.coins);
    }
    const wallet = previous?.wallet ?? { coins: mockWallet().coins, gems: mockWallet().emeralds };
    receipt.set(requestId, { signature, wallet });
    return HttpResponse.json({ operationId: requestId, economyVersion: version, wallet });
  }),
  http.get(mockUrl("/wallet"), () =>
    HttpResponse.json({ coins: mockWallet().coins, gems: mockWallet().emeralds }),
  ),
];
