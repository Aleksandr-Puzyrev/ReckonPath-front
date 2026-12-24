import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useMeQuery, useWalletQuery } from "@entities/wallet";
import { formatNumber } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { Dialog } from "@shared/ui/dialog";
import { IconButton } from "@shared/ui/icon-button";
import { Screen } from "@shared/ui/screen";
import { Text } from "@shared/ui/text";

import ChevronLeftIcon from "@assets/icons/levels/chevron-left.svg";
import CoinIcon from "@assets/icons/play/coin.svg";
import EmeraldIcon from "@assets/icons/play/emerald.svg";

import { useCommerce } from "../model/use-commerce";

import { styles } from "./wallet-styles";

const Offers = ({
  user,
  country,
  gems,
}: {
  user: string;
  country: string | undefined;
  gems: number;
}) => {
  const { t, i18n } = useTranslation();
  const vm = useCommerce(user, country);
  const { selection, pending, catalog, exchanges } = vm;
  const rub = (amount: number) =>
    new Intl.NumberFormat(i18n.language, {
      style: "currency",
      currency: "RUB",
      minimumFractionDigits: 0,
    }).format(amount / 100);
  const number = (value: number) => formatNumber(value, i18n.language);
  const disabled = vm.disabled || !!pending;
  return (
    <>
      {!vm.online ? <Text variant="body.s">{t("economy.offline")}</Text> : null}
      {vm.loading ? <Text variant="body.s">{t("economy.loading")}</Text> : null}
      {vm.failed ? (
        <Button
          label={t("common.retry")}
          caption={t("economy.unavailable")}
          onPress={() => void vm.refresh()}
        />
      ) : null}
      {vm.message ? (
        <Text accessibilityLiveRegion="polite" variant="body.m">
          {t(`economy.${vm.message}`)}
        </Text>
      ) : null}
      {pending ? (
        <View style={styles.section}>
          <Text variant="title.s">
            {pending.coins === undefined ? t("economy.pending") : t("economy.exchange")}
          </Text>
          <Button
            isDisabled={vm.disabled}
            label={pending.coins === undefined ? t("economy.verify") : t("common.retry")}
            onPress={() => vm.submit(pending, false)}
          />
          {pending.orderId && vm.channel ? (
            <Button
              label={t("economy.resume")}
              onPress={() => vm.submit(pending, true)}
              isDisabled={vm.disabled}
            />
          ) : null}
        </View>
      ) : null}
      {vm.channel && catalog?.priceVersion && catalog.offers?.length ? (
        <View style={styles.section}>
          <Text variant="title.m">{t("economy.buy")}</Text>
          {vm.channel.test ? <Text variant="body.s">{t("economy.test")}</Text> : null}
          {catalog.offers.map((pack) => (
            <Button
              key={pack.id}
              testID={pack.id}
              isDisabled={disabled}
              onPress={() => vm.choose(pack, catalog.priceVersion)}
              label={
                t("competition.gems", { value: number(pack.gems) }) + " · " + rub(pack.kopecks)
              }
            />
          ))}
        </View>
      ) : null}
      {exchanges?.priceVersion && exchanges.exchanges?.length ? (
        <View style={styles.section}>
          <Text variant="title.m">{t("economy.exchange")}</Text>
          {exchanges.exchanges.map((offer) => (
            <Button
              key={offer.id}
              testID={offer.id}
              isDisabled={disabled || offer.gems > gems}
              onPress={() => vm.choose(offer, exchanges.priceVersion)}
              label={
                t("competition.gems", { value: number(offer.gems) }) +
                " → " +
                t("competition.coins", { value: number(offer.coins) })
              }
            />
          ))}
        </View>
      ) : null}
      {selection ? (
        <Dialog
          isOpen
          title={t(selection.coins === undefined ? "economy.buy" : "economy.exchange")}
          message={
            selection.coins === undefined
              ? t("economy.confirmPay", {
                  price: rub(selection.kopecks ?? 0),
                  gems: number(selection.gems),
                })
              : t("economy.confirmSwap", {
                  gems: number(selection.gems),
                  coins: number(selection.coins),
                })
          }
          onCancel={vm.cancel}
          actions={[
            { label: t("common.cancel"), variant: "secondary", onPress: vm.cancel },
            {
              testID: "confirm-operation",
              label: t("economy.confirm"),
              variant: "primary",
              onPress: () => vm.submit(selection, true),
            },
          ]}
        />
      ) : null}
    </>
  );
};

const WalletScreen = () => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const { data: wallet, refetch } = useWalletQuery();
  const me = useMeQuery();
  const size = theme.sizes.icon.l;
  return (
    <Screen style={styles.screen}>
      <View style={styles.header}>
        <IconButton
          accessibilityLabel={t("common.back")}
          icon={<ChevronLeftIcon width={size} height={size} color={theme.colors.text.primary} />}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />
        <Text accessibilityRole="header" variant="title.m" style={styles.title}>
          {t("economy.title")}
        </Text>
        <View style={styles.side} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {wallet && me.data ? (
          <>
            <View style={styles.balance}>
              <View style={styles.amount}>
                <EmeraldIcon width={size} height={size} />
                <Text
                  variant="title.m"
                  accessibilityLabel={t("wallet.emeralds", { count: wallet.emeralds })}
                >
                  {formatNumber(wallet.emeralds, i18n.language)}
                </Text>
              </View>
              <View style={styles.amount}>
                <CoinIcon width={size} height={size} />
                <Text
                  variant="title.m"
                  accessibilityLabel={t("wallet.coins", { count: wallet.coins })}
                >
                  {formatNumber(wallet.coins, i18n.language)}
                </Text>
              </View>
            </View>
            <Offers
              key={me.data.id}
              user={me.data.id}
              country={me.data.country}
              gems={wallet.emeralds}
            />
          </>
        ) : me.isLoading ? (
          <Text variant="body.m">{t("economy.loading")}</Text>
        ) : (
          <Button
            label={t("common.retry")}
            onPress={() => {
              void refetch();
              void me.refetch();
            }}
          />
        )}
        <View style={styles.section}>
          <Text variant="title.m">{t("earn.title")}</Text>
          <Text variant="body.s" style={styles.caption}>
            {t("economy.earnNote")}
          </Text>
          <Button label={t("economy.earnDaily")} onPress={() => router.push("/daily")} />
          <Button label={t("economy.earnCampaign")} onPress={() => router.push("/levels")} />
          <Button label={t("economy.earnArena")} onPress={() => router.push("/arena")} />
          <Button label={t("economy.earnEvents")} onPress={() => router.push("/events")} />
        </View>
      </ScrollView>
    </Screen>
  );
};
export default WalletScreen;
