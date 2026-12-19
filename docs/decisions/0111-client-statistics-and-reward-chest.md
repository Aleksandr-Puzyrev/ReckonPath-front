# 0111. Client statistics and reward chest

Date 2026-12-14. Confirmed by the developer after the backend audit of `52b91de`.

| # | Decision | Source |
| --- | --- | --- |
| 1 | Show available statistics on the Campaign, Arena and Daily tabs. Use the recent campaign levels, trophy snapshots and Daily history for the charts. Add account level, campaign levels and stars, and defense wins to the public profile. | Design 33.1 and 23.6, backend `52b91de`, developer confirmation |
| 2 | Compare saved progress on password or Yandex sign-in only when a legacy local campaign save exists. Fetch `GET /me/progress` with the candidate token. Accepting applies the candidate session and clears the legacy save. Cancelling revokes the candidate session and retains the save. | Design 26.2, decisions 0019, 0050 and 0060, developer confirmation |
| 3 | In the soft-update sheet show the configured download size for the current store and the localized changelog when provided. Open Daily when the player taps a Daily notification. | Design 28.2, Part 4 §13, decision 0104, backend `52b91de` |
| 4 | Add a chest card beside Daily on Home. Its sheet lists the four prizes and odds before the ad. Use the reward-attempt API and refresh the wallet after a server-confirmed grant. The native AppLovin MAX SDK and live ad delivery are a separate task. Keep the simulated ad path confined to development with REST mocks. | Decisions 0073 and 0076, developer confirmation |
