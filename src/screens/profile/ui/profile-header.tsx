import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { ProfilePortrait } from "@entities/item";
import type { AvatarColors, ProfileTextures } from "@entities/item";
import { formatNumber } from "@shared/lib";
import { Gradient } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";

import PencilIcon from "@assets/icons/levels/editor.svg";

import { styles } from "./profile-header-styles";

interface ProfileLevel {
  level: number;
  xp: number;
  xpToNext: number;
}

interface ProfileLeague {
  label: string;
  trophies: number;
}

interface IProfileHeader {
  nickname: string;
  progress: ProfileLevel | null;
  title?: string | undefined;
  league?: ProfileLeague | undefined;
  avatar?: ProfileTextures | undefined;
  frame?: ProfileTextures | undefined;
  avatarColors?: AvatarColors | undefined;
  animateAvatar?: boolean | undefined;
  badges?: ReactNode;
  onNicknamePress?: () => void;
}

const PERCENT = 100;

const ProfileHeader = ({
  nickname,
  progress,
  title,
  league,
  avatar,
  frame,
  avatarColors,
  animateAvatar,
  badges,
  onNicknamePress,
}: IProfileHeader) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const fillShare =
    progress === null || progress.xpToNext <= 0 ? 0 : Math.min(1, progress.xp / progress.xpToNext);
  const summary =
    progress === null
      ? null
      : [
          t("profile.level", { level: progress.level }),
          league?.label,
          league === undefined
            ? undefined
            : t("profile.header.trophies", {
                count: league.trophies,
                value: formatNumber(league.trophies, i18n.language),
              }),
        ]
          .filter(Boolean)
          .join(" · ");
  const name = (
    <View style={styles.nameRow}>
      <Text variant="title.l" style={styles.onHero} numberOfLines={1}>
        {nickname}
      </Text>
      {onNicknamePress === undefined ? null : (
        <PencilIcon
          width={theme.sizes.icon.s}
          height={theme.sizes.icon.s}
          color={theme.colors.onHero.secondary}
        />
      )}
    </View>
  );

  return (
    <View style={styles.card}>
      <Gradient name="heroHome" radius={theme.radius.xxl} />
      <View style={styles.header}>
        <ProfilePortrait
          name={nickname}
          avatar={avatar}
          frame={frame}
          avatarColors={avatarColors}
          animate={animateAvatar}
          radius={theme.sizes.avatar.profile / 2}
        />
        <View style={styles.texts}>
          {title === undefined ? null : (
            <Text variant="eyebrow" style={styles.dim} numberOfLines={1}>
              {t("profile.header.titleLine", { title })}
            </Text>
          )}
          {onNicknamePress === undefined ? (
            <View accessibilityRole="header">{name}</View>
          ) : (
            <Pressable
              testID="profile-nickname"
              accessibilityRole="button"
              accessibilityLabel={nickname}
              accessibilityHint={t("nick.title")}
              onPress={onNicknamePress}
            >
              {name}
            </Pressable>
          )}
          {summary === null ? null : (
            <Text variant="body.s" style={styles.dim} numberOfLines={1}>
              {summary}
            </Text>
          )}
        </View>
      </View>
      {progress === null ? null : (
        <View style={styles.xpRow}>
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: progress.xpToNext, now: progress.xp }}
          >
            <View style={[styles.fill, { width: `${fillShare * PERCENT}%` }]} />
          </View>
          <Text variant="caption" style={styles.onHero}>
            {t("profile.xp", { xp: progress.xp, max: progress.xpToNext })}
          </Text>
        </View>
      )}
      {badges}
    </View>
  );
};

export default ProfileHeader;
