# Вход через Яндекс: что сделать владельцу

24.12.2026 · [Аудит](audit.md) REL-19, REL-26 · Решения [0121](../decisions/0121-release-audit-config-and-oauth.md) #1, #6

Клиент готов: открывает страницу Яндекса в системном браузере, получает код по адресу возврата своей сборки и отправляет на сервер только `code` и `codeVerifier` (PKCE). Сервер сам обменивает код на токен и берёт у Яндекса ID, имя и e-mail. Осталось три шага: приложение в Яндексе, переменные клиента, включение на сервере. На iOS Яндекс оставляем без Sign in with Apple (0121 #6); если ревью Apple отклонит по правилу 4.8, скроем его на iOS.

## Шаг 1. Приложение в Яндекс ID

1. Откройте https://oauth.yandex.ru/client/new/id/ под аккаунтом Яндекса, которым будете владеть приложением.
2. Во всплывающем окне выберите **«Для авторизации пользователей»** (тип потом не меняется).
3. Заполните «Название вашего сервиса» — `Reckon Path`, иконку (до 1 МБ, подойдёт `assets/images/icon.png`) и «Контактную почту». Нажмите «Продолжить».
4. Платформы: отметьте **«Веб-сервисы»** — только у неё есть поле Redirect URI, а приложение входит через браузер. «iOS-приложение» и «Android-приложение» нужны для LoginSDK Яндекса, мы его не используем — не отмечайте.
5. В «Redirect URI» добавьте три адреса, каждый отдельной строкой:

   | Сборка | Redirect URI |
   | --- | --- |
   | dev | `reckonpath.dev://oauth/yandex` |
   | preview | `reckonpath.preview://oauth/yandex` |
   | production | `reckonpath://oauth/yandex` |

   Адрес должен совпадать полностью — схема и путь. **Если форма не примет адрес не на https**, остановитесь и напишите мне: тогда понадобится https-страница, которая перебросит в приложение, это отдельная работа.

6. Права доступа: **«Доступ к логину, имени и фамилии, полу»** и **«Доступ к адресу электронной почты»**. Больше ничего не нужно.
7. Сохраните. На странице приложения (https://oauth.yandex.ru — нажмите на его название) появятся **ClientID** и **Client secret**.

## Шаг 2. Клиент

ClientID публичный, секрет клиенту не нужен.

| Где | `EXPO_PUBLIC_YANDEX_CLIENT_ID` | `EXPO_PUBLIC_YANDEX_REDIRECT_URI` |
| --- | --- | --- |
| `.env.local` у вас на Mac (dev) | ClientID | `reckonpath.dev://oauth/yandex` |
| EAS, окружение `development` | ClientID | `reckonpath.dev://oauth/yandex` |
| EAS, окружение `preview` | ClientID | `reckonpath.preview://oauth/yandex` |
| EAS, окружение `production` | ClientID | `reckonpath://oauth/yandex` |

В EAS — https://expo.dev → проект ReckonPath → Environment variables, видимость «Plain text» (переменные `EXPO_PUBLIC_*` всё равно попадают в приложение). Или командой, по одной на окружение и переменную:

```bash
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_YANDEX_CLIENT_ID --value <ClientID> --visibility plaintext
```

После правки `.env.local` перезапустите Metro (`npm start`), после EAS пересоберите preview и production. Пока ClientID пуст, кнопки Яндекса в приложении нет.

## Шаг 3. Сервер

Передать бэкендеру. Секрет — только в серверную конфигурацию, не в чат и не в git.

- `YANDEX_ENABLED=true`
- `YANDEX_CLIENT_ID=<ClientID>`
- `YANDEX_CLIENT_SECRET=<Client secret>` на dev; в production — файлом через `YANDEX_CLIENT_SECRET_FILE`
- перезапуск API

Сейчас `path-dev` отвечает `404 provider_not_supported` — так будет, пока провайдер выключен. Разбор запроса менять не нужно: клиент уже не шлёт `redirect_uri` и `state` (0121 #1).

## Шаг 4. Проверка

Скажите, когда шаги 1–3 сделаны. Проверю на dev-сборках обеих платформ: «Войти через Яндекс» → страница Яндекса → возврат в ту же сборку → вход; затем привязка и отвязка Яндекса в аккаунте с паролем.
