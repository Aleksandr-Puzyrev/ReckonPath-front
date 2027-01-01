import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { AdEarnRow } from "@features/earn-for-ad";
import type { AdMessageKey } from "@entities/ad";
import { useWalletQuery } from "@entities/wallet";
import { IS_LEGACY_ADVERTISING_ENABLED } from "@shared/config";
import { formatNumber } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { Sheet } from "@shared/ui/sheet";
import { Text } from "@shared/ui/text";

import CoinIcon from "@assets/icons/play/coin.svg";
import EmeraldIcon from "@assets/icons/play/emerald.svg";
import SunIcon from "@assets/icons/system/sun.svg";

import EarnRow from "./earn-row";
import { styles } from "./earn-sheet-styles";

export type EarnCurrency = "emeralds" | "coins";

interface IEarnSheet {
  isOpen: boolean;
  shortBy: number | null;
  currency?: EarnCurrency;
  onDaily: () => void;
  onMessage: (messageKey: AdMessageKey) => void;
  onClose: () => void;
}

const EarnSheet = ({
  isOpen,
  shortBy,
  currency = "emeralds",
  onDaily,
  onMessage,
  onClose,
}: IEarnSheet) => {
  // Measured case: after a live theme switch the compiler kept the balance chips in the old theme (замеренный случай: после смены темы на лету компилятор оставлял плашки баланса в старой теме).
  "use no memo";
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const { data: wallet } = useWalletQuery();
  const iconSize = theme.sizes.icon.l;
  const balanceSize = theme.sizes.icon.m;

  return (
    <Sheet isOpen={isOpen} onDismiss={onClose} isFullWindow>
      <View style={styles.header}>
        {shortBy === null ? (
          <Text variant="display.m" style={styles.heading}>
            {t("earn.title")}
          </Text>
        ) : (
          <View style={[styles.title, styles.heading]}>
            <Text variant="display.m">{t("earn.short")}</Text>
            <View style={styles.amount}>
              {currency === "emeralds" ? (
                <EmeraldIcon width={iconSize} height={iconSize} />
              ) : (
                <CoinIcon width={iconSize} height={iconSize} />
              )}
              <Text variant="display.m">{shortBy}</Text>
            </View>
          </View>
        )}
        {wallet === undefined ? null : (
          <View style={styles.balances}>
            <View
              style={styles.balance}
              accessible
              accessibilityLabel={t("wallet.emeralds", { count: wallet.emeralds })}
            >
              <EmeraldIcon width={balanceSize} height={balanceSize} />
              <Text variant="title.s">{formatNumber(wallet.emeralds, i18n.language)}</Text>
            </View>
            <View
              style={styles.balance}
              accessible
              accessibilityLabel={t("wallet.coins", { count: wallet.coins })}
            >
              <CoinIcon width={balanceSize} height={balanceSize} />
              <Text variant="title.s">{formatNumber(wallet.coins, i18n.language)}</Text>
            </View>
          </View>
        )}
      </View>
      <Text variant="body.s" style={styles.secondary}>
        {t("earn.where")}
      </Text>
      {IS_LEGACY_ADVERTISING_ENABLED ? <AdEarnRow onMessage={onMessage} /> : null}
      <EarnRow
        testID="earn-daily"
        title={t("earn.daily")}
        icon={<SunIcon width={balanceSize} height={balanceSize} color={theme.colors.accent.cyan} />}
        onPress={onDaily}
      />
      {shortBy !== null && wallet !== undefined ? (
        <Button
          variant="primary"
          label={t("economy.open")}
          onPress={() => {
            onClose();
            router.push("/wallet");
          }}
        />
      ) : null}
      <Button label={t("common.close")} onPress={onClose} />
    </Sheet>
  );
};

export default EarnSheet;
