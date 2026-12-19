# 0116. Окружения EAS

19.12.2026. Согласовано с разработчиком в продолжение [0114](0114-release-plan.md). Уточняет часть 8 §12.1 для preview.

Проект [@aleksandr-puzyrev/ReckonPath](https://expo.dev/accounts/aleksandr-puzyrev/projects/ReckonPath) привязан через app.json. Все варианты используют один projectId. Идентификаторы приложений определяет [0078](0078-app-identifiers.md).

| Окружение | EXPO_PUBLIC_API_URL | Файлы Firebase в EAS |
| --- | --- | --- |
| development | https://path-dev.dynnamn.ru/api | Android и iOS для .dev |
| preview | https://path-dev.dynnamn.ru/api | Android и iOS для .preview |
| production | Не задан | Не загружены |

Разработчик разрешил использовать общий dev-сервер для development и preview и загрузить соответствующие файлы Firebase в секретные файловые переменные проекта. Android использует RECKON_ANDROID_GOOGLE_SERVICES_FILE, iOS — RECKON_IOS_GOOGLE_SERVICES_FILE. Идентификаторы проверены до загрузки, распределение переменных сверено через EAS CLI. Подписание, облачные сборки и публикация выполняются отдельно.

Локальная копия для iOS preview хранится в `firebase/preview/GoogleService-Info.plist` и исключена из Git. В EAS она загружена только в preview. Для локальной проверки передайте путь к этому файлу в `RECKON_IOS_GOOGLE_SERVICES_FILE` вместе с `APP_VARIANT=preview`.
