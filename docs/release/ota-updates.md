  # Обновления без магазина (EAS Update)

Решение — [0127](../decisions/0127-ota-updates.md). Документация — [EAS Update](https://docs.expo.dev/eas-update/introduction/).

## Что это

Приложение состоит из нативной части (iOS и Android, библиотеки) и части на JavaScript (экраны, логика, тексты, картинки). `expo-updates` заменяет вторую часть без новой сборки и проверки в магазине. При запуске приложение спрашивает сервер Expo о новой версии, скачивает её в фоне и включает со следующего запуска.

| Можно обновить | Нужна новая сборка |
| --- | --- |
| Ошибки в экранах и логике, тексты RU и EN, стили, картинки, уровни внутри приложения | Новая нативная библиотека, версия Expo, разрешения, иконка, заставка, название, `app.json`, `app.config.ts`, файлы Firebase |

Магазины разрешают исправления и мелкие улучшения, но не смену назначения приложения в обход проверки.

## Как выпустить

Команды запускать из чистого закоммиченного дерева после полных проверок.

```bash
# бета (канал staging)
APP_VARIANT=preview \
RECKON_ANDROID_GOOGLE_SERVICES_FILE=./secrets/google-services.json \
RECKON_IOS_GOOGLE_SERVICES_FILE=./firebase/preview/GoogleService-Info.plist \
npx eas-cli@latest update --channel staging --environment preview --message "<что исправлено>"

# магазин: сначала 10 % игроков, затем поднять долю; пути — к файлам Firebase для production
RECKON_ANDROID_GOOGLE_SERVICES_FILE=<файл> RECKON_IOS_GOOGLE_SERVICES_FILE=<файл> \
npx eas-cli@latest update --channel production --environment production --rollout-percentage=10 --message "<что исправлено>"
npx eas-cli@latest update:edit
```

- `APP_VARIANT=preview` и пути к файлам Firebase обязательны: без них отпечаток не совпадёт и бета обновления не увидит. `--environment` файловые переменные EAS не подставляет (проверено на eas-cli 28.5.0).
- Сверить `runtimeVersion` в выводе команды с версией сборки. Отличается — нативная часть изменилась, нужна новая сборка.
- Проверить на устройстве: открыть приложение, подождать загрузку, закрыть полностью, открыть снова.

## Отпечаток и его исключения

Отпечаток считается по нативным файлам, включая `node_modules`. Сборка Android правит там манифест `masked-view`, поэтому он исключён в [.fingerprintignore](../../.fingerprintignore): иначе обновления с рабочего компьютера не подошли бы к облачной сборке iPhone. Там же исключён `.gitignore`, а в [fingerprint.config.js](../../fingerprint.config.js) — команды `scripts` из `package.json`: их правка не должна отрезать выпущенные сборки от обновлений. Проверка, если обновление не приходит, — сравнить отпечаток чистой копии после `npm ci` и рабочей:

```bash
APP_VARIANT=preview npx expo-updates runtimeversion:resolve --platform ios
```

Отпечаток внутри локального APK может быть неверным, и тогда обновления на такую сборку не придут. Повторная сборка Gradle иногда оставляет старое значение. 26.12 неверным он вышел и при чистой сборке: `21c2…` вместо `a9f1…`. Тот же шаг, запущенный отдельно после сборки, дал правильное значение. Точная причина не найдена; похоже, шаг прочитал файлы, которые параллельная сборка меняла в этот момент.

Поэтому перед раздачей APK сверять два значения. Обе команды запускать в папке сборки, вторую — с `APP_VARIANT=preview` и путём к файлу Firebase:

```bash
unzip -p android/app/build/outputs/apk/release/app-release.apk assets/fingerprint
npx expo-updates runtimeversion:resolve --platform android
```

Если они разошлись, удалить `android/app/build/generated/assets/createReleaseUpdatesResources`, запустить `./gradlew :app:createReleaseUpdatesResources`, затем `./gradlew :app:assembleRelease` и сверить снова.

## Как откатить

`npx eas-cli@latest update:rollback` — вернуть прошлое обновление или версию из сборки. Незавершённую выкатку на часть игроков отменяет `npx eas-cli@latest update:revert-update-rollout`. Откат приходит так же, со следующего запуска. Если обновление изменило формат сохранённых данных, откат может их не прочитать: такие изменения сначала проверять на бете.

Вернуться к версии из сборки без вопросов в терминале (`<отпечаток>` — из вывода при выпуске, для каждой платформы свой):

```bash
npx eas-cli@latest update:roll-back-to-embedded --channel staging --platform ios --runtime-version <отпечаток> --message "<причина>"
```

## Файлы Firebase на другом компьютере

В EAS, в окружении `preview`, оба файла имеют видимость Sensitive, поэтому их можно скачать: `npx eas-cli@latest env:pull preview --path .env.preview.local` — файлы появятся в `.eas/.env/`. В Git их не добавлять.

## Проверка 26.12.2026

Release preview на симуляторе iPhone и эмуляторе Android: обновление скачалось при первом запуске и включилось со второго, откат вернул версию из сборки так же.
