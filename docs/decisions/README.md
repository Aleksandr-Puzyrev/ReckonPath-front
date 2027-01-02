# Decisions

Binding answers from the developer that extend or override the spec. One file per decision round: `NNNN-<kebab-case-topic>.md`. Newer decisions override older ones on the same point — mark the old point `Superseded by NNNN`.

Agents record every answer to a clarifying question here (see the `clarify-task` skill), so the same question is never asked twice.

| # | File | Topic |
| --- | --- | --- |
| 0001 | [`0001-project-setup.md`](0001-project-setup.md) | Product name, repository layout, scope, naming, source priority, language |
| 0002 | [`0002-setup-follow-ups.md`](0002-setup-follow-ups.md) | Routes in `src/app/` + FSD app layer in `src/application/`, hand-written tokens (no Figma), design as main UI reference with prototypes as fallback, Node 22 |
| 0003 | [`0003-infrastructure-setup.md`](0003-infrastructure-setup.md) | Stage 0 tooling: empty root screen, no web, template package cleanup, dev packages, double quotes + semicolons, scope limits |
| 0004 | [`0004-ui-foundation.md`](0004-ui-foundation.md) | Dev builds, system theme, `bg.glass` token, design-style active tab, Google Fonts packages, UI-foundation scope |
| 0005 | [`0005-code-conventions.md`](0005-code-conventions.md) | Comments: only non-obvious "why", English + Russian translation in parentheses; TODO in English; keep slice `index.ts` |
| 0006 | [`0006-engine-stage-a.md`](0006-engine-stage-a.md) | Engine split into stages A/B/C, hand-derived vectors, level schema in `contracts/`, nullable stars |
| 0007 | [`0007-engine-stage-b.md`](0007-engine-stage-b.md) | Solver scoring and bomb model, tie-breaking, daily EPOCH as a parameter, Part 6 wins over Part 1 for daily tiers, golden vectors for the solver |
| 0008 | [`0008-engine-stage-c.md`](0008-engine-stage-c.md) | Level codes `RP2-` with fflate and CRC-8/SMBUS; no match state machine in the engine — match vectors for Go, replayed in TS by a test-only reference; turn limit re-checked after skipped turns |
| 0009 | [`0009-engine-refactor.md`](0009-engine-refactor.md) | PvP map norm with bomb penalty 1; spec names and topic modules in the engine (exception to rule 07) |
| 0010 | [`0010-play-screen.md`](0010-play-screen.md) | Stage 1 split into four tasks; board + play screen first; continue stubs; unexploded bomb counter; design colours for the light board; relative heat |
| 0011 | [`0011-levels-list.md`](0011-levels-list.md) | Spec worlds with design look, test levels as world 1, design row and tile style, disabled editor/code buttons, FlashList, current level and world unlocking rules |
| 0012 | [`0012-worlds-1-2-content.md`](0012-worlds-1-2-content.md) | Levels in `packages/content`, hand-made layouts with bot-computed limits, tutorial level 1 without a limit, `content:check` rules |
| 0013 | [`0013-rule-cards-tutorial.md`](0013-rule-cards-tutorial.md) | Sound and Lottie postponed, design mini-board demos, all cards + flags + «Число», cards derived from level content, level 1 tutorial, settings store |
| 0014 | [`0014-stage-2-plan.md`](0014-stage-2-plan.md) | Stage 2 order of tasks, mocks instead of a backend, agent-written `openapi.yaml` from Part 7, no API URLs yet; remote texts dropped in favour of OTA updates |
| 0015 | [`0015-guest-sign-in.md`](0015-guest-sign-in.md) | Silent guest sign-in, new guest on a revoked session, ban screens and `GET /me` postponed, device ID in SecureStore, auth mocks |
| 0016 | [`0016-attempts-sync.md`](0016-attempts-sync.md) | Outbox of finished attempts, `GET /progress` reconciliation by maximum with pending attempts, no `contentVersion` yet, continue method in the log |
| 0017 | [`0017-daily-and-streak.md`](0017-daily-and-streak.md) | Daily split 5a / 5b, `GET /daily/history` proposal for the calendar, Home daily card only, daily unlocked after campaign level 6, overrides for 7 days |
| 0018 | [`0018-wallet-and-continue.md`](0018-wallet-and-continue.md) | Online `POST /continue`, offline continue charged with the attempt, TopBar with the design emblem, minimal «Как заработать», free dev continue removed, streak restore for ◆ |
| 0019 | [`0019-account-sign-in.md`](0019-account-sign-in.md) | Login and password instead of Apple / Google, VK ID later; link sheet after level 6 and after a revoked session; client-side account conflict; proposed `/auth/register` and `/auth/login` |
| 0020 | [`0020-stage-3-plan.md`](0020-stage-3-plan.md) | Stage 3 order of tasks, mocks and a contract from Part 7 §6, mock ads provider until IDs exist, colour-only test skins, no effects tab, minimal profile, double-for-ad and app-integrity out |
| 0021 | [`0021-shop-contract.md`](0021-shop-contract.md) | Proposed shop tab ids, item data in the inventory, full loadout slots, one-currency prices, `NOT_OWNED`, mock catalog from design 22.x |
| 0022 | [`0022-shop-screen.md`](0022-shop-screen.md) | Shop screen: placeholder previews, `visibleInMatch`, sorting, design texts over Part 5, timers, effects hidden, taps wired in task 3, states |
| 0023 | [`0023-shop-preview-purchase.md`](0023-shop-preview-purchase.md) | Preview as a bottom sheet, static preview until skins, coins shortage sheet, link offer on the first ◆ buy tap, equip from the shop, server-side bundle price, purchase errors and texts |
| 0024 | [`0024-skins-and-collection.md`](0024-skins-and-collection.md) | `skin.json` subset without zip, recolourable hidden cells, skin on every board, minimal profile header and guest card, collection tiles and slot sheet, interactive shop preview |
| 0025 | [`0025-ads-layer.md`](0025-ads-layer.md) | Real ATT request with a pre-screen, `GET /ads/limits` proposal, mock ads provider without UI, design texts for the pre-screen; VK ID not planned for now |
| 0026 | [`0026-rewarded-placements.md`](0026-rewarded-placements.md) | Ad row look and counter, late reward handling, rewarded flow, lose-sheet ad button states, no pause, ad streak restore |
| 0027 | [`0027-interstitials.md`](0027-interstitials.md) | Interstitials after campaign levels on any way out of the result sheet, rewarded ads count for the interval, MMKV counters, rule values from bootstrap config |
| 0028 | [`0028-stage-4-plan.md`](0028-stage-4-plan.md) | Stage 4 order of tasks, Part 7 contracts with WS schemas, fake game server for WS mocks, training via WS, simple animations, leaderboards and replay out |
| 0029 | [`0029-arena-contract.md`](0029-arena-contract.md) | `json-schema-to-zod` for WS types, full `match.snapshot` and history details proposals, arena enums and emote ids, map schemas, format-limit mapping, arena and maps mocks |
| 0030 | [`0030-ws-client-and-fake-server.md`](0030-ws-client-and-fake-server.md) | WS client scope (heartbeat, reconnect, clock offset, `seq`, close codes), fake game server opponent and bot, match results recorded in mocks, training and `matchStore` out of task 2 |
| 0031 | [`0031-arena-home.md`](0031-arena-home.md) | Arena home: design texts, mock season track and claim, inactive buttons of later tasks, no-map and no-history states, map switch sheet, match details route, local lock, league emblem and division progress, offline |
| 0032 | [`0032-map-editor.md`](0032-map-editor.md) | Map editor: drafts allowed, valid save activates, new maps from the switch sheet, tile conflicts and limits, status texts, bot check, gestures, 30-step history in MMKV, offline, renaming, save errors |
| 0033 | [`0033-search-and-vs.md`](0033-search-and-vs.md) | Search and VS: tasks 5 and 6 merged, bot after 20 s, no-map dialog, IN_MATCH details proposal, search and stopped states, link sheet before the first match, VS layout, matchStore, search errors |
| 0034 | [`0034-live-match.md`](0034-live-match.md) | Live match: end overlay until task 7, emote mapping, layout, texts, opponent board from server results, timer and haptics, menu and surrender, connection states, keep-awake, route |
| 0035 | [`0035-match-result.md`](0035-match-result.md) | Match result: spec rewards with XP, league-change moment only, result screen layout, reason texts, map zoom, buttons, interstitial counting matches, effects, data refresh |
| 0036 | [`0036-async-match.md`](0036-async-match.md) | Async match: surrender endpoint proposal, half coins, entry points, screen with the author card and norm, server deadline timer, mock rules, result and history for async |
| 0037 | [`0037-arena-onboarding.md`](0037-arena-onboarding.md) | Arena onboarding: onboarding endpoint and training queue proposals, 1 target in the tutorial, steps and skipping, rule cards, training match, editor tutorial, easy first bot, analytics TODO |
| 0038 | [`0038-season-summary-and-ban.md`](0038-season-summary-and-ban.md) | Season summary and arena ban: `lastSeason` and claim proposals, modal on the arena home, claim on close, ban texts, appeal sheet via support tickets, arena and full ban detection, mock season 2 |
| 0039 | [`0039-offline-tails-plan.md`](0039-offline-tails-plan.md) | Plan after stage 4: offline tails first (settings, Home, splash and onboarding, level editor and play by code, worlds 3–8 content with agent-made covers), then stage 5 on mocks; out of the block |
| 0040 | [`0040-settings.md`](0040-settings.md) | Settings: volumes, hidden high contrast and notifications, account rows with sign out and deletion, clipboard / store review / application libraries, coordinates on game boards, PvP tap confirmation, theme and language, about |
| 0041 | [`0041-home.md`](0041-home.md) | Home: two «Сегодня» cards with the arena, world subtitle, direct resume, hero with preview and element chips, campaign complete, streak restore card, quick links, offline and first load |
| 0042 | [`0042-splash-and-onboarding.md`](0042-splash-and-onboarding.md) | Splash and app onboarding: design and Part 4 texts, dark native splash, in-app sonar splash with a 2.5 s cap and the «Обновляем…» banner, language step for unsupported system languages, Home coach marks after level 3 |
| 0043 | [`0043-level-editor.md`](0043-level-editor.md) | Level editor 4a: split with 4b (share, play by code), elements and parameters, arena editor layout with title and move limit, bot + 50 % default with a warning, online saving with a local draft, my levels, new level sheet, tryout mode |
| 0044 | [`0044-share-and-play-code.md`](0044-share-and-play-code.md) | Sharing and playing by code 4b: challenge `x` from the tryout, no author, code play screen with a challenge result, Part 1 code errors, `reckonpath://play?c=`, share and play-code sheets, texts |
| 0045 | [`0045-worlds-3-8-content.md`](0045-worlds-3-8-content.md) | Worlds 3–8 content in three batches with card approval, first-number rule for the new modes, covers of worlds 5–8, bomb first-tap check, bomb coach card with world 5, modes of worlds 7–8 |
| 0046 | [`0046-backend-integration.md`](0046-backend-integration.md) | Backend audit answers: offline and online both required, content most likely from `packages/content`, missing screens added, all backend-only features (VK ID, Yandex ID, consents, captcha, devices, documents, offline coin cap) join the product; the backend adapts to the Part 7 conventions |
| 0047 | [`0047-backend-api-conventions.md`](0047-backend-api-conventions.md) | Client adopts the backend conventions: boundary conversion in `shared/api` and `shared/ws` (envelope, snake_case, errors), lower snake_case code catalogue, `Date` for server time, idempotency left to the backend |
| 0048 | [`0048-backend-connection-plan.md`](0048-backend-connection-plan.md) | Backend connection plan: hybrid dev routing, local-only guest with server features behind an account, local campaign waiting for the attempts endpoints, local backend for manual checks, task order |
| 0049 | [`0049-version-and-maintenance.md`](0049-version-and-maintenance.md) | Version and maintenance from the backend: `/version` + `/maintenance`, `/bootstrap` stays mocked for config, backend update flags, client texts, store link by install source via an own module |
| 0050 | [`0050-account-on-backend.md`](0050-account-on-backend.md) | Account on the backend (3a): local guest, email-only sign-in, sign-up with an email code screen and texts, no conflict dialog until `/progress`, marketing consent checkbox, password rejection text, sign-out to a local guest |
| 0051 | [`0051-guest-without-account.md`](0051-guest-without-account.md) | What the local guest sees: arena and showroom gated with approved texts, no wallet or drop on Home, ad continue with a device limit, daily from the device, My levels save behind the link sheet, guest profile and settings |
| 0052 | [`0052-profile-on-backend.md`](0052-profile-on-backend.md) | Profile: `GET /me` stays mocked until the backend adds its fields; deletion by password with a toast and no restore screen; account language on the device only |
| 0053 | [`0053-account-features-plan.md`](0053-account-features-plan.md) | Rest of the account on the backend: screens from existing parts, `expo-auth-session` + `expo-crypto` for VK ID / Yandex ID, keys in env, task order, captcha and push tokens later |
| 0054 | [`0054-showroom-on-backend.md`](0054-showroom-on-backend.md) | Showroom on the backend: wait for light/dark skin palettes, show `exclusive` and extra kinds (exclusive as legendary), equip the first bundle part, derive «Видно в матче», connect despite the backend gaps |
| 0055 | [`0055-showroom-connection.md`](0055-showroom-connection.md) | Showroom connection: balance from the backend `GET /wallet` (overrides 0052 #4), buoy/beacon/number slots, loadout from `/me/items`, «Видно в матче» except effects, `exclusive` label, drop banner, default items hidden, purchase error mapping |
| 0056 | [`0056-consents-documents-onboarding-fixes.md`](0056-consents-documents-onboarding-fixes.md) | Iteration 1: push moved to stage 5, consents in `Me` and a re-accept screen, documents from `GET /document` in the in-app browser, «Конфиденциальность» settings group, marketing switch, simplified level 1 result |
| 0057 | [`0057-worlds-7-8-content.md`](0057-worlds-7-8-content.md) | Worlds 7–8 cards approved, «Число» on the final level, hot-cold first pair check, 2 targets in world 7, fog 4 → 2, no screen after level 100 |
| 0058 | [`0058-bootstrap-and-profile-on-backend.md`](0058-bootstrap-and-profile-on-backend.md) | Bootstrap, full `GET /me`, `PATCH /me {locale}`, restore on the backend; deletion keeps the session again; `arena.maxTurns` and `day_key` ignored for now; new maintenance shape; three error codes |
| 0059 | [`0059-nickname-change.md`](0059-nickname-change.md) | Nickname change screen (23.4): Latin only like the backend, live check of length and characters, «занято» after save, no confirm for the paid change, cooldown date |
| 0060 | [`0060-backend-first-campaign-and-arena.md`](0060-backend-first-campaign-and-arena.md) | The backend wins: server campaign games, no guest, no offline campaign for now, arena on the backend's push + REST protocol and rules, prepare phase, rectangular boards |
| 0061 | [`0061-daily-on-backend.md`](0061-daily-on-backend.md) | Daily and streak on the backend: server games needing the network, preview without a board, no replay after a win, no ads, «место R из P», won days in the calendar, restore for ◆ before the win, generator kept as an admin tool |
| 0062 | [`0062-friends-on-backend.md`](0062-friends-on-backend.md) | Friends on the backend in two MRs (friends, daily Friends tab, profile row; then challenges), invite code instead of a friend code, code shared as text, inviter-only reward, challenges without a format picker, app-wide arena socket, new texts; round 2: challenge texts, modal waiting, friendly result |
| 0063 | [`0063-custom-levels-on-backend.md`](0063-custom-levels-on-backend.md) | My levels on the backend: backend contract with a separate title, stars = limit, backend editor caps and bridge rule, limit from the server, deleted-elsewhere save as new, untitled, sign-out clears the draft, new texts |
| 0064 | [`0064-support-on-backend.md`](0064-support-on-backend.md) | Support on the backend: account only, passes under a ban, `tickets_limit` text, own settings sheet texts, answers by email, idempotency key, `rate_limit_unavailable` text |
| 0065 | [`0065-backend-resync-283c87e.md`](0065-backend-resync-283c87e.md) | Backend re-sync to 283c87e: no reveal after declining the continue, a repeat win gives nothing, no XP for a surrender at 0, events and achievements later |
| 0066 | [`0066-player-profile-and-leaderboards.md`](0066-player-profile-and-leaderboards.md) | Another player's profile, block, report and arena leaderboards on the backend in two MRs: backend-only profile fields, block with confirmation, two report reasons, blocked list in settings, «+ В друзья» on the result, week/season × all/friends leaderboards, «Лидеры» on the arena home |
| 0067 | [`0067-events-and-achievements-api.md`](0067-events-and-achievements-api.md) | Use the current backend API for competitive events and achievement reward claims. Event screens and profile claims confirmed. Badge selection deferred. |
| 0068 | [`0068-remaining-backend-integration.md`](0068-remaining-backend-integration.md) | Remaining backend integration scope and order. |
| 0069 | [`0069-offline-campaign.md`](0069-offline-campaign.md) | Automatic encrypted campaign packs, offline play without continue, and server-verified synchronization. |
| 0070 | [`0070-equipped-solo-effects.md`](0070-equipped-solo-effects.md) | Equipped Lottie effects in online and offline campaign and daily challenges. |
| 0071 | [`0071-ios-push-provider.md`](0071-ios-push-provider.md) | FCM for iOS push delivery. |
| 0072 | [`0072-offline-campaign-disabled.md`](0072-offline-campaign-disabled.md) | Temporarily disable offline campaign while retaining its implementation and saved data. |
| 0073 | [`0073-advertising-transition.md`](0073-advertising-transition.md) | Disable legacy advertising and agree on four server-verified rewarded placements. |
| 0074 | [`0074-launch-achievements.md`](0074-launch-achievements.md) | Approve 18 launch achievements, XP rewards, and publication order. |
| 0075 | [`0075-new-year-launch-content.md`](0075-new-year-launch-content.md) | Approve the New Year daily maps, showroom offers, and tournaments. |
| 0076 | [`0076-backend-questions-round-2.md`](0076-backend-questions-round-2.md) | AppLovin MAX with Yandex Advertising Network, decorative badges sold as in the spec, 300 offline coins a day, no captcha at launch. |
| 0077 | [`0077-remove-vk-id.md`](0077-remove-vk-id.md) | VK ID removed from the client; Yandex ID is the only OAuth provider; linked VK identities are hidden. |
| 0078 | [`0078-app-identifiers.md`](0078-app-identifiers.md) | `com.reckonpath.app` with `.dev` / `.preview` suffixes by `APP_VARIANT`. |
| 0079 | [`0079-screen-spacing-and-achievements.md`](0079-screen-spacing-and-achievements.md) | Bottom spacing, first-map editor safe area, and a separate achievements screen. |
| 0080 | [`0080-editor-performance-and-button-loading.md`](0080-editor-performance-and-button-loading.md) | Deferred, sliced bot norm in the level editor; `Button` loading state on request buttons; centred segmented labels breaking at hyphens; push delivery as a switch row; performance review report. |
| 0081 | [`0081-home-screen-design-alignment.md`](0081-home-screen-design-alignment.md) | Home screen aligned with design 19.x: hero subtitle and chips, event banner, inline friend challenge, weekly rank tile, app-wide grid background. |
| 0082 | [`0082-levels-screen-design-alignment.md`](0082-levels-screen-design-alignment.md) | Levels aligned with design 21.x: no top bar, titled locked rows, world header grid and display title, design current row, label/value level sheet. |
| 0083 | [`0083-daily-screen-design-alignment.md`](0083-daily-screen-design-alignment.md) | Daily aligned with design 20.x: placeholder board in the today card, streak track, compact leaderboard switch with medals; backend gaps recorded. |
| 0084 | [`0084-arena-home-design-alignment.md`](0084-arena-home-design-alignment.md) | Arena home aligned with design 13.x: hexagon league emblem, hero stat tiles, primary «В БОЙ», format line plurals, season track tiles, leaders card; backend `around` requirement. |
| 0085 | [`0085-shop-design-alignment.md`](0085-shop-design-alignment.md) | Shop aligned with design 22.x: skinned mini boards on field and element cards, server previews for the rest, `hero.shop` gradient, one-row card bottom. |
| 0086 | [`0086-profile-design-alignment.md`](0086-profile-design-alignment.md) | Profile aligned with design 23.x: wordmark and gear on top, gradient header, six statistics tiles, friends avatars, even collection grid; badges wait for the backend. |
| 0087 | [`0087-backend-design-fields.md`](0087-backend-design-fields.md) | Backend fields for the design adopted: event accent and standing, daily board preview, time, median, country tab, lost days, replay; arena neighbours; shop previews. |
| 0088 | [`0088-arena-match-design-alignment.md`](0088-arena-match-design-alignment.md) | Arena search, VS, match, preparation, result and 32.x states restyled per the design; emotes wait for the backend (#12). |
| 0089 | [`0089-leaderboards-design-alignment.md`](0089-leaderboards-design-alignment.md) | Leaderboards aligned with design 18.x: «Дейли» tab, «Страна» from the device region (hidden without a country), scope pills, top-3 cards, pinned row with rank, friends empty illustration, season summary restyle. |
| 0090 | [`0090-arena-map-editor-design-alignment.md`](0090-arena-map-editor-design-alignment.md) | Arena map editor and editor tutorial aligned with design 14.x and 30.2: palette swatches, format chip, status pill, primary save, bot check chip, «Стереть» in the tutorial; the training match waits for the backend (#14). |
| 0091 | [`0091-shop-items-in-arena.md`](0091-shop-items-in-arena.md) | Shop items in the arena: the rival's map in the rival's skins (or standard with «Чужие скины в PvP» off), my effects on my taps, targets and win, avatar and frame in the match cards, «Видно в матче» for every kind. |
| 0092 | [`0092-game-screen-design-alignment.md`](0092-game-screen-design-alignment.md) | Game screen aligned with design 5.1, 10.x, 11.x, 31.x: context line over the title, hint as a tile without bombs, bearing card with the flag, gradient star bar, pause restyle, white-thumb switch, rule icons. |
| 0093 | [`0093-level-result-design-alignment.md`](0093-level-result-design-alignment.md) | Level results aligned with design 6.x and 12.x: compact win sheet with a stats plate, coins in «Награда» and chips for XP and ◆, no double-for-ad, ◆-only continue with a shortfall line, glass bar after declining, «Как заработать» restyle. |
| 0094 | [`0094-shop-kind-filter.md`](0094-shop-kind-filter.md) | Showroom filter by item kind: chips from the server `subcategories` (order and titles), local filtering of the loaded catalog, «Все» first, reset on tab switch, combined with «Скрыть купленное». |
| 0095 | [`0095-backend-resync-0a68000.md`](0095-backend-resync-0a68000.md) | Backend re-sync to 0a68000: the backend switches emotes to the design keys `nice, wow, oops, luck, echo, thanks`; the «Эмоции» button is hidden in bot matches. |
| 0096 | [`0096-profile-brand-and-audio.md`](0096-profile-brand-and-audio.md) | Profile effects and up to three owned badges, Reckon Path icons, original sound pack and reward chest audit. |
| 0097 | [`0097-upbeat-music-and-reward-sounds.md`](0097-upbeat-music-and-reward-sounds.md) | More upbeat music, stronger final arena layer, and updated victory and currency sounds. |
| 0098 | [`0098-dark-signal-puzzle-theme.md`](0098-dark-signal-puzzle-theme.md) | The developer selected the brighter Dark Signal arrangement as the puzzle theme. |
| 0099 | [`0099-event-design-alignment.md`](0099-event-design-alignment.md) | Event list, details and map aligned with the competitive event flow and the available server fields. |
| 0100 | [`0100-custom-editor-design-alignment.md`](0100-custom-editor-design-alignment.md) | My levels and the custom editor aligned with the layouts. The visible Delete button stays in each row. |
| 0101 | [`0101-play-by-code-design-alignment.md`](0101-play-by-code-design-alignment.md) | Play by code aligned with design 27.6, including inline Paste and the challenge panel. |
| 0102 | [`0102-friends-empty-design-alignment.md`](0102-friends-empty-design-alignment.md) | Friends empty state has a sonar illustration and two empty avatar slots. |
| 0103 | [`0103-settings-design-alignment.md`](0103-settings-design-alignment.md) | Volume percentages in the settings row headers and a warning when system notifications are blocked. |
| 0104 | [`0104-system-screen-design-alignment.md`](0104-system-screen-design-alignment.md) | System screen visuals, app restart, and authenticated support after a render error. |
| 0105 | [`0105-account-screen-design-alignment.md`](0105-account-screen-design-alignment.md) | Sign-in, sign-up and account sheet layout with the existing authentication and deletion flow. |
| 0106 | [`0106-mentor-training-and-match-replay.md`](0106-mentor-training-and-match-replay.md) | Server mentor training and the step-by-step replay in match details. |
| 0107 | [`0107-tab-notification-dots.md`](0107-tab-notification-dots.md) | Status dots for daily, season rewards and new showroom drops. |
| 0108 | [`0108-event-details-and-arena-emotes.md`](0108-event-details-and-arena-emotes.md) | Personal event details and map metadata, PvP emotes and server-confirmed mute. |
| 0109 | [`0109-catalog-error-and-loading-states.md`](0109-catalog-error-and-loading-states.md) | Catalogue error diagnostics and content-shaped loading states with reduced-motion support. |
| 0110 | [`0110-animated-tile-catalogue-preview.md`](0110-animated-tile-catalogue-preview.md) | Use server previews for animated ×2 tiles, rocks and beacons in the catalogue. |
| 0111 | [`0111-client-statistics-and-reward-chest.md`](0111-client-statistics-and-reward-chest.md) | Adopt profile statistics, legacy progress comparison, release notes, Daily push navigation, and the reward chest interface and API. |
| 0112 | [`0112-avatar-collection-and-colors.md`](0112-avatar-collection-and-colors.md) | Themed avatar previews and equipped portraits, frame masks, and a color editor using static custom palettes. |
| 0113 | [`0113-bundles-and-fences.md`](0113-bundles-and-fences.md) | Server discounts, full bundle equipment and directional fence assets including PvP. |
| 0114 | [`0114-release-plan.md`](0114-release-plan.md) | План первого релиза и проверка сборок iOS и Android. |
| 0115 | [0115-limited-drop.md](0115-limited-drop.md) | LIMIT DROP в витрине и на игровом поле. |
| 0116 | [0116-eas-environments.md](0116-eas-environments.md) | Проект Expo, API и Firebase для development и preview. |
| 0117 | [0117-limited-drop-motion.md](0117-limited-drop-motion.md) | Анимации LIMIT DROP, маски и окончание продажи. |
| 0118 | [0118-hot-cold-cell-tints.md](0118-hot-cold-cell-tints.md) | Цветовая подсветка без стрелок в режиме «Горячо-холодно». |
| 0119 | [0119-economy-v2.md](0119-economy-v2.md) | Wallet, server rewards and an incremental rollout of Economy V2. |
| 0120 | [0120-release-audit-r1-answers.md](0120-release-audit-r1-answers.md) | Серверные тексты на RU/EN; якорь вкладок для возврата после ссылки; своя схема ссылок у dev и preview. |
| 0121 | [0121-release-audit-config-and-oauth.md](0121-release-audit-config-and-oauth.md) | OAuth-запрос без `redirectUri` и `state`; «Reckon Path», только iPhone, без `AD_ID` до рекламы, шифрование освобождено. |
| 0122 | [0122-release-audit-owner-answers.md](0122-release-audit-owner-answers.md) | Обязательный вход с заметками для ревью; монеты и изумруды за место в лиге сразу; кубки за рекламу закрытого сезона — в новом; отдельные условия использования; текст переигровки дейли; детали матча без даты вне истории; 10 с запаса на покупку; ревизию сборки в API не просим. |
| 0123 | [0123-maestro-e2e.md](0123-maestro-e2e.md) | Сквозные тесты Maestro на моках dev-сборки: 10 сценариев, локальный запуск только на Android (iOS — вручную), `testID`, очистка состояния. |
| 0124 | [0124-narrow-screen-layout.md](0124-narrow-screen-layout.md) | 360 pt и шрифт 130 %: переносы вместо обрезки, шапка без названия при нехватке места, фон навигации, формы числа целей в редакторе. |
| 0125 | [0125-store-screenshots.md](0125-store-screenshots.md) | Скриншоты магазинов: шесть сюжетов RU и EN с подписями, тёмная тема, размеры и источники кадров, баннер Google Play. |
| 0126 | [0126-sentry-deferred.md](0126-sentry-deferred.md) | Sentry подключаем перед открытым релизом; закрытая бета его не ждёт. |
| 0127 | [0127-ota-updates.md](0127-ota-updates.md) | `expo-updates` до беты: каналы `staging` и `production`, политика `fingerprint`, применение со следующего запуска. |
| 0128 | [0128-privacy-policy-and-age.md](0128-privacy-policy-and-age.md) | Черновики политики конфиденциальности, минимальный возраст 13 лет, первые страны — Россия и СНГ, сроки хранения после удаления аккаунта. |
| 0129 | [0129-delete-account-without-password.md](0129-delete-account-without-password.md) | Удаление аккаунта без пароля для игроков, вошедших только через Яндекс ID; `reauth_required` показывается в окне. |
| 0130 | [0130-ads-after-first-release.md](0130-ads-after-first-release.md) | Реклама — после первой публикации; «Сундук с наградой» скрыт, пока в сборке нет провайдера рекламы. |
| 0131 | [0131-store-names.md](0131-store-names.md) | Названия в App Store и Google Play: «Reckon Path: охота за сигналом» и «Reckon Path: Signal Hunt». |
| 0132 | [0132-legal-pages.md](0132-legal-pages.md) | Политика, условия и удаление аккаунта — HTML-страницы бэкенда; жалобы и согласия хранятся год; данные оператора — позже. |
| 0133 | [0133-publish-after-ip.md](0133-publish-after-ip.md) | Публикуем от ИП; документы ждут его данных. |
| 0134 | [0134-unknown-links.md](0134-unknown-links.md) | Ссылка на несуществующий экран открывает главный. |
| 0135 | [0135-friends-and-season-fields.md](0135-friends-and-season-fields.md) | Время последнего входа друга, «Отклонить» в профиле, порог сброса кубков с сервера, матч по `match_id` из вызова. |
| 0136 | [0136-analytics-and-integrity-deferred.md](0136-analytics-and-integrity-deferred.md) | Аналитика, App Attest и Play Integrity — после выхода первой версии; бета и публикация их не ждут. |
| 0137 | [0137-rewarded-ad-limits.md](0137-rewarded-ad-limits.md) | Лимиты рекламы: сундук 3 в сутки с перерывом 3 часа, победа 6, кампания 5, серия 2 за 7 дней; что изменить в клиенте при подключении рекламы. |
| 0138 | [0138-fence-announcement.md](0138-fence-announcement.md) | Озвучка заборов для скринридера: стороны, порядок, английские тексты. |
| 0139 | [0139-deletion-cancelled-text.md](0139-deletion-cancelled-text.md) | Сообщение после отмены удаления аккаунта: «Удаление отменено» / «Account deletion cancelled». |
| 0140 | [0140-search-cancelled-in-background.md](0140-search-cancelled-in-background.md) | Сворачивание приложения отменяет поиск соперника; текст об одной отрезанной клетке — в единственном числе. |

## Template

```md
# NNNN. <Topic>

Date: YYYY-MM-DD. Asked by: <agent/task>. Answered by: developer.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | … | … | Part N §x.y |

## Consequences

<What changes in code, rules, or docs because of these decisions.>
```
