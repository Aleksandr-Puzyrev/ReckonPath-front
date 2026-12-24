# Вход через Яндекс: что сделать владельцу

24.12.2026 · [Аудит](audit.md) REL-19 · [Реестр расхождений](../backend-discrepancies.md) R1-2 · Решения [0053](../decisions/0053-account-features-plan.md) #3, [0120](../decisions/0120-release-audit-r1-answers.md) #3

Вход и привязка через Яндекс сейчас не работают ни в одной сборке. Причин три: приложение в кабинете Яндекса не настроено на новые адреса возврата, Яндекс выключен на хостинге, клиент и бэкенд расходятся в полях запроса. Шаги 1–3 ваши, шаг 4 — общее решение.

## 1. Кабинет Яндекса (oauth.yandex.ru)

В приложении Яндекс ID добавьте три адреса возврата (Redirect URI):

| Сборка | Адрес возврата |
| --- | --- |
| production | `reckonpath://oauth/yandex` |
| dev | `reckonpath.dev://oauth/yandex` |
| preview | `reckonpath.preview://oauth/yandex` |

Яндекс вернёт игрока в приложение только по адресу из этого списка. Если кабинет не примет адрес с такой схемой, сообщите: схему подберём заново.

Из кабинета понадобятся ClientID (для клиента и бэкенда) и Client secret (только для бэкенда).

## 2. Клиент

`EXPO_PUBLIC_YANDEX_CLIENT_ID` — один ClientID для всех сборок. `EXPO_PUBLIC_YANDEX_REDIRECT_URI` — адрес своей сборки из таблицы выше.

| Где | Что задать |
| --- | --- |
| `.env.local` (локальная dev-сборка) | ClientID и `reckonpath.dev://oauth/yandex` |
| EAS, окружение development | ClientID и `reckonpath.dev://oauth/yandex` |
| EAS, окружение preview | ClientID и `reckonpath.preview://oauth/yandex` |
| EAS, окружение production | ClientID и `reckonpath://oauth/yandex` |

Значения `EXPO_PUBLIC_*` попадают в сборку при упаковке JS. Для dev достаточно перезапустить Metro, preview и production нужно пересобрать. Пока ClientID пуст, кнопки Яндекса в приложении нет.

## 3. Бэкенд на хостинге

Хостинг 24.12 ответил `404 provider_not_supported`: Яндекс там выключен. В окружении сервера нужны `YANDEX_ENABLED=true`, `YANDEX_CLIENT_ID` и `YANDEX_CLIENT_SECRET` (в production — `YANDEX_CLIENT_SECRET_FILE`), затем перезапуск. Адрес возврата бэкенду задавать не нужно: он его не проверяет.

## 4. Решение: лишние поля в запросе (R1-2)

Клиент отправляет в `POST /auth/oauth/yandex` и `POST /me/identities/yandex` поля `redirect_uri` и `state`. Бэкенд принимает только `code` и `code_verifier` и отвечает `422 validation_failed` «Такого поля нет». Так любой вход через Яндекс упадёт даже после шагов 1–3.

Варианты:

- **А (предлагаю).** Клиент перестаёт отправлять `redirectUri` и `state`. `state` уже сверяется на устройстве, а для обмена кода Яндексу адрес возврата не нужен. Правка небольшая, в клиенте и `contracts/openapi.yaml`.
- **Б.** Бэкенд принимает эти поля и игнорирует их.

Скажите, какой вариант выбрать, когда вернёмся ко входу через Яндекс.

## Проверка после настройки

На dev и preview: «Войти через Яндекс» → подтверждение на странице Яндекса → возврат в ту же сборку → вход выполнен. Затем привязка Яндекса в профиле аккаунта с паролем.
