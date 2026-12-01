# 0077. VK ID removed

Date: 2026-12-01. Asked by: developer. Answered by: developer. Supersedes the VK ID parts of 0046 #5, 0053 #3–#4, and 0068 #3.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Is VK ID sign-in kept? | No. Remove VK ID sign-in, linking, and unlinking from the client now, without waiting for the backend. Yandex ID stays the only OAuth provider. | 0046 #5, 0053 |
| 2 | What do players with a linked VK ID see? | Nothing: the client hides VK ID everywhere, including an existing link. The backend decides what happens to existing VK identities. | 0053 #4 |

## Consequences

`OAuthProvider` in `contracts/openapi.yaml` contains only `yandex`, and `OAuthCode` has no `vkDeviceId`. The `EXPO_PUBLIC_VKID_*` variables and the `oauth.*.vkid` texts are removed. Backend 408dff6 still implements VK ID (`backend-discrepancies.md` A23).
