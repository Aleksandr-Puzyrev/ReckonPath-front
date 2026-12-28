import type { NativeIntent } from "expo-router";

const OAUTH_RETURN = /^[^:]+:\/\/oauth\//;

// The auth session reads the provider's return link itself; opening it as a screen would close the sign-in screen (ссылку возврата от провайдера читает сама сессия входа; переход по ней как по адресу закрыл бы экран входа).
export const redirectSystemPath: NonNullable<NativeIntent["redirectSystemPath"]> = ({
  path,
  initial,
}) => {
  if (!OAUTH_RETURN.test(path)) return path;
  return initial ? "/" : null;
};
