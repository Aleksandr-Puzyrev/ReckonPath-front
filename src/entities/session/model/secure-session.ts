import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store";
import { uuidv7 } from "uuidv7";

const REFRESH_TOKEN_KEY = "reckon-path.refresh-token";
const DEVICE_ID_KEY = "reckon-path.device-id";
const WRITE_RETRY_MS = 10_000;

let unsavedToken: string | null = null;
let retry: ReturnType<typeof setTimeout> | undefined;

// A full disk rejects the write, but the server has already replaced the old token: sending it again would end the session (переполненный диск не принимает запись, но сервер уже заменил старый токен: его повторная отправка завершила бы сессию).
const writeUnsavedToken = async () => {
  const token = unsavedToken;
  if (token === null) return;
  try {
    await setItemAsync(REFRESH_TOKEN_KEY, token);
    if (unsavedToken === token) unsavedToken = null;
  } catch {
    if (unsavedToken === token) retry = setTimeout(writeUnsavedToken, WRITE_RETRY_MS);
  }
};

export const readRefreshToken = async () => unsavedToken ?? getItemAsync(REFRESH_TOKEN_KEY);

export const saveRefreshToken = async (refreshToken: string) => {
  clearTimeout(retry);
  unsavedToken = refreshToken;
  await writeUnsavedToken();
};

export const deleteRefreshToken = async () => {
  clearTimeout(retry);
  unsavedToken = null;
  await deleteItemAsync(REFRESH_TOKEN_KEY);
};

export const readDeviceId = async () => {
  const saved = await getItemAsync(DEVICE_ID_KEY);
  if (saved !== null) return saved;
  const created = uuidv7();
  await setItemAsync(DEVICE_ID_KEY, created);
  return created;
};
