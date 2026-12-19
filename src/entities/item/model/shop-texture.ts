import { apiAssetUrl } from "@shared/api";

import type { ShopItemView } from "./item-type";
import { shopAnimationOf } from "./shop-animation";
import type { ShopAnimation } from "./shop-animation";

const TEXTURE_PATH = /^\/shop\/files\/[0-9a-f]{64}\.(png|jpg)$/;

export const shopTextureUrl = (path: string | undefined) =>
  path !== undefined && TEXTURE_PATH.test(path) ? apiAssetUrl(path) : undefined;

export interface ThemedTexture {
  light?: string | undefined;
  dark?: string | undefined;
}

export interface ProfileTextures extends ThemedTexture {
  mask?: ThemedTexture;
  animation?: ShopAnimation;
  avatarKey?: string;
}

export const profileTexturesOf = (item: ShopItemView | undefined): ProfileTextures | undefined => {
  if (
    item === undefined ||
    (item.render !== "textures" && item.render !== "lottie") ||
    (item.kind !== "avatar" && item.kind !== "frame")
  ) {
    return undefined;
  }
  const light = shopTextureUrl(item.textures?.[item.kind]);
  const dark = item.singleTheme === true ? light : shopTextureUrl(item.dark?.textures?.[item.kind]);
  const animation = item.kind === "avatar" ? shopAnimationOf(item) : undefined;
  const lightMask = item.kind === "frame" ? shopTextureUrl(item.textures?.avatarMask) : undefined;
  const darkMask =
    item.kind === "frame"
      ? (shopTextureUrl(item.dark?.textures?.avatarMask) ?? lightMask)
      : undefined;
  if (light === undefined && dark === undefined && animation === undefined) return undefined;
  return {
    light,
    dark,
    ...(animation === undefined ? {} : { animation }),
    ...(lightMask === undefined && darkMask === undefined
      ? {}
      : { mask: { light: lightMask, dark: darkMask } }),
    ...(item.kind === "avatar" && item.avatarCustomization !== undefined
      ? { avatarKey: item.key }
      : {}),
  };
};
