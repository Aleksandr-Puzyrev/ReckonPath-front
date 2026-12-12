import { Image } from "expo-image";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";

import { useProfileBadges, useSelectProfileBadges } from "@entities/wallet";
import { apiAssetUrl, errorMessageKey } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Sheet } from "@shared/ui/sheet";
import { Text } from "@shared/ui/text";

import { styles } from "./profile-badge-styles";

interface IProfileBadges {
  isOnline: boolean;
  onToast: (text: string) => void;
}

const BADGE_LIMIT = 3;

const ProfileBadges = ({ isOnline, onToast }: IProfileBadges) => {
  const { t } = useTranslation();
  const query = useProfileBadges();
  const { mutate, isPending } = useSelectProfileBadges();
  const [isOpen, setIsOpen] = useState(false);
  const badges = query.data?.selected ?? [];
  const ids = badges.map(({ id }) => id);
  const isFull = ids.length >= BADGE_LIMIT;

  const toggle = (id: string, isSelected: boolean) => {
    const next = isSelected ? ids.filter((selectedId) => selectedId !== id) : [...ids, id];
    mutate(next, { onError: (error) => onToast(t(errorMessageKey(error))) });
  };

  return (
    <>
      <Pressable
        testID="profile-badges"
        accessibilityRole="button"
        accessibilityLabel={t("profile.badges.manage")}
        onPress={() => setIsOpen(true)}
        style={styles.trigger}
      >
        <Text variant="caption" style={styles.heroLabel}>
          {t("profile.badges.title")}
        </Text>
        <View style={styles.row}>
          {badges.map(({ id, title, image }) => (
            <Image
              key={id}
              source={apiAssetUrl(image)}
              accessibilityLabel={title}
              style={styles.badgeImage}
            />
          ))}
        </View>
      </Pressable>
      <Sheet isOpen={isOpen} onDismiss={() => setIsOpen(false)} isScrollable>
        <View style={styles.list}>
          <Text variant="title.l" accessibilityRole="header">
            {t("profile.badges.title")}
          </Text>
          {isOnline ? null : <Text variant="body.s">{t("common.offline")}</Text>}
          {query.data === undefined && isOnline && query.isPending ? (
            <ActivityIndicator accessibilityLabel={t("profile.badges.title")} />
          ) : null}
          {query.data === undefined && isOnline && query.isError ? (
            <>
              <Text variant="body.s">{t(errorMessageKey(query.error))}</Text>
              <Button label={t("common.retry")} onPress={() => void query.refetch()} />
            </>
          ) : null}
          {query.data?.items.length === 0 ? (
            <Text variant="body.s">{t("profile.badges.empty")}</Text>
          ) : null}
          {query.data?.items.map(({ id, title, image }) => {
            const isSelected = ids.includes(id);
            const disabled = !isOnline || isPending || (isFull && !isSelected);
            return (
              <Pressable
                key={id}
                testID={`profile-badge-${id}`}
                accessibilityRole="checkbox"
                accessibilityLabel={title}
                accessibilityState={{ checked: isSelected, disabled, busy: isPending }}
                disabled={disabled}
                onPress={() => toggle(id, isSelected)}
                style={[styles.option, isSelected && styles.selected]}
              >
                <Image source={apiAssetUrl(image)} style={styles.badgeImage} />
                <Text variant="body.m" style={styles.title}>
                  {title}
                </Text>
                {isSelected ? <Text variant="caption">{t("profile.equipped")}</Text> : null}
              </Pressable>
            );
          })}
          {isFull ? (
            <Text variant="caption">{t("profile.badges.limit", { count: BADGE_LIMIT })}</Text>
          ) : null}
        </View>
      </Sheet>
    </>
  );
};

export default ProfileBadges;
