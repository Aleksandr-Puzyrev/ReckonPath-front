import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { formatNumber } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { Dialog } from "@shared/ui/dialog";
import { Text } from "@shared/ui/text";

import StarIcon from "@assets/icons/play/star.svg";

import type { SignInConflict } from "../model/use-sign-in";

interface IAccountConflict {
  conflict: SignInConflict;
  pending: boolean;
  onLoad: () => void;
  onCancel: () => void;
}

const AccountConflict = ({ conflict, pending, onLoad, onCancel }: IAccountConflict) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const [confirming, setConfirming] = useState(false);
  const { saved, legacyStars } = conflict;
  const format = (number: number) => formatNumber(number, i18n.language);
  const empty = t("profile.stats.none");
  const cards = [
    {
      label: t("account.conflict.thisDevice"),
      level: empty,
      stars: format(legacyStars),
      league: empty,
    },
    {
      label: t("account.conflict.saved"),
      level: format(saved.level),
      stars: format(saved.stars),
      league:
        saved.arena === undefined
          ? empty
          : `${saved.arena.leagueTitle} ${saved.arena.division}`.trim(),
    },
  ];
  return (
    <View style={styles.container}>
      <Text variant="eyebrow" style={styles.center}>
        {t("account.conflict.header")}
      </Text>
      <Text variant="display.m" accessibilityRole="header" style={styles.center}>
        {t("account.conflict.title")}
      </Text>
      <Text variant="body.m" style={styles.center}>
        {t("account.conflict.description")}
      </Text>
      {cards.map(({ label, level, stars, league }) => (
        <View key={label} style={styles.card}>
          <Text variant="eyebrow">{label}</Text>
          <View style={styles.row}>
            <Text variant="body.s">
              {t("account.conflict.level")} · {level}
            </Text>
            <View
              style={styles.stars}
              accessible
              accessibilityLabel={`${t("profile.stats.stars")} · ${stars}`}
            >
              <StarIcon
                width={theme.sizes.icon.s}
                height={theme.sizes.icon.s}
                color={theme.colors.currency.coin}
              />
              <Text variant="body.s">{stars}</Text>
            </View>
            <Text variant="body.s">
              {t("account.conflict.arena")} · {league}
            </Text>
          </View>
        </View>
      ))}
      <View style={styles.actions}>
        <Button
          label={t("account.conflict.load")}
          variant="primary"
          size="l"
          isDisabled={pending}
          onPress={() => setConfirming(true)}
        />
        <Button
          label={t("common.cancel")}
          variant="ghost"
          isDisabled={pending}
          onPress={onCancel}
        />
      </View>
      <Dialog
        isOpen={confirming}
        title={t("account.conflict.load")}
        message={t("account.conflict.description")}
        onCancel={() => setConfirming(false)}
        actions={[
          { label: t("common.back"), variant: "secondary", onPress: () => setConfirming(false) },
          {
            label: t("account.conflict.keep"),
            variant: "primary",
            onPress: () => {
              setConfirming(false);
              onLoad();
            },
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: { flexGrow: 1, gap: theme.space[4] },
  center: { textAlign: "center" },
  card: {
    gap: theme.space[3],
    padding: theme.space[4],
    backgroundColor: theme.colors.bg.surface,
    borderColor: theme.colors.border.default,
    borderWidth: 1,
    borderRadius: theme.radius.l,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: theme.space[2],
  },
  actions: { gap: theme.space[2], marginTop: "auto" },
  stars: { flexDirection: "row", alignItems: "center", gap: theme.space[1] },
}));

export default AccountConflict;
