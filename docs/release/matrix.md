# Проверка экранов и сценариев

Срез от 23.12.2026. [Порядок работы и находки](audit.md) · [План](README.md).

В колонках iOS и Android прочерк означает, что приёмка не зафиксирована. Для каждого прогона записывать дату, сборку, окружение, результат и ссылку на доказательство или номер дефекта. Частичные наблюдения на симуляторе перечислены в аудите. В этой таблице они не закрывают проверку релиза.

Отметки 23.12 — Debug-сборка на эмуляторе с хостингом, а не подписанный кандидат. Для R6 проверку повторить. Колонка iOS заполнена по прогону через idb на симуляторе. Офлайн, крупный шрифт и VoiceOver на iOS не проверялись.

## Маршруты

Из src/app взяты все файлы .tsx кроме двух _layout. Ссылка слева ведёт на маршрут, справа на реализацию. Для каждого проверить вход, возврат, ограничения до входа по 0060, загрузку, ошибку и повтор, обе темы и языки, крупный шрифт и озвучку на поддерживаемых устройствах. Проверить пустое состояние и потерю сети там, где они применимы.

| Маршрут | Реализация | iOS | Android |
| --- | --- | --- | --- |
| [`(tabs)/arena`](../../src/app/%28tabs%29/arena.tsx) | [arena-home](../../src/screens/arena-home) | 23.12 ✅ [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026) | 23.12 ✅ [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026), офлайн ✅ |
| [`(tabs)/index`](../../src/app/%28tabs%29/index.tsx) | [home](../../src/screens/home) | 23.12 ✅ [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026) | 23.12 ✅ [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026), офлайн ✅, сундук — REL-03 |
| [`(tabs)/levels`](../../src/app/%28tabs%29/levels.tsx) | [levels](../../src/screens/levels) | — | — |
| [`(tabs)/profile`](../../src/app/%28tabs%29/profile.tsx) | [profile](../../src/screens/profile) | 23.12 ✅ [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026), тёмная тема | 23.12 ✅ [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026) |
| [`(tabs)/shop`](../../src/app/%28tabs%29/shop.tsx) | [shop](../../src/screens/shop) | 23.12 ✅ [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026) | 23.12 ✅ [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026), офлайн ✅, REL-12 |
| [`account/code`](../../src/app/account/code.tsx) | [account](../../src/screens/account) | — | — |
| [`account/consents`](../../src/app/account/consents.tsx) | [account](../../src/screens/account) | — | — |
| [`account/email`](../../src/app/account/email.tsx) | [account](../../src/screens/account) | — | — |
| [`account/forgot`](../../src/app/account/forgot.tsx) | [account](../../src/screens/account) | — | — |
| [`account/password`](../../src/app/account/password.tsx) | [account](../../src/screens/account) | — | — |
| [`account/sign-in`](../../src/app/account/sign-in.tsx) | [account](../../src/screens/account) | — | 23.12 ✅ вход по e-mail на тестовом аккаунте, после выхода — REL-16 |
| [`account/sign-up`](../../src/app/account/sign-up.tsx) | [account](../../src/screens/account) | — | — |
| [`arena/history/[id]`](../../src/app/arena/history/%5Bid%5D.tsx) | [match-details](../../src/screens/match-details) | — | 24.12 ✅ preview, повтор и лог; дата — REL-37 [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| [`arena/map/[id]`](../../src/app/arena/map/%5Bid%5D.tsx) | [arena-map](../../src/screens/arena-map) | — | — |
| [`arena/match/[id]`](../../src/app/arena/match/%5Bid%5D.tsx) | [arena-match](../../src/screens/arena-match) | — | — |
| [`arena/onboarding`](../../src/app/arena/onboarding.tsx) | [arena-onboarding](../../src/screens/arena-onboarding) | — | — |
| [`arena/result/[id]`](../../src/app/arena/result/%5Bid%5D.tsx) | [arena-result](../../src/screens/arena-result) | — | — |
| [`arena/search`](../../src/app/arena/search.tsx) | [arena-search](../../src/screens/arena-search) | — | — |
| [`daily`](../../src/app/daily.tsx) | [daily](../../src/screens/daily) | 23.12 ✅ без игры [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026) | 23.12 ✅ без игры [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026), REL-13 |
| [`editor/[id]`](../../src/app/editor/%5Bid%5D.tsx) | [level-editor](../../src/screens/level-editor) | — | — |
| [`editor/index`](../../src/app/editor/index.tsx) | [my-levels](../../src/screens/my-levels) | — | — |
| [`editor/tryout`](../../src/app/editor/tryout.tsx) | [level-tryout](../../src/screens/level-tryout) | — | — |
| [`event-preview/[code]`](../../src/app/event-preview/%5Bcode%5D.tsx) | [events](../../src/screens/events) | — | 24.12 ✅ по ссылке preview, призы и «назад» [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| [`events/[code]/attempt/[id]`](../../src/app/events/%5Bcode%5D/attempt/%5Bid%5D.tsx) | [events](../../src/screens/events) | — | — |
| [`events/[code]/index`](../../src/app/events/%5Bcode%5D/index.tsx) | [events](../../src/screens/events) | — | 23.12 ✅ без вступления [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026), REL-13 |
| [`events/index`](../../src/app/events/index.tsx) | [events](../../src/screens/events) | 23.12 ✅ [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026) | 23.12 ✅ [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026), REL-13 |
| [`friends`](../../src/app/friends.tsx) | [friends](../../src/screens/friends) | — | 24.12 ✅ preview, список и поиск [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| [`leaderboards`](../../src/app/leaderboards.tsx) | [leaderboards](../../src/screens/leaderboards) | — | 24.12 ✅ preview, неделя, сезон, дейли [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| [`onboarding/language`](../../src/app/onboarding/language.tsx) | [language](../../src/screens/language) | — | — |
| [`play/[mode]/[id]`](../../src/app/play/%5Bmode%5D/%5Bid%5D.tsx) | [play](../../src/screens/play) | — | — |
| [`play/code`](../../src/app/play/code.tsx) | [level-tryout](../../src/screens/level-tryout) | — | — |
| [`play/index`](../../src/app/play/index.tsx) | [play-code](../../src/screens/play-code) | — | — |
| [`profile/achievements`](../../src/app/profile/achievements.tsx) | [achievements](../../src/screens/achievements) | — | 24.12 ✅ preview, только просмотр [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| [`profile/nickname`](../../src/app/profile/nickname.tsx) | [profile](../../src/screens/profile) | — | — |
| [`profile/statistics`](../../src/app/profile/statistics.tsx) | [profile-statistics](../../src/screens/profile-statistics) | — | 24.12 ✅ preview, три вкладки [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| [`settings/blocked-players`](../../src/app/settings/blocked-players.tsx) | [blocked-players](../../src/screens/blocked-players) | — | — |
| [`settings/deletion`](../../src/app/settings/deletion.tsx) | [settings](../../src/screens/settings) | — | — |
| [`settings/devices`](../../src/app/settings/devices.tsx) | [devices](../../src/screens/devices) | — | — |
| [`settings/index`](../../src/app/settings/index.tsx) | [settings](../../src/screens/settings) | 23.12 ✅ тема [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026), Player ID — REL-15 | 23.12 ✅ тема [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026), ссылка ✅ после REL-14, Player ID — REL-15 |
| [`settings/notifications`](../../src/app/settings/notifications.tsx) | [settings](../../src/screens/settings) | — | — |
| [`settings/support-history`](../../src/app/settings/support-history.tsx) | [settings](../../src/screens/settings) | — | — |
| [`system/banned`](../../src/app/system/banned.tsx) | [system](../../src/screens/system) | — | — |
| [`system/maintenance`](../../src/app/system/maintenance.tsx) | [system](../../src/screens/system) | — | — |
| [`system/update`](../../src/app/system/update.tsx) | [system](../../src/screens/system) | — | — |
| [`user/[id]`](../../src/app/user/%5Bid%5D.tsx) | [player-profile](../../src/screens/player-profile) | — | 24.12 ✅ preview, профиль друга [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| [`wallet`](../../src/app/wallet.tsx) | [wallet](../../src/screens/wallet) | 23.12 ✅ с главной, арены, витрины [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026). Ссылка reckonpath.dev://wallet ✅, холодный старт и «назад» ✅ (REL-14, REL-18) | 23.12 ✅ с главной, арены, витрины, офлайн, светлая тема, шрифт 1.3 [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026). Лист нехватки → кошелёк ✅ и обмен ✅ на тестовом аккаунте, REL-11, REL-17 |

## Сценарии

[Часть 11](../spec/11-scenarios-and-edge-cases.md) задаёт предусловия и ожидаемый результат. Ниже краткий указатель действий. Исключены 12 ADM. Ссылки на тесты найдены по буквальным ID в `*.test.ts` и `*.test.tsx` в src, packages/engine/src и packages/content/src. Проверить смысл каждого совпадения. Тест может упоминать ID только в комментарии, а тест без ID может проверять сценарий.

**Конфликты версий.** Для гостя и офлайн-кампании действуют 0060 и 0072. ACC-05–07 сверять с решением 0077. DLY-09, DLY-12, цены SHP и ADS сверить с 0119 и фактической версией сезона. Новые сценарии из economy-v2 проверять отдельно с префиксом EV2 в отчёте, например EV2/LVL-01. Их ID пересекаются со старой нумерацией. Не менять требования молча.

### ACC

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| ACC-01 | Запуск | [home-screen](../../src/screens/home/ui/home-screen.test.tsx) | — | 01.01 ✅ сначала вход (0060) [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| ACC-02 | Запуск | — | — | 01.01 ✅ немецкий язык → выбор RU/EN, запомнен [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| ACC-03 | Запуск → уровни 1–3 → включить сеть | — | 02.01 ⏸ офлайн-кампания выключена (0072) [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) | 02.01 ⏸ офлайн-кампания выключена (0072) [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) |
| ACC-04 | «Пропустить» | [home-screen](../../src/screens/home/ui/home-screen.test.tsx), [play-guides](../../src/screens/play/ui/play-guides.test.tsx) | 02.01 ✅ Debug, моки: пропущенное обучение не показывается снова [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) | 27.12 ✅ «Пропустить» в прогоне Maestro [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) |
| ACC-05 | Привязать новый Apple ID | — | 02.01 ⏸ гостей нет (0060), вход через Apple и Google не делаем (0019, 0077) [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) | 02.01 ⏸ гостей нет (0060), вход через Apple и Google не делаем (0019, 0077) [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) |
| ACC-06 | Войти в Google, уже привязанный к аккаунту (ур. 58) | — | 02.01 ⏸ гостей нет (0060), вход через Apple и Google не делаем (0019, 0077) [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) | 02.01 ⏸ гостей нет (0060), вход через Apple и Google не делаем (0019, 0077) [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) |
| ACC-07 | Новый телефон → вход через Apple | — | 02.01 ✅ Debug, моки: вход по почте вернул уровень 71 и балансы; входа через Apple нет (0019, 0077) [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) | — |
| ACC-08 | На A пройти ур. 20 на 3★, на B — на 1★ офлайн, затем синхронизация | — | 02.01 ⏸ офлайн-кампания выключена (0072); итог двух устройств зависит от сервера [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) | 02.01 ⏸ офлайн-кампания выключена (0072); итог двух устройств зависит от сервера [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) |
| ACC-09 | На A идёт матч, на B — «В бой» | — | 02.01 ✅ частично, Debug, моки: «В бой» открывает тот же матч; текста «на другом устройстве» нет, два устройства не проверены [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) | — |
| ACC-10 | Удалить аккаунт → войти снова через 10 дней | — | — | 01.01 ✅ удаление и отмена кнопкой; сообщение — REL-77, исправлено [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| ACC-11 | Прошло 30 дней | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| ACC-12 | Первая смена ника | [nickname-note](../../src/features/change-nickname/model/nickname-note.test.ts), [nickname-screen](../../src/screens/profile/ui/nickname-screen.test.tsx) | — | 01.01 ✅ бесплатно → ◆ 100 → дата; падение REL-71 исправлено, 02.01 ✅ Release [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| ACC-13 | Ник из стоп-листа / 2 символа / занятый (регистр не важен) | — | — | 01.01 ✅ 2 символа и занятый ник; стоп-лист — на сервере [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| ACC-14 | Открыть Арену | — | — | 01.01 ✅ причина и срок, остальные вкладки доступны [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| ACC-15 | Легитимный клиент обновляет токен старым refresh | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |

### LVL

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| LVL-01 | Тап по обычной клетке | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ A1 → 4 [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-02 | Повторный тап | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ ход не тратится, подсказка; у края поля — REL-69, исправлено [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-03 | Тап по скале | — | — | 30.12 ✅ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-04 | Тап рядом с забором | — | — | 30.12 ✅ числа с учётом забора [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-05 | Тап | — | — | 30.12 ✅ ручей, мост, ×2 [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-06 | Тап по соседней клетке | — | — | 30.12 ⏸ в кампании нет уровня с целью на ручье [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-07 | Тап | — | — | 30.12 ✅ старые числа приглушены [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-08 | Тап по бомбе | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ остаток 5 → 3 [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-09 | Тап по бомбе | [server-tap-events](../../src/entities/level/model/server-tap-events.test.ts), [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-10 | Бомба | — | — | 30.12 ✅ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-11 | Тап по цели | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ победа последним ходом, 1★ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-12 | Победа за 8 / 9 / 12 потраченных ходов (с бомбой считается 2) | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ 3★ / 2★ / 1★ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-13 | «+3 за рекламу» → досмотреть → победить | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-14 | «+3 за рекламу» → закрыть | [watch-rewarded-ad](../../src/entities/ad/model/watch-rewarded-ad.test.ts) | — | 30.12 ⏸ учебную рекламу нельзя закрыть раньше; есть тест [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-15 | Второе поражение | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ второго продолжения нет [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-16 | Поражение | — | — | 30.12 ✅ кнопка рекламы скрыта после двух [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-17 | «+3 за ◆ 15» | — | — | 30.12 ✅ нехватка изумрудов → лист [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-18 | Пройти на 3★ | — | — | 30.12 ✅ +8 за 2★ → 3★, повтор «—» [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-19 | Свернуть → убить приложение → открыть | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ ходы, число и флажок восстановлены [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-20 | Долгий тап по клетке → тап по флажку | [play-screen](../../src/screens/play/ui/play-screen.test.tsx) | — | 30.12 ✅ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-21 | Тап, у клетки два соседа с одинаково меньшим пеленгом | — | — | 30.12 ✅ порядок сторон [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-22 | Первый тап; затем бомба; затем тап | — | — | 30.12 ⏸ частично: «—», затем сравнение; уровня с бомбой в этом режиме нет [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-23 | Тап в списке | [levels-screen](../../src/screens/levels/levels-screen.test.tsx) | — | 30.12 ✅ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-24 | Победа | — | — | 30.12 ✅ +3 изумруда, следующий мир открыт; тема коллекции не проверена [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-25 | Открыть уровень | — | — | 30.12 ✅ один раз [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-26 | Пройти 5 уровней → сеть | [wallet-queries](../../src/entities/wallet/api/wallet-queries.test.ts), [top-bar](../../src/widgets/top-bar/ui/top-bar.test.tsx) | — | 30.12 ⏸ неприменимо: офлайн-кампания отключена (0072) [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-27 | Отправка | — | — | 30.12 ⏸ проверяется на сервере [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |
| LVL-28 | Главная | — | — | 30.12 ✅ [R1 №4](audit.md#прогон-r1-4--android-debug-сценарии-уровней-моки-30122026) |

### DLY

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| DLY-01 | Открыть дейли | — | 23.12 ✅ тот же уровень, что на Android [iOS R1 №1](audit.md#прогон-r1-1--ios-debug-хостинг-23122026) | 23.12 ✅ «Лесной берег» 7×7 [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026) |
| DLY-02 | Дождаться 03:00 | [day-key](../../src/entities/daily/model/day-key.test.ts), [daily-card](../../src/widgets/daily-card/ui/daily-card.test.tsx) | — | 02.01 ✅ день и таймер сменились в 00:00 UTC [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-03 | Закончить в 00:03 | — | — | 02.01 ⏸ заменено 0061 #11–12: «День закончился» [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-04 | «Сыграть ещё» → победа за меньшее число ходов | — | — | 24.12 ✅ переигровка без награды и топа, зачёт 2 хода сохранён [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026); подпись — REL-32 |
| DLY-05 | «Заново» | — | — | 02.01 ✅ предупреждение и «Attempt 2»; поражение не пишется (0061 #1) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-06 | Итог | — | — | 24.12 ⏸ рекламное продолжение скрыто (0061 #4); обычный итог ✅ «Place 1 of 1» [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| DLY-07 | Синхронизация | — | — | 02.01 ⏸ офлайн-дейли нет (0061 #1); без сети — «Нужна сеть» ✅ [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-08 | Синхронизация | — | — | 02.01 ⏸ офлайн-дейли нет (0061 #1) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-09 | «Восстановить за рекламу» | [restore-offer](../../src/features/restore-streak/model/restore-offer.test.ts), [use-restore-streak](../../src/features/restore-streak/model/use-restore-streak.test.tsx), [daily-screen](../../src/screens/daily/ui/daily-screen.test.tsx) | — | 02.01 ✅ за 30 изумрудов: 12 → 13; за рекламу скрыто, пластыря нет (0061 #4, #7) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-10 | Пропуск → открыть дейли | [restore-offer](../../src/features/restore-streak/model/restore-offer.test.ts), [daily-screen](../../src/screens/daily/ui/daily-screen.test.tsx) | — | 02.01 ✅ [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-11 | Открыть дейли | [streak-summary](../../src/entities/streak/model/streak-summary.test.ts), [restore-offer](../../src/features/restore-streak/model/restore-offer.test.ts) | — | 02.01 ✅ серия 0, лучшая 19 [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-12 | Победа в дейли | — | — | 02.01 ✅ серия 7; бейджа нет (0061 #10) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-13 | Завтра открыть офлайн (переопределения загружены сегодня) | — | — | 02.01 ⏸ офлайн-дейли нет (0061 #1) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-14 | — | — | — | 02.01 ⏸ пуши — на телефоне [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| DLY-15 | Открыть | [day-leaderboard](../../src/widgets/day-leaderboard/ui/day-leaderboard.test.tsx) | — | 23.12 ⚠️ частично: поле не раскрыто, «Your rank — after your attempt», топа и медианы не видно — проверить на дне с результатами [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026); 24.12 ✅ до попытки без спойлеров, после — своя строка с временем [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |

### PVP

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| PVP-01 | A тапает обычную клетку на карте B | — | — | 01.01 ✅ [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-02 | A пытается тапнуть | — | — | 01.01 ✅ запрос не уходит [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-03 | A попадает на бомбу | — | — | 01.01 ✅ пропуск хода [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-04 | B тоже подрывается первым из двух ходов | — | — | 01.01 ✅ [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-05 | — | — | — | 01.01 ✅ «(1/3)» [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-06 | Третий тайм-аут | — | — | 01.01 ✅ поражение [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-07 | A делает ход вовремя | — | — | 01.01 ⏸ заменено 0060 #9: тайм-ауты считаются за весь матч [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-08 | — | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-09 | A находит вторую, у B на один ход меньше | — | — | 01.01 ✅ [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-10 | B находит её | — | — | 01.01 ✅ ничья [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-11 | B не находит / попадает на бомбу / тайм-аут | — | — | 01.01 ✅ [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-12 | — | — | — | 01.01 ✅ [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-13 | — | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-14 | — | — | — | 01.01 ✅ лимит ходов [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-15 | A сдаётся | — | — | 01.01 ✅ [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-16 | A возвращается | — | — | 01.01 ✅ надпись о переподключении; сдвиг поля — REL-78, исправлено [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-17 | — | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-18 | 30 с | — | — | 01.01 ✅ экран аннулирования [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-19 | Убить под `game` с этим матчем | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-20 | A сворачивает приложение на 20 с | — | — | 01.01 ✅ состояние восстановлено [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-21 | Android «назад» | — | — | 01.01 ✅ окно «Give up?», таймер идёт [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-22 | Экран итога | [rewards-of](../../src/screens/arena-result/model/rewards-of.test.ts) | — | 01.01 ✅ [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-23 | — | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-24 | Поражение − 30 | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-25 | Четвёртая победа | [rewards-of](../../src/screens/arena-result/model/rewards-of.test.ts) | — | 01.01 ✅ +3 изумруда [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-26 | Сезон сменился во время матча | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-27 | Эмоция 2 раза за 3 с | — | — | 01.01 ✅ отправка и приём; пауза между эмоциями — тестом [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-28 | Просмотр WS-сообщений | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-29 | Ход A | — | — | 01.01 ✅ значок бомбы [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-30 | Начало хода | — | — | 01.01 ⏸ частично: таймеры 5, 10 и 20 с; размеры поля зависят от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| PVP-31 | Старт матча с ботом | — | — | 01.01 ✅ [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |

### ARN

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| ARN-01 | Открыть Арену | [arena-unlock](../../src/features/arena-access/model/arena-unlock.test.ts) | — | 24.12 ✅ preview, главная арены [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| ARN-02 | «В бой» | [account-store](../../src/entities/session/model/account-store.test.ts) | — | 02.01 ⏸ гостей нет (0060, 0072) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-03 | «В бой» | — | — | 02.01 ⏸ карту выбирают на подготовке к матчу; арена без карты не проверена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-04 | «В бой» со старой картой | — | — | 02.01 ✅ отказ сервера: «Fix your map before the match» [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-05 | «В бой» | — | — | 02.01 ✅ на моках; подбор по кубкам — сервер [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-06 | «В бой», ждать | — | — | 02.01 ✅ «Play vs a map» с 10 с, тренировочный соперник с 20 с [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-07 | «Отмена» / сворачивание | — | — | 02.01 ✅ «Отмена» и сворачивание (REL-80 исправлен) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-08 | Снова в поиск, других нет | — | — | 02.01 ⏸ зависит от сервера [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-09 | Оба в поиске | — | — | 02.01 ⏸ зависит от сервера [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-10 | 20 матчей | — | — | 02.01 ⏸ зависит от сервера [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-11 | «Против карты» | — | — | 02.01 ⏸ зависит от сервера [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-12 | Решить за 9 / 11 / 13 ходов (бомба и тайм-аут = +1) | — | — | 02.01 ⏸ зависит от сервера [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-13 | — | — | — | 02.01 ⏸ зависит от сервера [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-14 | Поставить 5-ю бомбу на 7×7 (лимит 4) | [map-edit](../../src/entities/arena-map/model/map-edit.test.ts), [arena-map-screen](../../src/screens/arena-map/ui/arena-map-screen.test.tsx) | — | 02.01 ✅ «Limit: 4» (REL-79 исправлен) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-15 | Поставить 4-ю бомбу | [map-edit](../../src/entities/arena-map/model/map-edit.test.ts) | — | 02.01 ✅ лимит 3 (REL-79 исправлен) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-16 | Заборами отрезать угол поля | — | — | 02.01 ✅ подсветка и черновик (REL-79 исправлен) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-17 | Цель на скалу / бомба на цель / мост не на ручей | [map-edit](../../src/entities/arena-map/model/map-edit.test.ts), [arena-map-screen](../../src/screens/arena-map/ui/arena-map-screen.test.tsx) | — | 02.01 ✅ (REL-79 исправлен) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-18 | «Назад» | — | — | 02.01 ✅ [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-19 | RANDOM × 20 | — | — | 02.01 ⏸ случайную карту даёт сервер [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-20 | Сохранение / вход в очередь | — | — | 02.01 ⏸ зависит от сервера [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ARN-21 | «Забрать» дважды быстро | — | — | 02.01 ✅ один запрос, награда одна [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |

### SHP

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| SHP-01 | Купить | [purchase-item-mutation](../../src/entities/item/api/purchase-item-mutation.test.ts), [use-purchase-item](../../src/features/purchase-item/model/use-purchase-item.test.tsx), [shop-purchase](../../src/screens/shop/ui/shop-purchase.test.tsx) | — | 01.01 ✅ 2640 → 960 [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-02 | Купить | [purchase-item-mutation](../../src/entities/item/api/purchase-item-mutation.test.ts), [use-purchase-item](../../src/features/purchase-item/model/use-purchase-item.test.tsx), [shop-purchase](../../src/screens/shop/ui/shop-purchase.test.tsx) | — | 01.01 ✅ лист нехватки [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-03 | Повтор с тем же ключом | [purchase-item-mutation](../../src/entities/item/api/purchase-item-mutation.test.ts), [use-purchase-item](../../src/features/purchase-item/model/use-purchase-item.test.tsx) | — | 01.01 ⏸ есть тесты [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-04 | — | [purchase-item-mutation](../../src/entities/item/api/purchase-item-mutation.test.ts), [shop-purchase](../../src/screens/shop/ui/shop-purchase.test.tsx) | — | 01.01 ✅ один запрос [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-05 | Купить со старым кэшем | [purchase-item-mutation](../../src/entities/item/api/purchase-item-mutation.test.ts), [use-purchase-item](../../src/features/purchase-item/model/use-purchase-item.test.tsx) | — | 01.01 ✅ без списания; сообщение под шторкой — REL-74, исправлено [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-06 | Запрос в 12:00:08 / 12:00:15 | [purchase-item-mutation](../../src/entities/item/api/purchase-item-mutation.test.ts), [use-purchase-item](../../src/features/purchase-item/model/use-purchase-item.test.tsx), [shop-purchase](../../src/screens/shop/ui/shop-purchase.test.tsx) | — | 01.01 ✅ «Offer has ended» [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-07 | Два игрока покупают одновременно | [use-purchase-item](../../src/features/purchase-item/model/use-purchase-item.test.tsx), [shop-purchase](../../src/screens/shop/ui/shop-purchase.test.tsx) | — | 01.01 ✅ «Sold out» [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-08 | Открыть превью | [purchase-item-mutation](../../src/entities/item/api/purchase-item-mutation.test.ts), [shop-purchase](../../src/screens/shop/ui/shop-purchase.test.tsx) | — | 01.01 ✅ цена не ниже 30 % [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-09 | Открыть набор | [shop-purchase](../../src/screens/shop/ui/shop-purchase.test.tsx) | — | 01.01 ✅ «Complete», надеть набор [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-10 | Экипировать → открыть уровень | [use-board-skin](../../src/widgets/board/model/use-board-skin.test.tsx) | — | 01.01 ✅ обе темы [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-11 | Открыть уровень | [use-board-skin](../../src/widgets/board/model/use-board-skin.test.tsx) | — | 01.01 ⏸ есть тест [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-12 | Победа в PvP | — | — | 01.01 ✅ скин соперника; эффекты скрыты (0022) [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |
| SHP-13 | Открыть витрину | — | — | 01.01 ⏸ зависит от сервера [R1 №5](audit.md#прогон-r1-5--android-debug-вход-арена-и-витрина-моки-01012027) |

### ADS

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| ADS-01 | Досмотреть | [ad-queries](../../src/entities/ad/api/ad-queries.test.ts), [watch-rewarded-ad](../../src/entities/ad/model/watch-rewarded-ad.test.ts) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-02 | — | [watch-rewarded-ad](../../src/entities/ad/model/watch-rewarded-ad.test.ts) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-03 | — | [ad-queries](../../src/entities/ad/api/ad-queries.test.ts) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-04 | Лист «Как заработать» | [ad-queries](../../src/entities/ad/api/ad-queries.test.ts), [watch-rewarded-ad](../../src/entities/ad/model/watch-rewarded-ad.test.ts) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-05 | Пройти 3 уровня | [interstitial-rule](../../src/entities/ad/model/interstitial-rule.test.ts), [use-interstitial](../../src/features/show-interstitial/model/use-interstitial.test.tsx) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-06 | 3-й завершённый уровень | [interstitial-rule](../../src/entities/ad/model/interstitial-rule.test.ts), [use-interstitial](../../src/features/show-interstitial/model/use-interstitial.test.tsx) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-07 | Завершить уровень | [interstitial-rule](../../src/entities/ad/model/interstitial-rule.test.ts), [use-interstitial](../../src/features/show-interstitial/model/use-interstitial.test.tsx) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-08 | Первая реклама | [prepare-ads-consent](../../src/entities/ad/model/prepare-ads-consent.test.ts) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-09 | Любая реклама | — | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| ADS-10 | «+3 за рекламу» | [watch-rewarded-ad](../../src/entities/ad/model/watch-rewarded-ad.test.ts) | — | 02.01 ⏸ реклама не подключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |

### FRN

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| FRN-01 | «Добавить друга» | — | — | 02.01 ⏸ гостей нет (0060, 0072) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-02 | Поиск по нику «kir» | [add-friend-sheet](../../src/widgets/add-friend-sheet/ui/add-friend-sheet.test.tsx) | — | 24.12 ✅ «tes» → test2 «Friends», test3 «Add» [R1 №3](audit.md#прогон-r1-3--android-debug-сценарии-матрицы-24122026) |
| FRN-03 | B отправляет заявку A | [add-friend-sheet](../../src/widgets/add-friend-sheet/ui/add-friend-sheet.test.tsx) | — | 02.01 ✅ [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-04 | Принять ещё одну заявку | [friends-screen](../../src/screens/friends/ui/friends-screen.test.tsx), [add-friend-sheet](../../src/widgets/add-friend-sheet/ui/add-friend-sheet.test.tsx) | — | 02.01 ✅ «Friend limit reached (200)» [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-05 | Установка → онбординг → привязка | — | — | 02.01 ⏸ установка по ссылке — на телефоне [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-06 | Переход по ссылке | — | — | 02.01 ⏸ зависит от сервера [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-07 | «Вызвать», друг принимает | — | — | 02.01 ✅ входящий вызов открыл дружеский матч [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-08 | «Вызвать» | — | — | 02.01 ✅ кнопка неактивна; отказ — «can’t play right now» [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-09 | 60 с без ответа | [friends-challenge](../../src/screens/friends/ui/friends-challenge.test.tsx) | — | 02.01 ✅ «No answer from Kira» [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-10 | Друг открывает push через 2 мин | — | — | 02.01 ✅ «This challenge is no longer active» из плашки; открытие из пуша — на телефоне [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| FRN-11 | Заблокировать друга | [friends-screen](../../src/screens/friends/ui/friends-screen.test.tsx), [player-profile-actions](../../src/screens/player-profile/ui/player-profile-actions.test.tsx) | — | 02.01 ✅ дружба снята, в поиске нет [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |

### NET

| ID | Действие | Тесты с ID | iOS | Android |
| --- | --- | --- | --- | --- |
| NET-01 | Запуск | [root-stack](../../src/application/navigation/root-stack.test.tsx), [update-screen](../../src/screens/system/ui/update-screen.test.tsx) | — | 02.01 ✅ [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-02 | Запуск | [root-stack](../../src/application/navigation/root-stack.test.tsx), [system-notice-store](../../src/entities/app-config/model/system-notice-store.test.ts) | — | 02.01 ✅ «Later» скрыл лист; сутки не ждали [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-03 | Любой запрос | [use-system-signal-refetch](../../src/application/query/use-system-signal-refetch.test.tsx) | — | 02.01 ✅; во время матча не проверено [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-04 | Запуск | [root-stack](../../src/application/navigation/root-stack.test.tsx), [maintenance-screen](../../src/screens/system/ui/maintenance-screen.test.tsx) | — | 02.01 ✅ экран и «Check again»; офлайн-кампания выключена [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-05 | «В бой» | — | — | 02.01 ⏸ закрыто экраном техработ, плашки нет (0033 #12) [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-06 | Открыть Витрину / Лидерборды | [shop-screen](../../src/screens/shop/ui/shop-screen.test.tsx) | — | 23.12 ✅ витрина из кэша с пометкой [R1 №1](audit.md#прогон-r1-1--android-debug-хостинг-23122026), покупка не нажималась |
| NET-07 | Матч | — | — | 02.01 ✅ задержка 1 с [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-08 | Дейли и матч | — | — | 02.01 ✅ часы сервера на 2 ч впереди телефона [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-09 | — | [session-api](../../src/entities/session/api/session-api.test.ts) | — | 02.01 ⏸ проверяется тестом [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-10 | Перезапуск приложения | — | 26.12 ✅ пробное обновление на Release preview [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) | 26.12 ✅ пробное обновление на Release preview [R1 №7](audit.md#прогон-r1-7--iphone-аккаунт-шторки-и-редакторы-02012027) |
| NET-11 | Вернуться | — | — | 02.01 ✅ уровень: «Continue or start over?»; матч — PVP-20 [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
| NET-12 | RU → EN | [change-language](../../src/features/change-language/model/change-language.test.ts), [settings-screen](../../src/screens/settings/ui/settings-screen.test.tsx) | 24.12 ✅ RU ↔ EN без перезапуска после REL-20; события ждут REL-13 | 24.12 ✅ после исправления REL-20: интерфейс и названия уровней без перезапуска; события ждут REL-13 [R1 №2](audit.md#прогон-r1-2--android-debug-хостинг-24122026) |
| NET-13 | — | [system-theme](../../src/shared/theme/system-theme.test.ts) | — | 02.01 ✅ [R1 №6](audit.md#прогон-r1-6--android-debug-дейли-друзья-карты-и-сеть-моки-02012027) |
