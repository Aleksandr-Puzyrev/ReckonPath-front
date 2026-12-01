# 0076. Backend questions, round 2

Date: 2026-12-01. Asked by: backend questions in `docs/FRONTEND (1).md` §0. Answered by: developer. The answers for the backend are in [frontend-answers-2.md](../backend-handoff/frontend-answers-2.md).

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Which ad network delivers rewarded ads? | AppLovin MAX with Yandex Advertising Network as the only source, using the backend's reward-attempt flow with server-to-server confirmation. Supersedes 0073 #5. | 0073 #5, FRONTEND §20 |
| 2 | Are decorative badges sold in the showroom? | Yes, as in the spec. Achievements are earned for conditions and cannot be bought. Decorative badges are sold and cannot be earned. Both share the profile slot of up to three badges. The New Year content sells no badges. | Part 1 §6.4, 0067 #4, 0075 |
| 3 | What is the daily cap on offline coins? | 300 coins a day, the server default `offline_coins_day`, editable in the admin panel. | 0046 #5, K8 |
| 4 | Is a captcha needed at launch? | No. The backend may disable it for the mobile API. | 0053 #2, G19 |
