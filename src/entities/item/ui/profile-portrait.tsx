import MaskedView from "@react-native-masked-view/masked-view";
import { Image } from "expo-image";
import { useState } from "react";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { SvgXml } from "react-native-svg";
import { useUnistyles } from "react-native-unistyles";

import { Gradient } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";

import { isDefaultAvatarPalette, renderAvatarArt } from "../model/avatar-art";
import type { AvatarColors } from "../model/item-type";
import type { ProfileTextures } from "../model/shop-texture";

import AnimationPreview from "./animation-preview";
import { styles } from "./profile-portrait-styles";

interface IProfilePortrait {
  name: string;
  avatar?: ProfileTextures | undefined;
  avatarColors?: AvatarColors | undefined;
  frame?: ProfileTextures | undefined;
  radius: number;
  size?: number;
  animate?: boolean | undefined;
  themeMode?: "light" | "dark";
}

const ProfilePortrait = ({
  name,
  avatar,
  avatarColors,
  frame,
  radius,
  size,
  animate,
  themeMode,
}: IProfilePortrait) => {
  const { rt, theme: appTheme } = useUnistyles();
  const [unavailableMask, setUnavailableMask] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const side = size ?? appTheme.sizes.avatar.profile;
  const theme = themeMode ?? (rt.themeName === "light" ? "light" : "dark");
  const avatarUrl = avatar?.[theme];
  const frameUrl = frame?.[theme];
  const maskCandidate = frameUrl === undefined ? undefined : frame?.mask?.[theme];
  const maskUrl = maskCandidate === unavailableMask ? undefined : maskCandidate;
  const palette = avatarColors?.[theme];
  const customArt =
    animate &&
    avatar?.avatarKey !== undefined &&
    palette !== undefined &&
    !isDefaultAvatarPalette(theme, palette)
      ? renderAvatarArt(avatar.avatarKey, theme, palette)
      : null;
  const animation = animate && !reduceMotion && customArt === null ? avatar?.animation : undefined;
  const poster =
    avatarUrl === undefined ? null : (
      <Image
        source={avatarUrl}
        testID="profile-avatar-texture"
        recyclingKey={avatarUrl}
        cachePolicy="disk"
        contentFit="contain"
        style={styles.texture}
      />
    );
  const border = frameUrl !== undefined && (
    <Image
      source={frameUrl}
      testID="profile-frame-texture"
      recyclingKey={frameUrl}
      cachePolicy="disk"
      contentFit="contain"
      style={styles.texture}
    />
  );
  const content = (
    <View style={[styles.avatar, { borderRadius: maskUrl === undefined ? radius : 0 }]}>
      {!poster && !animation && !customArt ? (
        <>
          <Gradient name="primary" radius={maskUrl === undefined ? radius : 0} />
          <Text
            variant={side < appTheme.sizes.avatar.profile ? "title.m" : "display.m"}
            style={styles.letter}
          >
            {name.slice(0, 1).toUpperCase()}
          </Text>
        </>
      ) : null}
      {customArt !== null ? (
        <View style={styles.texture} testID="profile-avatar-custom-colors">
          <SvgXml xml={customArt} width="100%" height="100%" fallback={poster ?? <View />} />
        </View>
      ) : animation === undefined ? (
        poster
      ) : (
        <View style={styles.texture}>
          <AnimationPreview
            key={animation[theme].url}
            animation={animation[theme]}
            loop={animation.loop}
            fallback={poster}
            fill
          />
        </View>
      )}
    </View>
  );

  return (
    <View style={{ width: side, height: side }}>
      {maskUrl === undefined ? (
        content
      ) : (
        <MaskedView
          key={maskUrl}
          style={styles.masked}
          androidRenderingMode="software"
          maskElement={
            <Image
              source={maskUrl}
              testID="profile-avatar-mask"
              recyclingKey={maskUrl}
              cachePolicy="disk"
              contentFit="contain"
              onError={() => setUnavailableMask(maskUrl)}
              style={styles.masked}
            />
          }
        >
          {content}
        </MaskedView>
      )}
      {animate && frame?.animation && !reduceMotion ? (
        <View style={styles.texture}>
          <AnimationPreview
            animation={frame.animation[theme]}
            loop={frame.animation.loop}
            fallback={border}
            fill
          />
        </View>
      ) : (
        border
      )}
    </View>
  );
};

export default ProfilePortrait;
