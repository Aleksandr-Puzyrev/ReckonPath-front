import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useCompetitionAvailable } from "@entities/competition";
import { PREVIEW_LEVEL, SHOWCASE_LEVEL } from "@entities/level";
import { AccountGate } from "@features/link-account";
import { Button } from "@shared/ui/button";
import { Screen } from "@shared/ui/screen";
import { Text } from "@shared/ui/text";
import { Toast } from "@shared/ui/toast";
import type { ToastMessage } from "@shared/ui/toast";
import { AchievementPreview } from "@widgets/achievements";
import { BoardTryout } from "@widgets/board";
import { CollectionGrid, SlotSheet } from "@widgets/collection";
import { ProfileFriendsRow } from "@widgets/profile-friends-row";
import { leagueLabelOf } from "@widgets/arena-hero";

import { NICKNAME_CHANGED_NOTICE } from "../model/profile-notice";
import { useProfileScreen } from "../model/use-profile-screen";

import ProfileBadges from "./profile-badges";
import ProfileHeader from "./profile-header";
import ProfileStats from "./profile-stats";
import ProfileStatus from "./profile-status";
import ProfileTop from "./profile-top";
import { styles } from "./profile-screen-styles";

const ProfileScreen = () => {
  const { t } = useTranslation();
  const { theme, rt } = useUnistyles();
  const profile = useProfileScreen();
  const isFocused = useIsFocused();
  const competitionAvailable = useCompetitionAvailable();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const showToast = (text: string) => setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  const { notice } = useLocalSearchParams<{ notice?: string }>();
  // The nickname screen reports its result through the route, since it has closed by then (экран ника сообщает результат через маршрут, потому что к этому моменту уже закрыт).
  const noticeToast = notice === NICKNAME_CHANGED_NOTICE ? { id: 0, text: t("nick.saved") } : null;

  return (
    <Screen style={styles.screen}>
      <View style={styles.top}>
        <ProfileTop onSettings={() => router.push("/settings")} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {profile.isGuest ? (
          <>
            <ProfileHeader nickname={t("settings.account.guest")} progress={null} />
            <AccountGate
              title={t("profile.saveProgress")}
              body={t("profile.guestNote")}
              onSignUp={() => router.push("/account/sign-up")}
              onSignIn={() => router.push("/account/sign-in")}
            />
          </>
        ) : null}
        {!profile.isGuest && profile.me === undefined ? (
          <ProfileStatus
            isPending={profile.isPending}
            isOnline={profile.isOnline}
            onRetry={profile.handleRetry}
          />
        ) : null}
        {profile.isGuest || profile.me === undefined ? null : (
          <>
            <ProfileHeader
              nickname={profile.me.nickname}
              avatarColors={profile.me.avatarColors}
              animateAvatar={isFocused && profile.slot === null}
              progress={profile.me}
              title={
                profile.inventory.find(
                  ({ itemId, slot }) => slot === "title" && itemId === profile.loadout.title,
                )?.item.name
              }
              league={
                profile.me.arena === undefined
                  ? undefined
                  : {
                      label: leagueLabelOf(profile.me.arena.league, profile.me.arena.division),
                      trophies: profile.me.arena.trophies,
                    }
              }
              avatar={
                profile.inventory.find(
                  ({ itemId, slot }) => slot === "avatar" && itemId === profile.loadout.avatar,
                )?.item.profileTextures
              }
              frame={
                profile.inventory.find(
                  ({ itemId, slot }) => slot === "frame" && itemId === profile.loadout.frame,
                )?.item.profileTextures
              }
              badges={<ProfileBadges isOnline={profile.isOnline} onToast={showToast} />}
              onNicknamePress={() => router.push("/profile/nickname")}
            />
            {profile.friendCounts === undefined ? null : (
              <ProfileFriendsRow
                counts={profile.friendCounts}
                friends={profile.friendList}
                onPress={() => router.push("/friends")}
              />
            )}
            {competitionAvailable && <ProfileStats />}
            <Text variant="eyebrow" style={styles.section}>
              {t("profile.collection")}
            </Text>
            <CollectionGrid
              loadout={profile.loadout}
              inventory={profile.inventory}
              onSlotPress={profile.handleSlotPress}
            />
          </>
        )}
        {!profile.isGuest && competitionAvailable && (
          <AchievementPreview onOpenAll={() => router.push("/profile/achievements")} />
        )}
        <Button
          testID="profile-settings"
          label={t("settings.title")}
          variant="secondary"
          size="l"
          onPress={() => router.push("/settings")}
        />
      </ScrollView>
      <SlotSheet
        slot={profile.slot}
        profileName={profile.me?.nickname ?? ""}
        avatarColors={profile.me?.avatarColors}
        loadout={profile.loadout}
        inventory={profile.inventory}
        isOnline={profile.isOnline}
        renderBoard={(item) =>
          PREVIEW_LEVEL === undefined ? null : (
            <BoardTryout
              level={profile.slot === "fence" ? SHOWCASE_LEVEL : PREVIEW_LEVEL}
              size={theme.sizes.shop.previewVisual}
              look={{
                packageUrl: item?.skinUrl ?? null,
                theme: rt.themeName === "light" ? "light" : "dark",
                ...(item?.skin === undefined ? {} : { skin: item.skin }),
              }}
            />
          )
        }
        onOpenShop={() => {
          const isAvatar = profile.slot === "avatar";
          profile.handleSlotClose();
          router.push(isAvatar ? { pathname: "/shop", params: { category: "avatar" } } : "/shop");
        }}
        onToast={showToast}
        onClose={profile.handleSlotClose}
      />
      <Toast
        message={toast ?? noticeToast}
        onHide={() => {
          setToast(null);
          router.setParams({ notice: undefined });
        }}
      />
    </Screen>
  );
};

export default ProfileScreen;
