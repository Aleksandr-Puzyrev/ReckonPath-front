# 0119. Economy V2

Confirmed 2026-12-23. See [the agreed economy](../backend-handoff/economy-v2.md) and backend 51277e0.

1. Open a dedicated wallet from the balance. Keep a wallet link in shortage sheets. Include earning, exchanges and available purchases.
2. Confirm server amounts and revision before spending. Require channel availability for the build and region. Verify payment with the server before refreshing the balance.
3. Hide unavailable offers, monthly card and disabled league prizes. Use only published contracts.
4. Support the chest, PvP wins and losses, daily and campaign moves through verified attempts. Live MAX remains separate. Simulate only in development using REST mocks.
5. Use existing theme tokens and components in both themes for wallet, campaign, daily activity, arena results, archived seasons and personal event rewards.
6. Keep legacy responses usable. Missing V2 fields or unavailable optional routes must not prevent play.

## Rollout and recovery

The public build setting `EXPO_PUBLIC_YOOKASSA_MARKETS` is empty by default. Populate it only with approved comma-separated pairs of install store and uppercase ISO country code, joined by a hyphen. Store identifiers are `appStore`, `playMarket` and `ruStore`. The client checks the profile country and the server channel. The server must enforce market restrictions independently. Test channels require a development build.

Reopening the wallet restores the pending request for the same API and account. A retry reuses its request ID. Once an order ID exists, check the order or resume its HTTPS checkout. Only a matching order marked both succeeded and fulfilled confirms payment. Refresh the server wallet after settlement.

The server checks ad eligibility when an attempt starts. Live ads require a native provider. See [EV2-6 through EV2-8](../backend-discrepancies.md) for loss carryover, per-match eligibility and missing event codes.
