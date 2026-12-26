#!/usr/bin/env bash
# Runs Maestro flows on Android against the dev build on in-app mocks (decision 0123).
# Usage: scripts/e2e.sh [flow or folder, default e2e/]
set -euo pipefail

FLOWS="${1:-e2e}"
PORT="${E2E_METRO_PORT:-8083}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OVERRIDE="$ROOT/.env.development.local"
OUTPUT="$ROOT/e2e/.output"

# The dev build reads EXPO_PUBLIC_* from the .env files; this file wins over .env.local and switches it to the mocks (dev-сборка читает EXPO_PUBLIC_* из файлов .env; этот файл перекрывает .env.local и включает моки).
if [[ -e "$OVERRIDE" ]]; then
  echo "Refusing to run: $OVERRIDE exists. Move it away first." >&2
  exit 1
fi
if lsof -nP -iTCP -sTCP:LISTEN | grep -qE ":($PORT|8081|8082) "; then
  echo "Stop the Metro on 8081, 8082 or $PORT first: a regular one would serve the mocks while the override exists." >&2
  exit 1
fi

cleanup() {
  [[ -n "${METRO_PID:-}" ]] && kill "$METRO_PID" 2>/dev/null || true
  # npx leaves Metro running as its child, so the port owner is stopped too (npx оставляет Metro дочерним процессом, поэтому останавливаем и владельца порта).
  lsof -ti "tcp:$PORT" -sTCP:LISTEN | xargs kill 2>/dev/null || true
  while lsof -ti "tcp:$PORT" -sTCP:LISTEN >/dev/null; do sleep 1; done
  rm -f "$OVERRIDE"
}
trap cleanup EXIT

printf 'EXPO_PUBLIC_API_URL=\nEXPO_PUBLIC_WS_URL=\nEXPO_PUBLIC_YANDEX_CLIENT_ID=\nEXPO_PUBLIC_YANDEX_REDIRECT_URI=\nEXPO_PUBLIC_MOCK_DAILY_LEVEL=e2e\n' > "$OVERRIDE"

cd "$ROOT"
APP_VARIANT=development npx expo start --dev-client --port "$PORT" --clear > "$ROOT/e2e/.metro.log" 2>&1 &
METRO_PID=$!
until curl -s -m 2 "http://127.0.0.1:$PORT/status" | grep -q running; do sleep 2; done

adb reverse "tcp:$PORT" "tcp:$PORT" > /dev/null

export MAESTRO_CLI_NO_ANALYTICS=1 MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED=true
export JAVA_HOME="${JAVA_HOME:-$(/usr/libexec/java_home -v 17)}"
mkdir -p "$OUTPUT"
"$HOME/.maestro/bin/maestro" --platform android test -e "METRO_PORT=$PORT" --test-output-dir "$OUTPUT" "$FLOWS"
