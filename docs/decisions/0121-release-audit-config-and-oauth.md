# 0121. Аудит выпуска: запрос OAuth и конфигурация магазинов

24.12.2026. Разработчик согласился с рекомендациями по находкам R1-2 и REL-30 из [аудита](../release/audit.md).

1. **Запрос входа и привязки Яндекса (R1-2).** Клиент отправляет в `POST /auth/oauth/{provider}` и `POST /me/identities/{provider}` только `code` и `codeVerifier`. Поля `redirectUri` и `state` убраны из `contracts/openapi.yaml` (`OAuthCode`) и из клиента: `state` сверяется на устройстве до обмена кода, а бэкенду адрес возврата для обмена не нужен. Уточняет 0053 #3 и 0077.
2. **Название на домашнем экране (REL-30).** `name` в app.json — «Reckon Path». `slug` `ReckonPath` и идентификаторы 0078 не меняются.
3. **Без iPad (REL-30).** `ios.supportsTablet` не задаётся (по умолчанию `false`): первая версия только для iPhone. Колонка 470 pt из части 1 остаётся для будущей поддержки планшетов.
4. **Без рекламного ID до рекламы (REL-30).** `com.google.android.gms.permission.AD_ID`, который добавляет `expo-tracking-transparency`, блокируется через `android.blockedPermissions` до подключения рекламного SDK. При подключении MAX (0076) блокировку снять.
5. **Экспортное шифрование (REL-30).** `ios.config.usesNonExemptEncryption: false` — приложение использует только стандартное HTTPS.
6. **Яндекс на iOS без Sign in with Apple (REL-26).** Оставляем вход через Яндекс на iOS без Apple и принимаем риск отклонения по правилу Apple 4.8. Если ревью отклонит — скрываем Яндекс на iOS (вход только по почте, исключение 4.8) либо добавляем Sign in with Apple.

## Consequences

- После изменения `app.json` нужна пересборка dev и preview.
- Шаги владельца по Яндексу — [yandex-oauth-setup.md](../release/yandex-oauth-setup.md); вариант Б для бэкенда больше не нужен.
