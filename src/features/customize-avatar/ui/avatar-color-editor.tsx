import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { ProfilePortrait, isDefaultAvatarPalette } from "@entities/item";
import type {
  AvatarColors,
  AvatarCustomization,
  AvatarPalette,
  ProfileTextures,
} from "@entities/item";
import { playerKeys } from "@entities/player";
import { updateAvatarColorsMutationOptions, walletKeys } from "@entities/wallet";
import type { Me } from "@entities/wallet";
import { errorMessageKey } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Segmented } from "@shared/ui/segmented";
import { Text } from "@shared/ui/text";

import swatches from "./avatar-swatches.json";
import { styles } from "./avatar-color-editor-styles";

const GROUPS = ["signal", "face", "metal"] as const;

const SWATCHES: Readonly<Record<keyof AvatarPalette, Readonly<Record<string, string>>>> = swatches;

interface IAvatarColorEditor {
  name: string;
  avatar: ProfileTextures;
  frame?: ProfileTextures | undefined;
  customization: AvatarCustomization;
  saved?: AvatarColors | undefined;
  isOnline: boolean;
  onClose: () => void;
  onToast: (message: string) => void;
}

type ThemeMode = keyof AvatarColors;

const sameColors = (left: AvatarColors, right: AvatarColors) =>
  GROUPS.every(
    (group) => left.dark[group] === right.dark[group] && left.light[group] === right.light[group],
  );

const AvatarColorEditor = ({
  name,
  avatar,
  frame,
  customization,
  saved,
  isOnline,
  onClose,
  onToast,
}: IAvatarColorEditor) => {
  const { t } = useTranslation();
  const { theme, rt } = useUnistyles();
  const client = useQueryClient();
  const initial = saved ?? customization.defaults;
  const [activeTheme, setTheme] = useState<ThemeMode>(rt.themeName === "light" ? "light" : "dark");
  const [draft, setDraft] = useState(initial);
  const { mutate, isPending } = useMutation({
    ...updateAvatarColorsMutationOptions(),
    onSuccess: async (me) => {
      if (me.avatarColors === undefined) {
        onToast(t("errors.generic"));
        return;
      }
      await client.cancelQueries({ queryKey: walletKeys.all, exact: true });
      client.setQueryData<Me>(walletKeys.all, (previous) =>
        previous?.id !== me.id ? previous : { ...previous, avatarColors: me.avatarColors },
      );
      void client.invalidateQueries({ queryKey: playerKeys.profile(me.id) });
      onToast(t("profile.avatarColors.saved"));
      onClose();
    },
    onError: (error) => onToast(t(errorMessageKey(error))),
  });

  const palette = draft[activeTheme];
  return (
    <View style={styles.content}>
      <Text variant="title.l" accessibilityRole="header">
        {t("profile.avatarColors.title")}
      </Text>
      <Segmented
        options={[
          { value: "dark", label: t("profile.avatarColors.dark") },
          { value: "light", label: t("profile.avatarColors.light") },
        ]}
        value={activeTheme}
        onChange={setTheme}
        testID="avatar-color-theme"
      />
      <View style={styles.visual}>
        <ProfilePortrait
          name={name}
          avatar={avatar}
          avatarColors={draft}
          frame={frame}
          size={theme.sizes.shop.previewVisual}
          radius={theme.radius.xl}
          themeMode={activeTheme}
          animate
        />
        {isDefaultAvatarPalette(activeTheme, palette) ? null : (
          <Text variant="caption" style={styles.hint}>
            {t("profile.avatarColors.still")}
          </Text>
        )}
      </View>
      {GROUPS.map((group) => (
        <View key={group} style={styles.group}>
          <Text variant="title.s" accessibilityRole="header">
            {t(`profile.avatarColors.${group}`)}
          </Text>
          <View style={styles.options} accessibilityRole="radiogroup">
            {customization[group].map((id) => {
              const selected = palette[group] === id;
              const color = SWATCHES[group][id];
              const label = t("profile.avatarColors.option", { context: id, defaultValue: id });
              return (
                <Pressable
                  key={id}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ selected, disabled: isPending }}
                  disabled={isPending}
                  testID={`avatar-color-${group}-${id}`}
                  onPress={() =>
                    setDraft((current) => ({
                      ...current,
                      [activeTheme]: { ...current[activeTheme], [group]: id },
                    }))
                  }
                  style={[styles.option, selected && styles.selected]}
                >
                  {color === undefined ? null : (
                    <View style={[styles.swatch, { backgroundColor: color }]} />
                  )}
                  <Text variant="body.s">{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      {!isOnline ? (
        <Text variant="caption" style={styles.hint}>
          {t("shop.needInternet")}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label={t("common.cancel")}
            variant="ghost"
            onPress={onClose}
            isDisabled={isPending}
          />
        </View>
        <View style={styles.action}>
          <Button
            label={t("profile.avatarColors.reset")}
            variant="secondary"
            onPress={() => setDraft(customization.defaults)}
            isDisabled={isPending || sameColors(draft, customization.defaults)}
          />
        </View>
      </View>
      <Button
        label={t("common.save")}
        variant="primary"
        size="l"
        isDisabled={!isOnline || isPending || sameColors(draft, initial)}
        isLoading={isPending}
        onPress={() => mutate(draft)}
      />
    </View>
  );
};

export default AvatarColorEditor;
