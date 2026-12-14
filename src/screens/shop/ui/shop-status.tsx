import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { isApiError } from "@shared/api";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";
import { ShopGridSkeleton } from "@widgets/shop-grid";

import WarningIcon from "@assets/icons/system/warning.svg";

import { styles } from "./shop-status-styles";

interface IShopStatus {
  error: Error | null;
  isPending: boolean;
  isOnline: boolean;
  onRetry: () => void;
}

const ShopStatus = ({ error, isPending, isOnline, onRetry }: IShopStatus) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  // Offline a query pauses instead of failing, so the network is checked before loading (без сети запрос ставится на паузу, а не падает, поэтому сеть проверяется раньше загрузки).
  if (!isOnline) {
    return (
      <Text variant="body.m" style={styles.message}>
        {t("common.offline")}
      </Text>
    );
  }
  if (isPending) return <ShopGridSkeleton />;
  const diagnostic = isApiError(error) ? error : null;
  return (
    <View style={styles.error}>
      <View style={styles.icon} aria-hidden>
        <WarningIcon
          width={theme.sizes.icon.l}
          height={theme.sizes.icon.l}
          color={theme.colors.status.danger}
        />
      </View>
      <Text variant="title.m" style={styles.title} accessibilityRole="header">
        {t("shop.catalogError.title")}
      </Text>
      <Text variant="body.s" style={styles.message}>
        {t("shop.catalogError.hint")}
      </Text>
      <Button testID="shop-retry" label={t("common.retry")} onPress={onRetry} />
      {diagnostic === null ? null : (
        <Text variant="caption" style={styles.message} selectable>
          {[diagnostic.code?.toUpperCase(), diagnostic.status].filter(Boolean).join(" · ")}
          {diagnostic.requestId ? `\n${diagnostic.requestId}` : null}
        </Text>
      )}
    </View>
  );
};

export default ShopStatus;
