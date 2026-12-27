# Аудит готовности Reckon Path к выпуску

23.12.2026 · [Очередь работ](README.md) · [Матрица](matrix.md)

**Вердикт — выпуск пока не подтверждён.** Первый проход: инвентаризация, автоматические проверки и эксперимент REL-02. Второй проход: [прогон R1 №1](#прогон-r1-1--android-debug-хостинг-23122026) на Android Debug с хостингом. Пройдены кошелёк, дейли, арена, события, профиль, офлайн, тема и крупный шрифт. Затем [прогон на iOS](#прогон-r1-1--ios-debug-хостинг-23122026) через idb: кошелёк, навигация, дейли, события, профиль, темы. Счёт основного игрока не менялся. Обмен и лист нехватки пройдены на отдельном тестовом аккаунте, вступление в событие, игра и покупки не запускались.

## Находки в порядке устранения

| ID | Приоритет и основание | Наблюдение | Проверка для закрытия |
| --- | --- | --- | --- |
| REL-01 | До публикации, конфигурация | По [0116](../decisions/0116-eas-environments.md) для production не зафиксированы URL и Firebase. Удалённая конфигурация EAS в этом проходе не проверялась. В [env.ts](../../src/shared/config/env.ts) пустой URL допустим, в [api-client.ts](../../src/shared/api/api-client.ts) Release всё равно получает реальный транспорт с базой /v1. | Подтвердить EAS без вывода секретов. Проверять обязательный адрес при сборке. Подписанные iOS и Android без Metro открывают production, проходят вход и WSS. Нет данных dev. |
| REL-02 | До покупок, воспроизведено | При исчезновении платёжного канала клиент блокирует весь обмен без созданного заказа. Подробности ниже. | Добавить постоянный регрессионный тест. Не сохранять заведомо неотправленную операцию. Проверить неопределённый результат после отправки отдельно. |
| REL-03 | До рекламы, код + dev | На dev 404 для размещений. Провайдер подтверждаемых попыток на реальном API равен null в [current-ads-provider.ts](../../src/shared/ads/current-ads-provider.ts). [Сундук](../../src/features/reward-chest/ui/reward-chest.tsx) скрывается только при явном enabled=false. При 404 видна карточка с локальными вариантами и недоступным просмотром. **Подтверждено на устройстве 23.12** — главная показывает «Reward chest». Лист открывается с шансами 60/25/12/3 %, «No ad available right now» и неактивной «Watch ad» ([снимок](evidence/2026-12-23-r1-android/04-chest-ad-unavailable.jpg)). На хостинге все маршруты /ads/* отвечают 404 даже без токена, соседние защищённые — 401. Группа не зарегистрирована. | Согласовать состояние при 404 и отсутствующем SDK с 0111/0119. Проверить доступность, лимиты, отмену и начисление по серверному подтверждению для пяти размещений. **27.12, [0130](../decisions/0130-ads-after-first-release.md):** карточка «Сундук» скрыта, пока провайдер рекламы не подключён; тест в [reward-chest.test](../../src/features/reward-chest/ui/reward-chest.test.tsx), на устройстве не проверено. Остальное — вместе с рекламой. |
| REL-04 | До наград PvP, код Go | В 51277e0 функция eligibleLosses использует первую тройку, а проверка требует совпадения третьего ID с текущим. При пропуске третьего поражения четвёртое может не подойти. Мок допускает перенос. Общее размещение не подтверждает право конкретного матча. | Бэкенд и клиент проверяют третье и четвёртое поражения, пропуск, сдачу, AFK и отсутствие повторной выдачи. См. EV2-6/7. |
| REL-05 | До архивных наград, код | В [списке событий](../../src/screens/events/ui/events-screen.tsx) для старой записи без кода используется кэш отдельного события. На новом устройстве его может не быть. Ответ с пустым списком на dev этот сценарий не проверяет. | Получить код в API либо согласовать стабильный переход по ID. Проверить доступ с чистого устройства и после дедлайна. См. EV2-1/2/3/8. |
| REL-06 | Исправлено 26.12, на устройстве не проверено | [PastSeasons](../../src/screens/arena-home/ui/past-seasons.tsx) при первой ошибке списка возвращает null. [EventsScreen](../../src/screens/events/ui/events-screen.tsx) подставляет пустой массив при ошибке запроса архива. Результат похож на отсутствие наград. | Ошибка загрузки прошлых сезонов и завершённых событий показывает текст и «Повторить», основная страница остаётся; пустой ответ и 404 старого сервера по-прежнему скрывают блок. Тесты в [arena-home-screen.test](../../src/screens/arena-home/ui/arena-home-screen.test.tsx) и [event-screen.test](../../src/screens/events/ui/event-screen.test.tsx). |
| REL-07 | До покупок, код | [allowedChannel](../../src/screens/wallet/model/use-commerce.ts) использует страну профиля и [installStoreOf](../../src/shared/config/install-store.ts). Любой неизвестный установщик Android определяется как playMarket. Этого недостаточно для подтверждения права на внешнюю оплату. | До согласования оставить EXPO_PUBLIC_YOOKASSA_MARKETS пустым. Проверить серверное ограничение, неизвестный источник, смену страны и запрет каналов по магазинам. |
| REL-08 | До подачи, проверка правил | [0077](../decisions/0077-remove-vk-id.md) оставляет Яндекс ID единственным OAuth. При его включении на iOS оценить применимость [Apple §4.8](https://developer.apple.com/app-store/review/guidelines/#login-services). Для Play проверить URL запроса удаления аккаунта и данных [по правилам Google](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) вместе с экраном удаления. | Зафиксировать допустимый вариант входа для конкретной сборки и проверенный публичный URL. Добавление нового провайдера требует решения. |
| REL-09 | До беты, пробел проверки | Старое падение iOS Release не повторилось на чистом симуляторе по 0114. Для Android проверяли локальный APK с отладочной подписью. Первый запуск без API давал разные экраны. В прошлом прогоне было системное окно ссылки на iOS. | Чистые установки и обновление подписанных сборок. Проверить URL возврата OAuth при совместной установке dev и preview, вход и восстановление сессии. |
| REL-10 | До беты, инфраструктура | В package.json нет прямых зависимостей Sentry, expo-updates и нативного MAX. В modules присутствуют install-source и media-playback-state. Подтверждения работы аналитики, App Attest и Play Integrity нет. Firebase Messaging и expo-notifications присутствуют, доставка не подтверждена. | R3–R5. Получить тестовое событие с версией сборки, отладочные символы, игровой отчёт, результат проверки устройства и тестовый push на каждой платформе. Согласовать исключения отдельно. |
| REL-11 | Исправлено в клиенте, Android ✅ | В EN валюта называется по-разному. Заголовки «Exchange emeralds», «Not enough emeralds», на кнопках обмена «10 gems → 200 coins». В [en.json](../../src/shared/i18n/locales/en.json) «gems» в строках 246, 248, 1508, 1623, 1626, 1630. [Часть 5](../spec/05-ui-texts.md) `currency.emeralds` задаёт «Emeralds».  **Исправлено 24.12:** шесть EN-строк (`ads.chest.gems`, `ads.chest.gemsWon`, `competition.gems`, `economy.dayStep`, `economy.promotion`, `economy.placement`) называют валюту «emeralds»; тест [currency-name](../../src/shared/i18n/currency-name.test.ts) не пускает «gems» в EN-тексты. Кошелёк на Android: «10 emeralds → 200 coins», подписи помещаются ([39](evidence/2026-12-23-r1-android/39-rel11-emeralds.jpg)). | Посмотреть на EN лист сундука, итоги матча, награды сезона и дейли, когда будут данные. |
| REL-12 | Исправлено в клиенте, Android ✅ | Кнопка лимитированного дропа на витрине показывает «Vie» вместо «View» без многоточия. Шаги: открыть витрину → отключить сеть (баннер скрывается) → включить сеть. Баннер появляется с обрезанной подписью, переключение вкладок не помогает. При первом открытии подпись полная. [Снимок](evidence/2026-12-23-r1-android/12-drop-button-clipped.jpg), [DropBanner](../../src/screens/shop/ui/drop-banner.tsx).  24.12 воспроизведено и в preview (Release), 3 из 3. Причина — устаревший замер подписи при повторном монтировании: ширина текста узкая, слово обрезается даже с `numberOfLines={1}` и ужатием. Не помогли: статическая типографика вместо вариантов Unistyles, `textBreakStrategy="simple"`, пересоздание кнопки по товару. **Исправлено:** у кнопки без иконки подпись занимает всю ширину кнопки (`alignSelf: stretch` + `flexGrow`), поэтому её ширина не зависит от замера; тест [button](../../src/shared/ui/button/button.test.tsx). Android: два цикла «нет сети → сеть» — «View» полная ([37](evidence/2026-12-23-r1-android/37-rel12-before.jpg) до, [38](evidence/2026-12-23-r1-android/38-rel12-fixed.jpg) после); главная, арена, кошелёк на Android и iOS выглядят как раньше. | Повторить на подписанной preview после пересборки. Кнопки с иконкой не менялись. |
| REL-13 | До беты, требование NET-12 | При EN-интерфейсе названия и описания событий, названия карт событий и название дейли приходят по-русски ([события](evidence/2026-12-23-r1-android/05-events-ru-in-en.jpg), [карты](evidence/2026-12-23-r1-android/06-event-detail-map-titles.jpg), [дейли](evidence/2026-12-23-r1-android/07-daily.jpg)). Клиент отправляет Accept-Language и X-Locale. У событий и достижений на бэкенде одно поле title, карты события сервер называет «Карта %d». NET-12 требует серверные тексты событий на EN. Внесено в [реестр как R1-1](../backend-discrepancies.md#release-audit-r1-hosting-2026-12-23). | **Решено ([0120](../decisions/0120-release-audit-r1-answers.md) #1):** бэкенд отдаёт RU/EN для событий, карт событий, дейли и достижений, требование — в [backend-todo](../backend-handoff/backend-todo.md). После деплоя проверить NET-12 на EN и RU. |
| REL-14 | Исправлено в клиенте, Android ✅, iOS ✅ | После перехода по ссылке reckonpath://wallet или reckonpath://settings из работающего приложения системная «назад» на Android закрывает приложение вместо возврата во вкладки. Якорного маршрута в роутере нет. Требования поведение после ссылки не задают. Затронет приглашения FRN-06, push FRN-10 и превью событий. **Решено ([0120](../decisions/0120-release-audit-r1-answers.md) #2)**, как принято в приложениях: экран по ссылке ложится поверх вкладок. В [_layout.tsx](../../src/app/_layout.tsx) добавлен `unstable_settings = { anchor: "(tabs)" }`. Проверено на Android 23.12: reckonpath://wallet и reckonpath://events/WMP33USG → «назад» → главная ([22](evidence/2026-12-23-r1-android/22-deeplink-wallet.jpg), [23](evidence/2026-12-23-r1-android/23-deeplink-back-to-tabs.jpg)). Холодный старт без входа по-прежнему открывает вход. На iOS 23.12 после REL-18: холодный старт по reckonpath.dev://wallet открывает кошелёк, «назад» → главная ([14](evidence/2026-12-23-r1-ios/14-cold-start-wallet.jpg), [15](evidence/2026-12-23-r1-ios/15-back-to-tabs.jpg)). | Повторить для ссылок из push и приглашений, когда будут тестовые данные. |
| REL-15 | Исправлено в клиенте, Android ✅, iOS ✅ | В настройках, раздел About, подпись «Player ID» сжимается длинным идентификатором. На Android она выводится по одной букве в столбик ([20](evidence/2026-12-23-r1-android/20-player-id-wrap.jpg)), на iOS не видна совсем ([12](evidence/2026-12-23-r1-ios/12-player-id-hidden.jpg)).  **Причина:** у подписи `flex: 1` (база 0), у ID база — его длина, поэтому при нехватке места сжималась только подпись. **Исправлено 24.12** в [about-group.tsx](../../src/screens/settings/ui/about-group.tsx): ID в своём блоке `flex: 1` делит строку с подписью. Длинный ID сокращается в клиенте до «первые 8…последние 6» ([shorten-player-id.ts](../../src/screens/settings/model/shorten-player-id.ts)): системное многоточие на Android в Release срезало последний знак. По тапу копируется полный ID. Тест [about-group](../../src/screens/settings/ui/about-group.test.tsx). iOS RU обычный и XXXL, Android EN: подпись целиком, ID «7ca242d…bef8ed3» ([34](evidence/2026-12-23-r1-ios/34-rel15-player-id.jpg), [40](evidence/2026-12-23-r1-android/40-rel15-player-id.jpg)). | — |
| REL-16 | Исправлено в клиенте, на устройстве не проверено | После «Sign out» экран входа показывает стрелку «назад», а нажатие ничего не делает. В dev-сборке появляется «The action 'GO_BACK' was not handled» ([21](evidence/2026-12-23-r1-android/21-sign-in-dead-back.jpg)). [sign-in-screen.tsx](../../src/screens/account/ui/sign-in-screen.tsx) берёт `router.canGoBack()` при рендере. С якорем и без него поведение одинаковое. При холодном старте стрелки нет.  **Исправлено 24.12:** экраны входа и регистрации берут «назад» из актуального состояния корневого стека ([use-can-go-back.ts](../../src/screens/account/model/use-can-go-back.ts)): после выхода закрытые экраны убраны, перед входом ничего нет — стрелки нет; при переходе на вход из приложения стрелка остаётся. Тесты в [sign-in-screen.test](../../src/screens/account/ui/sign-in-screen.test.tsx). | Проверить на устройстве: «Выйти» → вход без стрелки; нужен вход заново в тестовый аккаунт. |
| REL-18 | Исправлено в конфигурации, iOS ✅, Android ✅ | dev и preview регистрируют одну схему `reckonpath` (и `exp+reckonpath`): схема задана только в app.json, [app.config.ts](../../app.config.ts) её для вариантов не меняет. На симуляторе с обеими сборками iOS отдал reckonpath://wallet старой preview, и та показала «Unmatched Route» ([07](evidence/2026-12-23-r1-ios/07-deeplink-opened-by-preview.jpg)). Ссылки из push, приглашений, OAuth-возврата и превью событий при совместной установке попадут в случайный вариант. Это конкретизирует REL-09 и 0078 («варианты ставятся рядом»). **Решено ([0120](../decisions/0120-release-audit-r1-answers.md) #3):** схема получает суффикс варианта — `reckonpath`, `reckonpath.dev`, `reckonpath.preview` ([app.config.ts](../../app.config.ts)). Бэкенд ссылок `reckonpath://` не формирует. Проверено на iOS 23.12 после пересборки dev: reckonpath.dev://wallet открыла dev-сборку ([13](evidence/2026-12-23-r1-ios/13-dev-scheme-opens-dev.jpg)). На Android после пересборки dev: reckonpath.dev://wallet → кошелёк, «назад» → главная ([25](evidence/2026-12-23-r1-android/25-dev-scheme-wallet.jpg)); старую reckonpath:// предлагают только preview и com.anonymous.ReckonPath, собранные до изменения ([24](evidence/2026-12-23-r1-android/24-old-scheme-not-dev.jpg)). Схема запуска dev-клиента `exp+reckonpath` осталась общей: она из slug, на неё iOS тоже спрашивает «Открыть в приложении». Preview пересобрана 23.12 (Release, API хостинга, отдельная копия по 0114): на iOS reckonpath.preview://wallet приняла preview, без входа остался экран входа по 0060 ([16](evidence/2026-12-23-r1-ios/16-preview-scheme-opens-preview.jpg)); на Android холодный старт по ссылке открыл кошелёк, «назад» → главная ([26](evidence/2026-12-23-r1-android/26-preview-cold-start-wallet.jpg), [27](evidence/2026-12-23-r1-android/27-preview-back-to-tabs.jpg)). Старую reckonpath:// на эмуляторе больше не обрабатывает ни одна сборка. iOS Release preview запустилась без падения. | Зарегистрировать у Яндекса redirect URI для каждого варианта и задать его в `.env` (EXPO_PUBLIC_YANDEX_REDIRECT_URI). |
| REL-19 | Исправлено, сервер включён 24.12; вход владелец проверит на устройстве | Бэкенд отклоняет тело входа и привязки Яндекса: клиент шлёт `redirect_uri` и `state`, бэкенд знает только `code` и `code_verifier` и отвечает 422 `validation_failed` («Такого поля нет»). Без этих полей хостинг отвечает 404 `provider_not_supported`: Яндекс там выключен. Адрес возврата бэкенд не проверяет, схемы вариантов (0120 #3) ему не мешают. Расхождение R1-2 в [реестре](../backend-discrepancies.md). | Клиент шлёт только `code` и `codeVerifier` ([oauth-provider.ts](../../src/features/link-account/model/oauth-provider.ts), контракт обновлён). Осталось включить Яндекс на хостинге и шаги владельца из [yandex-oauth-setup.md](yandex-oauth-setup.md). |
| REL-20 | Исправлено в клиенте, Android ✅, iOS ✅ | После смены языка в настройках серверные тексты остаются на прежнем языке до перезапуска: названия уровней и мира, подзаголовок мира. RU-интерфейс показывал «Two channels», «Currents», «First stream», после перезапуска — «Две протоки», «Течения»; обратно EN-интерфейс показывал «Первый ручей» ([28](evidence/2026-12-23-r1-android/28-ru-ui-en-titles.jpg), [29](evidence/2026-12-23-r1-android/29-ru-after-restart.jpg), [30](evidence/2026-12-23-r1-android/30-en-ui-ru-titles.jpg)). Бэкенд отдаёт названия по `X-Locale`, но [change-language.ts](../../src/features/change-language/model/change-language.ts) только меняет язык и не сбрасывает кэш запросов. Нарушает часть 8 («кэш Query с локализованными данными инвалидируется») и NET-12.  **Исправлено 24.12:** [use-localized-refetch.ts](../../src/features/change-language/model/use-localized-refetch.ts) по событию смены языка помечает устаревшим весь кэш запросов, открытые экраны перезапрашивают тексты с новым `X-Locale`; хук подключён в корневом стеке, тест NET-12 добавлен. На Android RU → EN и обратно названия уровней меняются без перезапуска ([34](evidence/2026-12-23-r1-android/34-rel20-fixed-ru.jpg), [35](evidence/2026-12-23-r1-android/35-rel20-fixed-en.jpg)). При смене языка может мелькнуть плашка «Обновляем…»: стартовые запросы тоже перезапрашиваются.  На iOS 24.12 (Test2000, свежий бандл): RU → EN → RU, «Туман» ↔ «Fog», «Дымка» ↔ «Haze» без перезапуска ([17](evidence/2026-12-23-r1-ios/17-rel20-en.jpg), [18](evidence/2026-12-23-r1-ios/18-rel20-ru.jpg)); язык возвращён на русский. | Повторить NET-12 целиком вместе с REL-13 после деплоя бэкенда. |
| REL-21 | До беты, доступность, не подтверждено | С включённым TalkBack дерево доступности игрового поля (uiautomator) не содержит клеток: только «Пауза», «Заново», «Подсказка», «Флажок» и подписи координат ([33](evidence/2026-12-23-r1-android/33-talkback-board.jpg)). По части 8 при скринридере поверх канваса должна быть сетка `Pressable` с подписями («C4, ручей, пеленг 3»), в [board.tsx](../../src/widgets/board/ui/board.tsx) она есть за флагом `isScreenReader`. Касания через adb при TalkBack ненадёжны (открылась пауза), поэтому вывод не окончательный. | Проверить вручную на устройстве с TalkBack и VoiceOver: фокус на клетке, озвучка, двойное касание открывает клетку. |
| REL-22 | Исправлено в клиенте, iOS ✅ | На iOS на игровом экране кампании не появляются нижние панели: окно победы и пауза (окно проигрыша устроено так же). Сервер засчитывает победу (лучший результат уровня 75 стал 2 хода), но игрок остаётся на поле без итога, пауза не открывается ([22](evidence/2026-12-23-r1-ios/22-win-no-result-sheet.jpg), [23](evidence/2026-12-23-r1-ios/23-pause-not-shown.jpg), [24](evidence/2026-12-23-r1-ios/24-best-improved.jpg)). На Android пауза открывается ([36](evidence/2026-12-23-r1-android/36-pause-sheet-android.jpg)). Причина: `play/[mode]/[id]` открыт как `fullScreenModal` ([0010](../decisions/0010-play-screen.md) #14), а `BottomSheetModal` виден поверх нативного модального окна только с `isFullWindow` ([sheet.tsx](../../src/shared/ui/sheet/sheet.tsx)). Флаг добавили окну победы в f5e0018 (29.11) и убрали в d24122c (10.12, «refactor levels»); у паузы и проигрыша его нет. `fullScreenModal` используют ещё пробный уровень редактора, вход в арену, поиск, матч, результат арены и игра по коду — там тот же риск.  **Исправлено 24.12 точечно:** `isFullWindow` получили панели, открываемые на модальных экранах: пауза, победа, проигрыш, итог дейли, правила, заработок, сундук с наградой, меню матча, меню соперника и увеличенная карта результата арены. Высокие панели во весь экран заходили под строку состояния, поэтому `Sheet` передаёт `topInset` из безопасной зоны. Регрессионные тесты: [win-sheet](../../src/widgets/level-result/ui/win-sheet.test.tsx), [lose-sheet](../../src/widgets/level-result/ui/lose-sheet.test.tsx), [pause-sheet](../../src/widgets/pause-menu/ui/pause-sheet.test.tsx), [sheet](../../src/shared/ui/sheet/sheet.test.tsx). На iOS 24.12: пауза, правила из паузы ниже строки состояния, окно победы ([25](evidence/2026-12-23-r1-ios/25-rel22-pause.jpg), [26](evidence/2026-12-23-r1-ios/26-rel22-rules.jpg), [27](evidence/2026-12-23-r1-ios/27-rel22-win.jpg)); на Android пауза и правила без изменений.  Окно проигрыша на iOS видно 24.12: текущая партия основного игрока (уровень 78) уже была проиграна, теперь показывается «Ходы закончились» с продолжением за ◆5 ([32](evidence/2026-12-23-r1-ios/32-rel22-lose.jpg)); выбор не делался. | На iOS пройти итог дейли, меню матча и результат арены, когда будут данные. |
| REL-23 | Исправлено в клиенте, iOS ✅ | При размере текста XXXL (множитель упирается в 1,3) на игровом экране «13 /…» вместо лимита ходов и «ПОДСКА…» ([21](evidence/2026-12-23-r1-ios/21-xxxl-hud-truncated.jpg)); на главной кнопка рвёт слово «ПРОДОЛЖ / ИТЬ» ([20](evidence/2026-12-23-r1-ios/20-xxxl-after-restart.jpg)). Если сменить размер текста при открытом приложении, уже открытые экраны обрезают текст и низ букв до перезапуска ([19](evidence/2026-12-23-r1-ios/19-xxxl-live-change-clipped.jpg)). Витрина, арена, кошелёк, настройки и карточка уровня в порядке. На Android с EN и шрифтом 1,3 игровой экран помещается.  **Исправлено 24.12:** подписи и значения счётчиков игры ужимаются вместо многоточия (`adjustsFontSizeToFit`, как у значения подсказки); кнопка получила режим `isSingleLine` (одна строка с ужатием), его включает только кнопка героя на главной; `Text` пересоздаётся при смене `fontScale`, потому что iOS хранит старый замер текста. Тесты: [hud](../../src/widgets/hud/ui/hud.test.tsx), [button](../../src/shared/ui/button/button.test.tsx), [text](../../src/shared/ui/text/text.test.tsx). На iOS при XXXL: «ПРОДОЛЖИТЬ» в одну строку, «13 / 13» и «ПОДСКАЗКА» целиком; смена размера на лету в обе стороны перестраивает главную и уровни ([28](evidence/2026-12-23-r1-ios/28-rel23-hero.jpg), [29](evidence/2026-12-23-r1-ios/29-rel23-hud.jpg), [30](evidence/2026-12-23-r1-ios/30-rel23-live-large.jpg), [31](evidence/2026-12-23-r1-ios/31-rel23-live-xxxl.jpg)). На Android главная без изменений. | Проверить остальные экраны на 360 pt с RU и 130 %. |
| REL-24 | Исправлено в конфигурации, на подписанной сборке не проверено | [app.config.ts](../../app.config.ts) ставит `aps-environment: development` всем вариантам, как только задан iOS-файл Firebase. Для TestFlight и App Store профиль распространения требует `production`: подпись не сойдётся с профилем либо токены уйдут в песочницу APNs.  **Исправлено 24.12:** `aps-environment` = `development` только для `APP_VARIANT=development`, для preview и production — `production`; `expo config` с iOS-файлом Firebase показывает именно это. | Проверить подпись и доставку push на первой подписанной сборке preview. |
| REL-25 | Исправлено 24.12 | [.env.example](../../.env.example) содержит `EXPO_PUBLIC_REWARDED_UNIT_ID_IOS/ANDROID`, а клиент их не читает; `EXPO_PUBLIC_WS_URL` из локального `.env.local` тоже не читается — адрес WSS строится из `EXPO_PUBLIC_API_URL` ([ws.ts](../../src/shared/ws/ws.ts)).  Строки рекламных блоков гостя удалены из `.env.example`: гостевой режим отменён решением 0060, адрес WSS берётся из адреса API по 0060 #8 (0051 #11 и переменная из 0030 устарели). `EXPO_PUBLIC_WS_URL` в своём `.env.local` владелец удаляет сам. | — |
| REL-26 | Принят риск по 0121 #6 | На iOS есть вход через Яндекс ID (0077), а входа через Apple нет: решение 0019 заменило Apple/Google логином и паролем. Правило Apple 4.8 требует рядом со сторонним входом равноценный приватный вариант, обычно Sign in with Apple. Часть 12 уже называет это риском отклонения. | Решение: добавить Sign in with Apple на iOS или не показывать Яндекс на iOS. |
| REL-27 | Решено по 0122 #1 | Без аккаунта играть нельзя: гостя нет с 0060, вход обязателен до любой игры. Apple 5.1.1(v) разрешает обязательную регистрацию только при значимых функциях аккаунта; для ревью в любом случае нужен демо-аккаунт. | Обязательный вход оставляем; заметки для ревью и демо-аккаунт — в [owner-todo](owner-todo.md). |
| REL-28 | Ссылка в клиенте по 0122 #4, ждёт документы | На `path-dev` нет документа `privacy_policy`: `GET /document?type=privacy_policy` → `404 document_not_found`. Ссылка «Политика конфиденциальности» в настройках, регистрации и согласиях сейчас открывает ошибку. Документа с условиями использования нет ни в клиенте, ни на сервере, хотя регистрация отправляет `accept_terms`. | `openTermsOfUse` (`/document?type=terms_of_use`) — в настройках, согласии регистрации и экране согласий, с тестами. Владельцу загрузить `privacy_policy`, `terms_of_use` и их `_en` в админку. |
| REL-29 | До Google Play, решение владельца | Удаление аккаунта есть только в приложении (`DELETE /me`). Google Play требует ещё веб-страницу, где можно запросить удаление без приложения; у бэкенда публичной страницы нет. | Решение: страница удаления на сайте или на бэкенде, ссылка в Play Console. |
| REL-30 | Исправлено в конфигурации по 0121 | Название на домашнем экране — `ReckonPath` (`name` в app.json), продукт — Reckon Path. Варианты dev и preview называются так же. `supportsTablet` не задан, хотя часть 1 описывает колонку 470 pt на планшете: iOS-сборка будет только для iPhone. Android объявляет `com.google.android.gms.permission.AD_ID` без рекламного SDK — Play спросит про рекламный ID. В iOS нет `ITSAppUsesNonExemptEncryption`. | «Reckon Path», без iPad, `AD_ID` блокируется (`tools:node="remove"` в манифесте), `ITSAppUsesNonExemptEncryption = false` — проверено prebuild preview для обеих платформ. Манифест приватности — при первой загрузке в App Store Connect. |
| REL-31 | До беты, UI Android | После возврата из партии превью полей пустые: в карточке «Сегодня» на экране дейли и на герое главной вместо поля тёмный квадрат ([03](evidence/2026-12-24-r1-android/03-daily-after-win-blank-preview.jpg)). До партии и после перезапуска приложения поле на месте ([01](evidence/2026-12-24-r1-android/01-daily-before-attempt.jpg), [07](evidence/2026-12-24-r1-android/07-daily-preview-after-restart.jpg)). Бэкенд отдаёт `day.board` всегда (`daily/service.go:642`), так что дело в клиенте — вероятно, в отрисовке `BoardPreview` после размонтирования игрового канваса. | Гипотеза 24.12: на Android поверхность Skia теряет кадр, пока экран закрыт модальной игрой, а статичная картинка не перерисовывается. Проба — пересоздавать холст `BoardPreview` при возврате фокуса (`useIsFocused`); проверить не удалось: обе dev-сборки без входа (REL-36), правка откачена. Повторить после входа. 26.12 на Release preview (Android) не воспроизвелось: после двух возвратов из уровня 78 поле на главной и на экране дейли на месте. Возврат из партии дейли не повторялся — проверить на телефоне. |
| REL-32 | Исправлено по 0122 #5 | В переигровке дейли (0087 #8) под полем «Attempt 2 — fewer attempts rank higher» ([05](evidence/2026-12-24-r1-android/05-daily-replay-attempt-caption.jpg)), хотя переигровка не влияет на рейтинг; итог правильно пишет «Replay — no reward and no leaderboard». | [daily-attempt.tsx](../../src/screens/play/ui/daily-attempt.tsx) в переигровке показывает «Переигровка — без награды и лидерборда»; тест [daily-attempt.test](../../src/screens/play/ui/daily-attempt.test.tsx). |
| REL-33 | Исправлено 24.12 | `npm start` запускает Metro без `APP_VARIANT=development` (`package.json`), поэтому JS dev-сборки получает конфигурацию production: «Поделиться» в событии даёт `reckonpath://event-preview/…` вместо `reckonpath.dev://` ([10](evidence/2026-12-24-r1-android/10-dev-share-production-scheme.jpg)). В Release схема зашита при сборке и верна: preview делится `reckonpath.preview://event-preview/WMP33USG` ([11](evidence/2026-12-24-r1-android/11-preview-share-own-scheme.jpg)). | `npm start` = `APP_VARIANT=development expo start --dev-client`, AGENTS.md обновлён. Metro перезапущен через `npm start`, манифест отдаёт `reckonpath.dev` и пакет `.dev`. |
| REL-34 | Контент событий | Описания событий на сервере называют валюту «Кристаллы» («Кристаллы получат места 1–10»), а в приложении она «изумруды» / emeralds; призы в превью события уже пишутся как emeralds ([08](evidence/2026-12-24-r1-android/08-events-list.jpg), [12](evidence/2026-12-24-r1-android/12-event-preview-prizes.jpg)). | Исправить тексты событий в админке; вместе с REL-13 дать EN-версию. |
| REL-35 | Исправлено 24.12, на устройстве не проверено | После «Find event» карточка события открывается поверх, а клавиатура поля кода остаётся открытой ([09](evidence/2026-12-24-r1-android/09-event-by-code-keyboard.jpg)); первое «назад» закрывает и клавиатуру, и карточку. | [events-screen.tsx](../../src/screens/events/ui/events-screen.tsx) закрывает клавиатуру перед переходом к событию; тест в [event-screen.test](../../src/screens/events/ui/event-screen.test.tsx). Проверить на Android после входа. |
| REL-36 | До беты, сессия, вероятная причина на бэкенде | Dev-сборка на Android сама вышла из тестового аккаунта: после перезагрузки JS (повторное открытие адреса dev-клиента) показан экран входа ([13](evidence/2026-12-24-r1-android/13-dev-signed-out.jpg)), хотя выхода не было. Перед этим приложение много раз перезапускалось и стабильно оставалось в аккаунте. Идентификатор устройства у каждой сборки свой (`readDeviceId` хранит его в защищённом хранилище), так что preview под другим аккаунтом не мешает. В логах `ReactNativeJS` причины нет. Поправка 24.12: iOS dev-сборка из аккаунта не выходила — экран входа был снимком прошлого запуска до загрузки JS; подтверждён выход только на Android. Вероятная причина — строгая защита от повторного refresh-токена: `session/session.go:119–122` отзывает всю сессию, если пришёл уже использованный токен, без окна повтора. Приложение, убитое после ответа на `/auth/refresh`, но до сохранения новой пары (в прогоне приложения часто закрывались при запуске), на следующем старте шлёт старый токен — сессия отозвана. | Бэкенд: окно повтора для только что заменённого токена (вернуть ту же новую пару); запись в backend-todo. Клиент: проверить порядок сохранения пары. Клиент проверен 24.12: refresh идёт одним запросом на всех, пара сохраняется сразу после ответа, лишнего окна нет. Повторить с паролем. |
| REL-37 | Исправлено 24.12, на устройстве не проверено | В деталях матча дата — это время запроса, а не окончания матча: [match-details-body.tsx](../../src/screens/match-details/ui/match-details-body.tsx) форматирует `match.serverTime`. Старый матч показан как «Dec 24, 7:15 PM» — ровно в момент открытия ([24](evidence/2026-12-24-r1-android/24-arena-match-details-date.jpg)). `MatchView` бэкенда не отдаёт время окончания, оно есть только в истории (`HistoryItem.finished_at`). | История передаёт `finishedAt` строки в детали ([arena-home-body.tsx](../../src/screens/arena-home/ui/arena-home-body.tsx), [match-row.tsx](../../src/widgets/match-history/ui/match-row.tsx)); детали показывают его, без него — без даты; неиспользуемый ключ `arena.details.meta` удалён; тесты в [match-details-screen.test](../../src/screens/match-details/ui/match-details-screen.test.tsx). Проверить на устройстве; `finished_at` в `MatchView` для пушей и ссылок — по желанию бэкенда. |
| REL-38 | Исправлено, Android ✅, проверено на Release | В тёмной теме переключение вкладок просвечивает светлым, а при первом открытии вкладки весь экран белый ≈0,3 с на эмуляторе ([08](evidence/2026-12-25-360pt-android/08-tab-white-flash.jpg)). Сцены вкладок проявляются через прозрачность ([use-tab-transition.ts](../../src/widgets/tab-bar/model/use-tab-transition.ts)), а фон под ними похож на светлый фон навигации по умолчанию: ни темы навигации, ни `sceneStyle` в коде нет. **Решено ([0124](../decisions/0124-narrow-screen-layout.md)):** фон навигации берётся из `bg.base` ([root-stack.tsx](../../src/application/navigation/root-stack.tsx)). 25.12 в dev, тёмная тема: на видео первого открытия всех вкладок после перезапуска белых кадров нет (средняя яркость кадра не выше 72 из 255). | Повторено 25.12 на Release preview: первое и повторное открытие вкладок в тёмной теме — яркость кадра не выше 81 из 255; светлая тема — без тёмных кадров |
| REL-39 | Исправлено, Android ✅ | Слова рвутся посреди: итог уровня «НАГРАД/А» ([01](evidence/2026-12-25-360pt-android/01-win-levels-home.jpg)), лидерборд дейли «Стр/ана», «Дру/зья» ([02](evidence/2026-12-25-360pt-android/02-daily.jpg)), коллекция «ЭФФ/ЕКТ ТА…», «ОТКР/ЫТИЕ …», «ЭФФЕК/Т ПОБЕ…» ([03](evidence/2026-12-25-360pt-android/03-profile-collection.jpg)), превью товара «Закрыт/ь», редактор «СОХРАНИТ/Ь» ([04](evidence/2026-12-25-360pt-android/04-shop-preview-editor.jpg)), моя карта арены «Измени/ть», «Сменит/ь» ([06](evidence/2026-12-25-360pt-android/06-arena-match.jpg)). При 100 % проверены дейли и арена: слова целые. **Решено ([0124](../decisions/0124-narrow-screen-layout.md)):** кнопки и вкладки переносятся целиком; коллекция показывает три плитки в ряд на узком экране или при крупном шрифте. При перепроверке слово «ОТКРЫТИЕ» рвалось и при 100 % на 360 pt — исправлено там же. Проверено в dev: [09](evidence/2026-12-25-360pt-android/09-fixed-levels-daily-profile.jpg), [10](evidence/2026-12-25-360pt-android/10-fixed-friends-leaderboards-shop.jpg), [11](evidence/2026-12-25-360pt-android/11-fixed-win-editor-collection.jpg). | Моя карта арены проверена 25.12 на Release preview ([12](evidence/2026-12-25-360pt-android/12-fixed-arena-release.jpg)) |
| REL-40 | Исправлено, Android ✅ | Содержимое уходит за край. При 130 %: таймер «новый через …» и легенда «поражение» в дейли ([02](evidence/2026-12-25-360pt-android/02-daily.jpg)), карты и подписи в деталях матча с обеих сторон ([06](evidence/2026-12-25-360pt-android/06-arena-match.jpg)). И при 100 %: таймер лидербордов обрезан с двух сторон («обнуление через …» без срока), легенда дейли вплотную к заголовку ([07](evidence/2026-12-25-360pt-android/07-font-100.jpg)). Код: [daily-calendar.tsx](../../src/widgets/daily-calendar/ui/daily-calendar.tsx), [leaderboards-screen.tsx](../../src/screens/leaderboards/ui/leaderboards-screen.tsx). **Решено ([0124](../decisions/0124-narrow-screen-layout.md)):** таймеры и легенда переносятся на свою строку, подписи карт — в ширину карты. Дейли и лидерборды проверены в dev при 100 % и 130 %: [09](evidence/2026-12-25-360pt-android/09-fixed-levels-daily-profile.jpg), [10](evidence/2026-12-25-360pt-android/10-fixed-friends-leaderboards-shop.jpg). | Детали матча проверены 25.12 на Release preview ([12](evidence/2026-12-25-360pt-android/12-fixed-arena-release.jpg)) |
| REL-41 | Исправлено, Android ✅ | Многоточие съедает смысл. И при 100 %: бренд в шапке «RECKON P…» (при 130 % «RECK…»), кубки в шапке профиля, «тренировоч…» в истории матчей ([07](evidence/2026-12-25-360pt-android/07-font-100.jpg)). При 130 %: «Друзья · …», «Пик кубк…» ([03](evidence/2026-12-25-360pt-android/03-profile-collection.jpg)), кубки друга «2 640 ку…» ([05](evidence/2026-12-25-360pt-android/05-friends-leaderboards.jpg)), названия товаров и «ЛЕГЕНДАРН…» ([04](evidence/2026-12-25-360pt-android/04-shop-preview-editor.jpg)), названия уровней, подзаголовок мира, «Набор «Шт…» на главной ([01](evidence/2026-12-25-360pt-android/01-win-levels-home.jpg)). Правило 15 запрещает обрезать RU на 360 pt. **Решено ([0124](../decisions/0124-narrow-screen-layout.md)):** вторая строка для имён и подписей; в шапке без места остаются логотип и баланс. Проверено в dev: [09](evidence/2026-12-25-360pt-android/09-fixed-levels-daily-profile.jpg), [10](evidence/2026-12-25-360pt-android/10-fixed-friends-leaderboards-shop.jpg). | История матчей проверена 25.12 на Release preview ([12](evidence/2026-12-25-360pt-android/12-fixed-arena-release.jpg)). Там же найдены и исправлены обрезки «TROPH..» в шапке арены (EN), «Карт…» и «тап по …» в редакторе карты |
| REL-42 | Исправлено, Android ✅ | Проверка уровня в редакторе пишет «Нужно 1 цели» ([04](evidence/2026-12-25-360pt-android/04-shop-preview-editor.jpg)): у ключа `targets` в [ru.json](../../src/shared/i18n/locales/ru.json) нет форм числа. **Решено ([0124](../decisions/0124-narrow-screen-layout.md)):** «Нужна 1 цель», «Нужно 2 цели», «Нужно 5 целей»; тест на 1, 2 и 5, в редакторе видно «Нужна 1 цель» ([11](evidence/2026-12-25-360pt-android/11-fixed-win-editor-collection.jpg)). | — |
| REL-43 | Исправлено, Android ✅, iOS ✅, проверено на Release | Во время уровня открыта ссылка на другой экран (`reckonpath.dev://editor`): приложение уходит в фон, уровень встаёт на паузу, и шторка «Пауза» остаётся поверх экрана «Мои уровни». **Исправлено 25.12:** [campaign-play.tsx](../../src/screens/play/ui/campaign-play.tsx) и [daily-play.tsx](../../src/screens/play/ui/daily-play.tsx) убирают шторки и диалоги, пока уровень закрыт другим экраном, и создают их заново при возврате; [use-play-interrupts.ts](../../src/screens/play/model/use-play-interrupts.ts) перехватывает «Назад» только на открытом уровне. Просто закрывать лист нельзя: закрытый до открытия, он больше не открывается. Android и iPhone: «свернуть → ссылка → Назад» — на «Мои уровни» шторки нет, после возврата пауза открыта; на Android Release так же ведёт себя шторка проигрыша. Тесты в [play-screen.test](../../src/screens/play/ui/play-screen.test.tsx) и [play-screen-daily.test](../../src/screens/play/ui/play-screen-daily.test.tsx). | — |
| REL-44 | Исправлено 26.12, на устройстве не проверено | Игрок, который вошёл только через Яндекс ID, не может нормально удалить аккаунт. Окно удаления всегда требует пароль ([password-confirm-schema.ts](../../src/features/delete-account/model/password-confirm-schema.ts)), а у него пароля нет. Бэкенд для таких игроков пароль не проверяет, но требует вход не старше 10 минут (`session/reauth.go`), иначе отвечает `reauth_required`. Удаление аккаунта в приложении требуют Apple 5.1.1(v) и Google Play. | Исправлено по [0129](../decisions/0129-delete-account-without-password.md): при `hasPassword = false` пароль не спрашивается, `reauth_required` показывается в окне. Проверить на аккаунте Яндекса. |
| REL-17 | Исправлено в клиенте, iOS ✅ | Диалог обмена пишет «Spend 1000 emeralds for 35000 coins?» без разделителей разрядов, а кнопки — «1,000 gems → 35,000 coins» ([16](evidence/2026-12-23-r1-android/16-exchange-confirm-unformatted.jpg)). Правило 15: числа форматируются через Intl по языку.  **Исправлено 24.12:** [wallet-screen.tsx](../../src/screens/wallet/ui/wallet-screen.tsx) передаёт в `economy.confirmSwap` и `economy.confirmPay` числа через `formatNumber` по языку, как на кнопках; тест в [wallet-screen.test](../../src/screens/wallet/ui/wallet-screen.test.tsx). iOS RU: «Списать 1 000 изумр. и получить 35 000 монет?», затем «Отмена», баланс 100 004 / 87 219 не изменился ([33](evidence/2026-12-23-r1-ios/33-rel17-confirm-formatted.jpg)). | Покупка за рубли (`confirmPay`) появится с каталогом оплаты — проверить тогда. |

### REL-02 — воспроизведение на Jest + MSW

1. В окружении [wallet-screen.test.tsx](../../src/screens/wallet/ui/wallet-screen.test.tsx) вернуть пакет gems_100 с 100 изумрудами за 21900 копеек и тестовый канал yookassa в RUB с available=true. Считать обращения к POST /commerce/orders.
2. Выбрать пакет. До подтверждения изменить available на false, инвалидировать запросы с префиксом economy и дождаться исчезновения кнопки пакета.
3. Подтвердить в оставшемся диалоге. Размонтировать экран, заново открыть с новым QueryClient и тем же пользователем.
4. **Факт** — ноль POST, видна «Проверить оплату», exchange_100 выключен при достаточном балансе. Отдельный временный тест подтвердил дефект и удалён после эксперимента. Реальный платёж не создавался.
5. [use-commerce.ts](../../src/screens/wallet/model/use-commerce.ts) сохраняет op до проверки канала. Локальная ошибка Channel unavailable не соответствует isApiError, запись остаётся. [WalletScreen](../../src/screens/wallet/ui/wallet-screen.tsx) выключает предложения при наличии pending.
6. **Ожидание** — до первой отправки закрыть неактуальное подтверждение, оставить обмен доступным. При таймауте уже отправленного POST сохранить requestId и сверять статус. Нельзя очищать все неудачные попытки без различения этих случаев.

## Сервер и клиент

Срез рабочего дерева клиента 4d32854 с изменениями и локального Go 51277e0. Сравнение по HTTP-методу и пути, имена параметров пути нормализованы. Не проверяет форматы всех ответов и сетевую доступность.

- В [контракте клиента](../../contracts/openapi.yaml) 146 операций. В [BACKEND_ROUTES](../../src/shared/api/backend-routes.ts) 143 уникальные пары. Разность — GET /ads/limits, POST /ads/intent и GET /ads/intent/{id}. Они относятся к старой рекламе, флаг IS_LEGACY_ADVERTISING_ENABLED выключен. В Debug с адресом API остальные маршруты вне списка уходят в моки. Release использует реальный транспорт. Не добавлять эти три маршрута механически.
- В ../reckon-path-backend/docs/swagger.json 149 операций. 141 совпадает со списком сервера клиента. POST /ads/reward-attempts и GET /ads/reward-attempts/{id} есть в internal/features/rewardads/http.go, отсутствуют в Swagger. В internal/app/app.go:347 регистрация группы зависит от adsConfig.Enabled(). Это объяснение, которое нужно проверить на хостинге, а не доказанная причина 404.
- Восемь операций Swagger вне списка — GET /arena/ws, /document, /badges/images/{file}, /shop/images/{file}, /topups/packs, /topups/{id}, POST /topups и /continue. Отдельно учитывать сокет, загрузку ресурсов и устаревшие альтернативы. [ws.ts](../../src/shared/ws/ws.ts) выводит адрес из API_BASE_URL. Не требовать EXPO_PUBLIC_WS_URL для текущей арены.
- Подробности ранее выявленных серверных расхождений — [ADS2 и EV2-1…8](../backend-discrepancies.md). Повторно регистрировать их не нужно. Данных о новом подтверждённом расхождении контракта Go в этом проходе нет.

### Хостинг, предыдущий прогон 23.12.2026

Авторизованный iOS Debug, iPhone 18 Pro Simulator, path-dev.dynnamn.ru/api/v1. Открылись главная с текущим уровнем 78 и кошелёк. Для перехода в кошелёк и вывода GET использовалась временная диагностика, исходники восстановлены. Штатный переход тапом ещё проверить.

| GET | Наблюдение | Осталось |
| --- | --- | --- |
| /wallet/exchanges | 200, economy_v2, семь пакетов | Реальный обмен на тестовом балансе, повтор, смена цены |
| /commerce/catalog | 200, payment_channels_not_configured, предложений нет | Тестовый магазин, проверка заказа и возврата |
| /me/monthly-card | 200, enabled=false, monthly_card_terms_not_confirmed | Сохранить скрытой до решения об условиях |
| /ads/placements | 404 | Проверить деплой и конфигурацию MAX |
| /daily | 200, activity отсутствует | Уточнить версию сезона. В internal/features/daily/service.go поле условно для V2 |
| /arena и /arena/season | 200, четыре этапа сезона | Сверить ID и версию сезона, переход к пяти этапам V2 |
| /arena/seasons/results, /me/events/claimable | 200, пустые списки | Проверка непустой истории, получения и повтора |
| /events | 200, две записи | Вступление, партия, личный этап и приз |

Версия обмена не определяет версию сезона.

### Хостинг без токена, 23.12.2026

Запросы без авторизации к https://path-dev.dynnamn.ru/api/v1. 401 означает, что маршрут зарегистрирован, 404 — что его нет.

- **401** — /wallet, /wallet/exchanges, /commerce/catalog, /me/monthly-card, /daily, /arena, /arena/season, /arena/seasons/results, /me/events/claimable, /events, /shop, /me, /arena/ws.
- **404** — /ads/placements, POST /ads/reward-attempts, GET /ads/reward-attempts/{id}, /ads/limits. Вся группа рекламы отсутствует в деплое.
- **200 /version** — min и current 1.0.0, тексты переключаются по X-Locale и Accept-Language, ссылки на магазины пустые. Ревизию деплоя сервер не отдаёт, поэтому пункт R2 «подтвердить версию деплоя» остаётся за бэкендером.

## Прогон R1 №1 — Android Debug, хостинг, 23.12.2026

**Окружение.** Клиент 4d32854 плюс 93 записи рабочего дерева, версия 1.0.0. Эмулятор Pixel_7 (sdk_gphone16k_arm64), headless, 1080×2400. Dev-сборка com.reckonpath.app.dev пересобрана и установлена в 20:21. Прежняя сборка от 11.12 не содержала модуль media-playback-state из f5129d7. Metro 8082 читает .env.local с хостингом. Тестовый аккаунт Test2000, EN, тёмная системная тема, баланс 100 004 изумрудов и 87 219 монет — тот же аккаунт, что на iOS. Доказательства — [evidence/2026-12-23-r1-android](evidence/2026-12-23-r1-android/).

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| Холодный запуск dev-клиента на Metro 8082 | Главная с данными хостинга | Главная, уровень 78, баланс ([01](evidence/2026-12-23-r1-android/01-home.jpg)) | Пройдено |
| Главная → тап по балансу → кошелёк → «назад» | Баланс, 7 вариантов, без оплаты при пустом каталоге | Совпадает, блока покупки нет ([02](evidence/2026-12-23-r1-android/02-wallet-from-home.jpg)) | Пройдено, тексты — REL-11 |
| Арена → баланс → кошелёк → системная «назад» | Возврат на арену | Совпадает. Сезон 01, четыре этапа V1 ([03](evidence/2026-12-23-r1-android/03-arena.jpg)) | Пройдено, сезон V2 — R2 |
| Витрина → баланс → кошелёк → «назад» | Возврат на витрину | Совпадает | Пройдено |
| Лист нехватки → «Open wallet» | Переход в кошелёк | Кнопка видна только при нехватке. С этим балансом её не вызвать без траты | Пройдено на тестовом аккаунте, см. ниже |
| Сундук наград с главной | Скрыт или честно недоступен при 404 | Лист с локальными шансами и неактивным просмотром ([04](evidence/2026-12-23-r1-android/04-chest-ad-unavailable.jpg)) | REL-03 |
| Дейли без игры | Уровень дня, серия, календарь, лидерборд без спойлера | Совпадает, шкала серии V1 3/7/14/30, название на RU ([07](evidence/2026-12-23-r1-android/07-daily.jpg)) | Пройдено, REL-13 |
| События → детали без вступления | Список, детали, код, карты | Две будущие записи, детали с кодом, все тексты на RU ([05](evidence/2026-12-23-r1-android/05-events-ru-in-en.jpg), [06](evidence/2026-12-23-r1-android/06-event-detail-map-titles.jpg)) | REL-13 |
| Профиль | Ник, уровень, статистика, коллекция | Совпадает ([08](evidence/2026-12-23-r1-android/08-profile.jpg)) | Пройдено |
| Без сети: главная, кошелёк, арена, витрина | Кэш с пометкой, действия недоступны | «Updated 8:26 PM». Кошелёк — «Connect to the internet», обмен выключен. Арена — «Offline · data from…», «Fight» с подписью «Internet required». Витрина — «Updated 8:22 PM», дроп скрыт ([09](evidence/2026-12-23-r1-android/09-wallet-offline.jpg)–[11](evidence/2026-12-23-r1-android/11-shop-offline.jpg)) | Пройдено. Покупка офлайн не нажималась |
| Возврат сети | Данные обновляются без перезапуска | Витрина обновилась сама, дроп сменился — он случайный по `useRandomDropQuery` | Пройдено, REL-12 |
| Тема Light → System | Кошелёк читается в светлой теме | Совпадает ([13](evidence/2026-12-23-r1-android/13-wallet-light.jpg)) | Пройдено, тема возвращена |
| Системный шрифт 1.3 | Без обрезки ключевого текста | Кошелёк в порядке ([14](evidence/2026-12-23-r1-android/14-wallet-font-130.jpg)). На главной логотип сокращается до «RECKON P…» | Пройдено, масштаб возвращён на 1.0 |
| Ссылки reckonpath://settings и reckonpath://wallet | Экран открывается | Открывается, системная «назад» выходит из приложения | REL-14, исправлено |

### Тестовый аккаунт, операции со счётом, 23.12.2026

Тот же эмулятор и сборка плюс якорь REL-14. Владелец выдал отдельный тестовый аккаунт, учётные данные в репозиторий не записывались. Перед прогоном: уровень 29, 1 000 изумрудов, 10 000 монет.

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| Вход по e-mail и паролю | Главная тестового аккаунта | Совпадает | Пройдено |
| Кошелёк → «1,000 gems → 35,000 coins» → Cancel | Баланс не меняется | 1 000 / 10 000 | Пройдено |
| То же → Confirm | Списание и начисление сервером | «Exchange complete», 0 / 45 000, все варианты выключены ([17](evidence/2026-12-23-r1-android/17-exchange-done.jpg)) | Пройдено, тексты — REL-17 |
| Перезапуск приложения | Баланс с сервера | 0 / 45 000 | Пройдено |
| Витрина → Polar Sky ◆150 → цена | Лист нехватки | «Not enough ◆150», «Daily bearing», «Open wallet» ([18](evidence/2026-12-23-r1-android/18-shortage-sheet.jpg)) | Пройдено. Первая попытка листа не показала, повтор — показал, причина не установлена |
| «Open wallet» → «назад» | Кошелёк, затем витрина | Совпадает ([19](evidence/2026-12-23-r1-android/19-wallet-from-shortage.jpg)) | Пройдено |
| Sign out | Экран входа | Стрелка «назад» не работает | REL-16 |

При нуле изумрудов в кошельке нет ни подсказки «Not enough emeralds», ни способа купить: каталог платежей на хостинге пуст. Это согласуется с REL-07 и правилом «без канала нет кнопки оплаты». Повтор того же обмена с тем же ключом и смена цены не проверялись — для них нужна серверная фикстура R2. Аккаунт оставлен на эмуляторе с балансом 0 / 45 000.

**Не проверено в этом прогоне.** RU на Android, озвучка TalkBack, звук и музыка на слух (эмулятор без аудио), игра уровня, дейли и матч, WSS. Из сценариев, меняющих счёт, не пройдены сундук, вступление в событие и покупки. Обмен и нехватка пройдены на тестовом аккаунте, см. выше.

## Прогон R1 №1 — iOS Debug, хостинг, 23.12.2026

**Окружение.** Тот же срез клиента плюс якорь REL-14. iPhone 18 Pro Simulator, iOS 27.0, dev-сборка com.reckonpath.app.dev на Metro 8082, бандл перезагружен через dev-меню. Аккаунт Test2000, RU, светлая системная тема. Нажатия выполнялись через idb: idb-companion 1.7.8 из Homebrew и fb-idb в отдельном venv ~/.idb-venv, установка с разрешения владельца. Дерево доступности idb на этой сборке видит только кнопку dev-меню, поэтому тапы шли по координатам со снимков. Это ограничение инструмента, о VoiceOver оно ничего не говорит. Доказательства — [evidence/2026-12-23-r1-ios](evidence/2026-12-23-r1-ios/).

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| Главная | Данные хостинга | Уровень 78, 100 004 / 87 219, RU ([01](evidence/2026-12-23-r1-ios/01-home-ru-light.jpg)) | Пройдено |
| Главная → баланс → кошелёк → «назад» | Баланс, 7 вариантов, без оплаты | Совпадает. Числа по-русски с пробелом разрядов («1 000», «35 000») ([02](evidence/2026-12-23-r1-ios/02-wallet-from-home.jpg)) | Пройдено |
| Арена → кошелёк → «назад» | Возврат на арену | Совпадает ([03](evidence/2026-12-23-r1-ios/03-arena.jpg), [04](evidence/2026-12-23-r1-ios/04-wallet-from-arena.jpg)) | Пройдено |
| Витрина → кошелёк → «назад» | Возврат на витрину | Совпадает. Дроп случайный по 0115 ([05](evidence/2026-12-23-r1-ios/05-shop.jpg), [06](evidence/2026-12-23-r1-ios/06-wallet-from-shop.jpg)) | Пройдено |
| Дейли без игры | Уровень дня | «Лесной берег», 7×7, 2 цели — тот же, что на Android ([08](evidence/2026-12-23-r1-ios/08-daily.jpg)) | Пройдено, DLY-01 |
| События | Список | Две будущие записи на RU ([09](evidence/2026-12-23-r1-ios/09-events.jpg)) | Пройдено |
| Профиль | Ник, статистика, коллекция | Совпадает ([10](evidence/2026-12-23-r1-ios/10-profile.jpg)) | Пройдено |
| Настройки → «Тёмная» → «Как в системе» | Тема меняется на лету | Совпадает ([11](evidence/2026-12-23-r1-ios/11-profile-dark.jpg)), тема возвращена | Пройдено |
| Настройки → «О приложении» | Подпись «ID игрока» | Подпись не видна, строка пустая и высокая ([12](evidence/2026-12-23-r1-ios/12-player-id-hidden.jpg)) | REL-15 |
| Ссылка reckonpath://wallet → «Открыть» | Кошелёк в dev-сборке | Ссылку открыла preview-сборка: «Unmatched Route, reckonpath:///wallet» ([07](evidence/2026-12-23-r1-ios/07-deeplink-opened-by-preview.jpg)) | REL-18 |
| После REL-18: reckonpath.dev://wallet, затем холодный старт по ней и «назад» | Кошелёк в dev-сборке, «назад» → вкладки | Открыла dev-сборка; холодный старт — кошелёк, «назад» — главная ([13](evidence/2026-12-23-r1-ios/13-dev-scheme-opens-dev.jpg), [14](evidence/2026-12-23-r1-ios/14-cold-start-wallet.jpg), [15](evidence/2026-12-23-r1-ios/15-back-to-tabs.jpg)) | REL-14 ✅, REL-18 ✅ |

**Не проверено на iOS.** Офлайн: сеть симулятора — это сеть Mac, а отключать её на время прогона нельзя. Также крупный шрифт, VoiceOver, звук, игра, матч, WSS и операции со счётом. Тестовый аккаунт на iOS не использовался.

**Замечание о среде.** Мои свайпы прокрутки в настройках зацепили ползунок «Звуки» и сдвинули громкость с 80 % до 75 %. Значение возвращено на 80 % и проверено по снимку. Настройки Android сверены: 20 % / 35 %, System, English.

## Прогон R1 №2 — Android Debug, хостинг, 24.12.2026

**Окружение.** Тот же срез клиента плюс схемы вариантов (REL-18). Эмулятор Pixel_7 перезапущен агентом без окна после остановки среды, Metro 8082 запущен агентом с `.env.local` (хостинг). Тестовый аккаунт владельца, баланс 0 / 45 000 на начало. Язык и TalkBack после проверки возвращены: English, TalkBack выключен, масштаб анимаций 1.0.

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| Настройки → «Русский» | Интерфейс и серверные тексты на RU без перезапуска | Интерфейс сменился сразу, названия уровней и мира остались EN до перезапуска | REL-20 |
| После исправления REL-20: «Русский», затем «English» | Названия уровней следуют за языком | Меняются без перезапуска в обе стороны ([34](evidence/2026-12-23-r1-android/34-rel20-fixed-ru.jpg), [35](evidence/2026-12-23-r1-android/35-rel20-fixed-en.jpg)) | Пройдено |
| Главная, профиль, арена, витрина на RU | Тексты на RU | Совпадает. «SIGNAL HUNT», «ARENA», «LIMIT DROP» без перевода по 0081 #6 и 0115 | Пройдено |
| Уровень 29: D1, затем A6 | Пеленг, цель найдена, награда | D1 → 8 («холодно»), A6 — цель; 3 звезды, +28 монет, +10 XP ([31](evidence/2026-12-23-r1-android/31-level-29-won.jpg)) | Пройдено |
| Баланс после уровня | Монеты зачислены | 45 000 → 45 028 ([32](evidence/2026-12-23-r1-android/32-coins-credited.jpg)) | Пройдено |
| Уровень 30 с TalkBack | Клетки доступны скринридеру | Клеток в дереве нет | REL-21, не подтверждено |
| Главная, дерево доступности | Подписи кнопок | Не снято: таймер «Новый через» меняется каждую секунду, uiautomator не дожидается покоя | Не проверено |

**Не проверено на Android.** Звук (эмулятор без звукового выхода), матч и WSS (нужен соперник), TalkBack вручную.

## Прогон R1 №2 — iOS Debug, хостинг, 24.12.2026

**Окружение.** Тот же срез клиента плюс исправление REL-20. iPhone 18 Pro Simulator, iOS 27.0, dev-сборка на Metro 8082 (запущен агентом). Аккаунт Test2000, RU, светлая системная тема. Размер текста возвращён на «large», язык — на русский.

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| RU → EN → RU | Серверные тексты без перезапуска | Совпадает ([17](evidence/2026-12-23-r1-ios/17-rel20-en.jpg), [18](evidence/2026-12-23-r1-ios/18-rel20-ru.jpg)) | REL-20 ✅ |
| Размер текста XXXL на лету | Экраны перестраиваются | Открытые экраны обрезают текст до перезапуска | REL-23 |
| XXXL после перезапуска: главная, уровни, витрина, арена, кошелёк, настройки | Без обрезки | Обрезка только у кнопки героя и счётчиков игры | REL-23 |
| Повтор пройденного уровня 75: F2, B6 | Цели, окно победы | Обе цели найдены, сервер засчитал победу, окна нет; пауза не открывается | REL-22 |

**Не проверено на iOS.** Офлайн (сеть симулятора — сеть Mac), VoiceOver (дерево idb почти пустое), звук, матч и WSS. Уровень 78 основного игрока не трогали, баланс не менялся; у уровня 75 лучший результат улучшился с 3 до 2 ходов из-за повторов.

## Проверка исправлений на Release (preview), 24.12.2026

**Окружение.** Клиент 1f34240 плюс доработка REL-15. Preview пересобрана в отдельной копии по 0114: `APP_VARIANT=preview`, Release, API хостинга. Android: Pixel_7, preview под основным игроком (вход был выполнен ранее), EN. iOS: iPhone 18 Pro, preview без входа — проверены только запуск и экран входа. Доказательства — [evidence/2026-12-24-r1-release](evidence/2026-12-24-r1-release/).

| Находка | Шаг | Факт | Итог |
| --- | --- | --- | --- |
| REL-12 | Витрина → нет сети → сеть, два раза | «View» целиком оба раза ([01](evidence/2026-12-24-r1-release/01-android-rel12-drop-view.jpg)) | ✅ Android |
| REL-11, REL-17 | Кошелёк → 1,000 → 35,000 → «Cancel» | «Spend 1,000 emeralds for 35,000 coins?», баланс 100,004 / 87,219 не изменился ([02](evidence/2026-12-24-r1-release/02-android-rel11-rel17-confirm.jpg)) | ✅ Android |
| REL-20 | Настройки → «Русский» → «Уровни» | «Туман», «Дымка» без перезапуска ([03](evidence/2026-12-24-r1-release/03-android-rel20-ru-titles.jpg)); язык возвращён на English | ✅ Android |
| REL-15 | Настройки → «About» | Первая сборка: последний знак ID срезан. После сокращения ID в клиенте: «7ca242d0…ef8ed3» целиком ([04](evidence/2026-12-24-r1-release/04-android-rel15-player-id.jpg)) | ✅ Android после доработки |
| Запуск iOS Release | Холодный старт preview | Экран входа без стрелки «назад» ([05](evidence/2026-12-24-r1-release/05-ios-preview-sign-in.jpg)) | ✅ iOS |

**Не проверено на Release.** REL-22 и REL-23 на iOS (preview без входа, нужен аккаунт), REL-16 (нужен выход и повторный вход), REL-14/18 повторно (ссылки проверены 23.12 на прежней preview). Смена языка на Android-preview отправила аккаунту основного игрока locale `en`; iOS dev-сборка с русским вернёт `ru` при следующем запуске.

## Сверка R2 с бэкендом, 24.12.2026

Бэкенд `51277e0`, новых коммитов после прошлой сверки нет. Статическое чтение кода по приёмочным сценариям [economy v2 §12](../backend-handoff/economy-v2.md) и запросы к хостингу без токена. Баланс не тратился. Расхождения — раздел «Release R2» в [реестре](../backend-discrepancies.md).

**Деплой и даты.** Ревизию сборки хостинг не отдаёт (R2-11). Маршруты Economy V2 из `51277e0` отвечают 401, значит, деплой их содержит. Курсы обмена в приложении совпадают с §4: обмен V2 включён. Сезон арены 01 идёт по старым правилам (дорожка 0/100/300/500 RP); дорожка и ставки V2 включатся с сезона 02 примерно 04–05.01.2027. Платежи ЮKassa и реклама MAX на хостинге не настроены (ADS2). Стартовый набор, наборы weekly/collector и карта — черновики до решений §13.

| Сценарий | По коду | Тест на бэкенде | Замечание |
| --- | --- | --- | --- |
| CAT-01 | Реализован | Частично | 329 SKU и 12 наборов проверяются; чистая база и неизменность base не покрыты |
| CAT-02 | Реализован | Частично | Нет теста смены валюты |
| CAT-03 | Реализован с допродажей 10 с | Только LIMIT DROP | Источники расходятся — R2-12 |
| CAT-04 | Реализован | Частично | Тест на 201 / 25 %, не на 101 / 20 % |
| PAY-01 | Реализован | Частично | Webhook вместе со сверкой не покрыт |
| PAY-02 | Частично | Частично | R2-5 |
| PAY-03 | Частично | Нет теста рестарта | Возвраты — R2-4 |
| EX-01 | Реализован | Есть | Ошибка снятого пакета — R2-3 |
| OFF-01 | Не включено | Нет | Ждёт решений §13 (карта, акции) |
| LVL-01 | Реализован | Частично | Ровно 2★, 2★, 1★, 3★ не проверяется |
| DAY-01 | Реализован | Есть | Без рекламного продолжения |
| PVP-01 | Реализован | Нет для V2 | Двойная выплата дивизиона при переходе — R2-1 🔴 |
| PVP-02 | Реализован | Частично | Нет теста полуночи и границ 8/9, 12/13 |
| SEA-01 | Частично | Нет | Призы за место выключены — R2-7 |
| SEA-02 | Реализован | Частично | 49/50 и границы в лиге не покрыты |
| ADS-01 | Реализован | Частично | Смена суток и два устройства не покрыты |
| ADS-02 | Реализован | Частично | Нет случая нового сезона и V2; R2-10 |
| ADS-03 | Частично | Частично | EV2-6 🔴 |
| ADS-04 | Частично | Нет | R2-8, только при `continue_max > 1` |
| EVT-01 | Частично | Частично | EV2-1, R2-6 |
| ADM-01 | Реализован | Только unit | |
| FIN-01 | Частично | Без проверки сумм | R2-9 |

**Что нельзя проверить с клиента.** Конкурентные, платёжные и миграционные сценарии подтверждает только отчёт бэкенда по §12 («unit-, интеграционные, конкурентные и миграционные тесты, пример сверки заказа, отчёт об откате»). Его пока нет. Сценарии арены V2 на хостинге — после старта сезона 02. Баланс после перезапуска и повторов сверяется тестовым аккаунтом с ненулевым балансом и токеном, в аудит токены не записываются.

## Сверка R3 с окружениями, 24.12.2026

Только чтение: конфигурация клиента и EAS (`eas-cli env:list`, значения не выводились), конфигурация бэкенда `51277e0` по `.env.production.example` и `internal/config/config.go`, запросы к `path-dev` без токена и с заведомо неверными данными (письма не отправлялись).

| Что | Состояние | Кто закрывает |
| --- | --- | --- |
| Production API и WSS | Адреса нет. Окружение `production` в EAS пустое: ни `EXPO_PUBLIC_API_URL`, ни файлов Firebase. Release-сборка всегда ходит в бэкенд (`HAS_BACKEND = !__DEV__ …` в [env.ts](../../src/shared/config/env.ts)), без адреса запросы уйдут в пустую строку. WSS строится из адреса API. | Владелец и бэкенд: поднять изолированный production, задать адрес в EAS `production` |
| Изоляция production на бэкенде | Есть проверка конфигурации: в `APP_ENV=production` запрещены `MAIL_DRIVER=log`, `PUSH_DRIVER=log`, `http://` в CORS, БД без SSL, Redis без пароля. | Бэкенд — заполнить `.env.production` |
| Firebase и APNs | Dev и preview: файлы Firebase загружены в EAS. Production — нет. Бэкенд шлёт push через FCM (и RuStore); APNs-ключ загружается в Firebase. `aps-environment` по варианту — REL-24 исправлен. | Владелец: production-проект или приложения в Firebase, APNs-ключ |
| Почта | Бэкенд требует SMTP в production. Какая почта на `path-dev`, снаружи не видно. | Бэкенд подтвердить |
| OAuth Яндекс | Переменных `EXPO_PUBLIC_YANDEX_*` нет ни в одном окружении EAS, на хостинге провайдер выключен, поле `redirect_uri` отклоняется (R1-2). | [yandex-oauth-setup.md](yandex-oauth-setup.md) |
| Вход, регистрация, восстановление | На `path-dev` есть `auth/register`, `register/verify`, `login`, `password/forgot`, `password/reset`, `refresh`, `logout-all`: на неверные данные отвечают `422 validation_failed`. | Пройти на подписанных сборках с тестовой почтой |
| Удаление аккаунта | Клиент вызывает `DELETE /me` с паролем и восстановление; на хостинге маршрут есть (401 без токена). | Пройти на подписанных сборках с отдельным аккаунтом |
| Ссылки | Схемы по вариантам: `reckonpath`, `reckonpath.dev`, `reckonpath.preview` (0120 #3). https-ссылок нет до домена (0044). | Повторить на подписанной production |
| Матч и реконнект | WSS `/api/v1/arena/ws` на хостинге отвечает 401 без токена, TLS в порядке. | Два аккаунта и два устройства |
| Резервное восстановление | В репозитории бэкенда нет ни инструкции, ни средств бэкапа: в `compose.production.yml` только том `pgdata` (R3-1). | Бэкенд |
| Секреты бэкенда | `firebase-service-account.json` лежит в корне рабочей копии, но в git не отслеживается и закрыт `.gitignore`. | — |

**Блокирует R3.** Нет production-сервера и его адреса, пустое окружение EAS `production`, нет бэкапа. Проверки входа, восстановления, удаления, уведомлений и реконнекта требуют подписанных сборок и тестовых аккаунтов.

## Сверка R4 и R5, 24.12.2026

Только чтение: зависимости и конфигурация клиента, код рекламы, оплаты и согласий, решения 0025, 0073, 0076, 0111, 0114, часть 8 §2 и §12, хостинг `path-dev` из сверок R2 и R3.

### R4 — монетизация в тестовом режиме

| Что | Состояние | Кто закрывает |
| --- | --- | --- |
| Рекламный SDK | Не подключён: в `package.json` нет AppLovin MAX (0076) и сетей-партнёров. В Release провайдер рекламы `null` ([current-ads-provider.ts](../../src/shared/ads/current-ads-provider.ts)), мок только в dev без бэкенда — фальшивой рекламы в релизе нет. | Клиент: этап 3 плана 0114, нужны тестовые ID блоков MAX |
| Подтверждение сервером | На `path-dev` группа `/ads/*` и callback MAX не зарегистрированы (ADS2). Открыты EV2-6 🔴 (перенос права на возврат кубков) и EV2-7 (предложение по каждому результату). | Бэкенд: включить MAX на dev, исправить EV2-6/7 |
| Согласия | ATT через `expo-tracking-transparency` запрашивается только перед показом рекламы, тексты разрешения на RU и EN (`locales/`). UMP/GDPR не подключён — SDK нет (0042 #6). | Решение владельца: нужен ли UMP для первой волны стран |
| Пять размещений | Проверить нельзя: нет SDK и серверной части на dev. | После SDK и ADS2 |
| ЮKassa | Кнопка оплаты появляется только при доступном канале `yookassa` в рублях и паре «магазин-страна» из `EXPO_PUBLIC_YOOKASSA_MARKETS`; тестовый канал только в dev ([use-commerce.ts](../../src/screens/wallet/model/use-commerce.ts)). В EAS переменной нет — в подписанных сборках кнопки нет, как требует R4. На `path-dev` платёжные маршруты не зарегистрированы. Бэкенд: R2-4, R2-5. | Владелец: каналы по магазинам и странам; бэкенд: тестовый магазин на dev |
| Отмена, потеря сети, повтор, возврат, смена цены и аккаунта | Проверить нельзя без тестового магазина ЮKassa на dev. | После включения тестового магазина |

### R5 — эксплуатация и качество

| Что | Состояние | Кто закрывает |
| --- | --- | --- |
| Sentry | Не подключён: нет `@sentry/react-native`, DSN и загрузки source maps (часть 8 §2.5, план 0114 этап 2). Ошибки сейчас никуда не отправляются. | Перенесено на срок перед открытым релизом ([0126](../decisions/0126-sentry-deferred.md)); клиент после DSN и правил удаления персональных данных |
| Аналитика | Модуля нет, события из решений (0037 #9 и др.) остались `TODO`. Поставщик и схема не согласованы. | Решение владельца: куда и какие события |
| App Attest и Play Integrity | Модуля `modules/app-integrity` нет (часть 8 §10.5, 0114 этап 4); серверной проверки тоже не видно. | Клиент и бэкенд |
| OTA | Подключён 26.12 ([0127](../decisions/0127-ota-updates.md)): каналы `staging` и `production`, политика `fingerprint`. Release preview на iPhone и Android собраны, отпечатки внутри сборок совпадают с репозиторием и чистой копией. Пробное обновление в `staging` на обеих платформах скачалось при первом запуске и включилось со второго, откат вернул версию из сборки ([порядок](ota-updates.md)). | Повторить на первой подписанной сборке EAS |
| Звук, музыка, анимации, слабый Android, фон, память, обновление поверх старой версии | Не проверялось в этой сверке: нужны физические устройства и подписанная сборка. Звук на эмуляторе без окна не воспроизводится. | QA на устройствах |

**Итог.** R4 и R5 почти целиком не начаты на клиенте: нет SDK рекламы, Sentry, аналитики, проверки целостности и OTA. Безопасные значения по умолчанию соблюдены: в релизе нет фальшивой рекламы и нет кнопки оплаты без разрешённого канала. Для старта нужны решения и ключи владельца.

## Сверка R7 с публикацией, 24.12.2026

Только чтение: конфигурация `expo config` для production, ресурсы, решения 0019, 0044, 0060, 0077, части 1, 4, 12, сервер `path-dev` без токена. Ничего не отправлялось в магазины и консоли.

| Что | Состояние | Кто закрывает |
| --- | --- | --- |
| Первая волна магазинов и стран | Не решено: README называет App Store и Google Play, RuStore упоминается в рамках ИП. | Владелец |
| Идентификаторы | `com.reckonpath.app` на iOS и Android, версия 1.0.0, сборки нумерует EAS (`appVersionSource: remote`), схема ссылок `reckonpath`. Название на иконке `ReckonPath` — REL-30. | Владелец — название |
| Иконка | 1024×1024, без прозрачности, есть адаптивная и монохромная иконки Android. | — |
| Карточки RU/EN, скриншоты, рекламные тексты | В репозитории нет. Макеты `design/` не подходят как скриншоты магазина. | Владелец |
| Возрастной рейтинг | Не заполнен. Влияют PvP с незнакомцами, эмоции в матче, жалобы и блокировки, внутриигровая валюта и покупки. | Владелец, анкеты магазинов |
| Права на материалы | Не подтверждены документом: иконки, звуки и музыка (0096, 0097), шрифты Inter и Unbounded (OFL). | Владелец |
| Поддержка | В приложении есть обращения в поддержку. Для карточек нужны e-mail или URL поддержки. | Владелец |
| Данные для ревью | Нужны демо-аккаунт и заметки; обязательный вход — REL-27, вход через Яндекс без Apple — REL-26. | Владелец |
| Документы | Политики на `path-dev` нет, условий нет — REL-28. | Владелец и бэкенд |
| Удаление аккаунта | В приложении есть; веб-страницы для Google нет — REL-29. | Владелец |
| Декларации SDK и приватности | Сейчас в сборке: Firebase Messaging, `expo-notifications`, `expo-tracking-transparency` (ATT), `expo-secure-store`, MMKV. Рекламы, аналитики и Sentry пока нет — анкеты Data safety и App Privacy заполняются по фактическому составу на момент отправки. `AD_ID` без рекламы и манифест приватности — REL-30. | Владелец перед отправкой |
| Ссылки на магазины | `/version` отдаёт пустые `app_store`, `play_market`, `ru_store`: на экранах обновления нет кнопки «Обновить». Принудительное обновление нельзя включать до заполнения ссылок. | Владелец, админка после создания карточек |
| Production-конфигурация | Не готова: пустое окружение EAS `production`, нет сервера (сверка R3). | Владелец и бэкенд |

**Итог.** К публикации не готово. Блокеры ревью — REL-26 (Apple 4.8) и REL-27 (обязательный вход и демо-аккаунт); блокеры карточек — материалы, рейтинг, политика (REL-28), веб-удаление для Google (REL-29); плюс production-окружение. Отправка в магазины — только с отдельного разрешения владельца.

## Прогон R1 №3 — Android Debug, сценарии матрицы, 24.12.2026

**Окружение.** Pixel_7, dev-сборка на Metro 8082 с хостингом, тестовый аккаунт владельца, EN. Гемы не тратились. Доказательства — [evidence/2026-12-24-r1-android](evidence/2026-12-24-r1-android).

### Дейли

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| Открыть до попытки | Карточка дня с полем (0087 #3), топ без спойлеров | Поле, «6×6 · 1 target», элементы и лимит; в топе только «Your rank — after your attempt», топа и медианы нет — сегодня ещё никто не выиграл ([01](evidence/2026-12-24-r1-android/01-daily-before-attempt.jpg)) | Пройдено, DLY-15 |
| Партия: C4 → 2, D5 — цель | Серверная партия | Победа за 2 хода | Пройдено |
| Итог | «Место R из P», серия, награды, без повтора в листе (0061 #3, #6) | «Place 1 of 1», «Streak 1 day · +1», +35 монет, +15 XP, 3★, только «Home» ([02](evidence/2026-12-24-r1-android/02-daily-result.jpg)); баланс 45 028 → 45 063 | Пройдено |
| Экран после победы | Результат дня, «Сыграть ещё (без награды)» (0087 #8), день в календаре, место в топе со временем (0087 #4) | Всё есть; «You · 0:30 · 2 mv» ([04](evidence/2026-12-24-r1-android/04-daily-leaderboard-after.jpg)); превью поля пустое — REL-31 | Пройдено, REL-31 |
| «Play again (no reward)» → победа за 1 ход | Лидерборд и награда не меняются (DLY-04) | Итог «Replay — no reward and no leaderboard» ([06](evidence/2026-12-24-r1-android/06-daily-replay-result.jpg)); баланс 45 063, «Done: 2 moves», топ «2 mv» без изменений; подпись про попытки — REL-32 | Пройдено, DLY-04 |

### События

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| Список | События с датами | «Зимняя разведка» (25.12, 15:00) и «Сигнал в полночь» (31.12), баннер «The next event is coming soon»; тексты на RU — REL-13, «Кристаллы» — REL-34 ([08](evidence/2026-12-24-r1-android/08-events-list.jpg)) | Пройдено |
| Код WMP33USG → «Find event» | Карточка события | Открылась, «Join event» доступен, 12 карт с замками; клавиатура осталась — REL-35 ([09](evidence/2026-12-24-r1-android/09-event-by-code-keyboard.jpg)) | Пройдено |
| «Share» в dev и в preview | Ссылка своей схемы | dev — `reckonpath://` (REL-33), preview — `reckonpath.preview://event-preview/WMP33USG` | Release ✅ |
| Ссылка `event-preview/WMP33USG` в preview | Превью события с призами | Призы мест «30 emeralds · 100 XP» и ниже; «назад» — на карточку ([12](evidence/2026-12-24-r1-android/12-event-preview-prizes.jpg)) | Пройдено |
| Вступление, попытка, приз | — | Не проверялось: событие начнётся 25.12, вступление не согласовано | Нужны данные |

### Профиль, друзья, лидерборды

Тестовый аккаунт в dev-сборке вышел из сессии (REL-36), поэтому этот блок пройден в **preview (Release) под основным игроком Test2000** только на чтение: ничего не забиралось, заявки и вызовы не отправлялись.

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| Профиль → «Details» | Статистика по кампании, арене и дейли | Кампания 77/100, 206/300★, ходы по последним 7 уровням ([14](evidence/2026-12-24-r1-android/14-preview-statistics-campaign.jpg)); арена 2 победы из 26 = 7 %, кубки за 7 дней ([15](evidence/2026-12-24-r1-android/15-preview-statistics-arena.jpg)); дейли — лучшее место #2 | Пройдено |
| `profile/achievements` | Список с прогрессом и статусами | Открывается; тексты на RU — REL-13; прогресс без ограничения целью («206 / 3») ([16](evidence/2026-12-24-r1-android/16-preview-achievements.jpg)) | Пройдено |
| `friends` | Список друзей | test2, 20 кубков, Offline, «Challenge» ([17](evidence/2026-12-24-r1-android/17-preview-friends.jpg)) | Пройдено |
| «+» → ник «tes» | Поиск с отметкой друзей (FRN-02) | test2 — «Friends», test3 — «Add»; мой код и поле кода приглашения ([18](evidence/2026-12-24-r1-android/18-preview-friend-search.jpg)) | Пройдено, FRN-02 |
| Профиль друга | Карточка игрока, личные встречи | «Player profile», 7 : 1, статистика, «Challenge — Friendly, no trophies» ([19](evidence/2026-12-24-r1-android/19-preview-player-profile.jpg)) | Пройдено |
| `leaderboards` | Неделя, сезон, дейли | Неделя пуста; сезон: test2 20, «You» 11 с закреплённой строкой #2 ([20](evidence/2026-12-24-r1-android/20-preview-leaderboard-season.jpg)); дейли: test2 2 хода 0:30 ([21](evidence/2026-12-24-r1-android/21-preview-leaderboard-daily.jpg)) | Пройдено |

### Арена

Preview (Release) под Test2000, только просмотр: поиск матча, «Против карты», сохранение карты и получение наград не запускались.

| Шаг | Ожидание | Факт | Итог |
| --- | --- | --- | --- |
| Вкладка «Арена» | Кубки, лига, сезон, кнопки боя, моя карта, дорожка | 11 кубков, Bronze III, «01 · 11d», прогресс 11/300 → Bronze II, «Fight» и «Vs a map», формат лиги, «Карта 1 · active», дорожка 0/100/300/500 RP (старая по сверке R2) ([22](evidence/2026-12-24-r1-android/22-arena-home.jpg)) | Пройдено, ARN-01 |
| Лидеры и история | Неделя пуста, история матчей | Пять матчей с ботами, подпись «training» как в дизайне 13.x ([23](evidence/2026-12-24-r1-android/23-arena-history.jpg)) | Пройдено |
| Строка истории → детали | Обе карты, повтор, лог ходов (0106 #2) | «Victory · +11», обе карты, повтор 4/4, лог ходов; дата — время открытия — REL-37 ([24](evidence/2026-12-24-r1-android/24-arena-match-details-date.jpg)) | Пройдено, REL-37 |
| «Edit» карты → «назад» без изменений | Редактор с проверкой карты | «Map is valid», счётчики элементов, выход без вопроса и без сохранения ([25](evidence/2026-12-24-r1-android/25-arena-map-editor.jpg)) | Пройдено |

**Не проверено.** DLY-05 («Заново» во время зачётной попытки) — сегодняшняя попытка уже засчитана, повторить можно завтра. DLY-06 и DLY-09 — рекламное продолжение и восстановление скрыты до рекламы (0061 #4). DLY-02, 03, 07, 08, 10–14 требуют смены суток, серии или офлайна.

## Проверка 360 pt и шрифта 130 %, 25.12.2026

Android, эмулятор Pixel 7 с экраном 360×780 dp, русский, шрифт 130 % (часть 3 §12.3). Dev-сборка на моках — большинство экранов; арена, события, достижения и уведомления — preview (Release) под Test2000, только просмотр. Язык preview на время проверки переключался на русский и возвращён на английский.

| Область | Итог |
| --- | --- |
| Вход, регистрация, восстановление, смена пароля и e-mail | Пройдено |
| Главная, уровни | REL-41 |
| Игра: поле, карточка правила, пауза, правила, поражение | Пройдено |
| Итог уровня | REL-39 |
| Дейли, лидерборды | REL-39, REL-40 |
| Витрина, превью, подтверждение и успех покупки | REL-39, REL-41; диалоги в порядке |
| Кошелёк, настройки, устройства, заблокированные, ник, статистика, профиль игрока, игра по коду | Пройдено |
| Профиль, коллекция, друзья | REL-39, REL-41 |
| Редактор | REL-39, REL-42 |
| Арена, история, детали матча | REL-39, REL-40, REL-41 |
| События, карточка события, достижения | Пройдено |
| Уведомления | Просмотрены только в EN: пройдено |
| Светлая тема | Дейли, уровни, витрина, профиль: разметка та же, что в тёмной |
| Шрифт 100 % (preview, тёмная) | Главная, дейли, арена, матч, витрина, профиль, лидерборды, уровни: остаются места, отмеченные «и при 100 %» в REL-40 и REL-41 |

**Не проверено.** Итог дейли, поле 8×8 и 9×9, живой матч и поиск соперника, итог матча, партия события, согласия, код из письма, экраны бана, обслуживания и обновления; светлая тема остальных экранов; английский; 430×932; iOS.

## Покрытие и расхождения с прежними планами

- 46 файлов маршрутов, два layout, 30 каталогов экранов. Для achievements есть тест списка в widgets, отдельного теста в src/screens/achievements нет. В части 11 найдено 157 мобильных ID, из них 61 буквально упоминается в тестах, 96 требуют сопоставления по смыслу. Это не показатель покрытия кода. 12 ADM исключены.
- [0060](../decisions/0060-backend-first-campaign-and-arena.md) исключает гостевой режим. [0072](../decisions/0072-offline-campaign-disabled.md) временно отключает офлайн-кампанию и синхронизацию. Проверять требование входа, корректное сообщение об отсутствии сети, игру по коду и редактор. Возвращать гость/офлайн без решения нельзя. Пункт 5 плана 0114 о синхронизации требует уточнения для первого выпуска.
- Учесть смену OAuth, экономики и рекламы перед переносом старых тест-кейсов. Проверить звук по факту на устройстве. В [audio-playback.ts](../../src/shared/audio/audio-playback.ts) уже есть управление музыкой и громкостью, старый TODO в pause-sheet сам по себе не доказывает отсутствие реализации.
- В Jest встречаются сообщения React об act и Expo Router о недостающих маршрутах в тестовых деревьях. Сопоставить тестовые конфигурации с реальными маршрутами, не подавлять предупреждения глобально.

## Журнал проверок 23.12.2026

В текущем рабочем дереве успешно завершены npm run typecheck, npm run lint, npm run format:check, npm test -- --maxWorkers=4 (341 набор, 2 102 теста) и git diff --check. Эксперимент REL-02 запущен отдельно на Jest без покрытия и подтвердил неправильное состояние. Он не входит в эти 2 102 теста. Проверки запускались через версию Node из .nvmrc. Markdown в проекте исключён из Prettier, поэтому ссылки и полнота матрицы проверяются отдельно.

Повтор 23.12.2026, второй проход, тот же срез. npm run typecheck, npm run lint и npm run format:check чистые. npm test -- --maxWorkers=3 шёл параллельно со сборкой Gradle: 2 100 из 2 102, упали [level-editor-screen](../../src/screens/level-editor/ui/level-editor-screen.test.tsx) и [shop-purchase](../../src/screens/shop/ui/shop-purchase.test.tsx). При отдельном запуске оба набора зелёные — 37 из 37. Это нестабильность под нагрузкой, а не регрессия. Перед кандидатом прогнать полный набор на свободной машине.

После правки REL-14 (якорь в src/app/_layout.tsx), 23.12.2026: npm run typecheck, npm run lint и npm run format:check чистые. npm test -- --maxWorkers=4 — 341 набор, 2 102 теста, все зелёные.
