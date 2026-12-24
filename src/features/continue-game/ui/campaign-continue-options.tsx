import type { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { CampaignGame } from "@entities/level";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import EmeraldIcon from "@assets/icons/play/emerald.svg";

import { useContinueCampaignGame } from "../model/use-continue-campaign-game";
import type { ContinueCallbacks } from "../model/use-continue-campaign-game";

import { styles } from "./continue-options-styles";

interface ICampaignContinueOptions extends ContinueCallbacks {
  game: CampaignGame;
  adBusy?: boolean;
  renderAd?: (disabled: boolean) => ReactNode;
}

const CampaignContinueOptions = ({
  game,
  adBusy,
  renderAd,
  ...callbacks
}: ICampaignContinueOptions) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const gems = useContinueCampaignGame(game, callbacks);
  const isShort = gems.balance !== undefined && gems.shortBy > 0;

  return (
    <View style={styles.container}>
      <Text variant="eyebrow" style={styles.title}>
        {t("result.continue.title").toLocaleUpperCase(i18n.language)}
      </Text>
      <Button
        testID="continue-emeralds"
        label={String(gems.price)}
        accessibilityLabel={t("result.continue.gems")}
        icon={<EmeraldIcon width={theme.sizes.icon.l} height={theme.sizes.icon.l} />}
        size="l"
        isLabelDanger={!gems.canAfford}
        isDisabled={gems.isPending || !!adBusy}
        isLoading={gems.isPending}
        onPress={gems.handlePress}
      />
      {renderAd?.(gems.isPending)}
      {isShort ? (
        <Text variant="body.s" style={styles.short}>
          <Trans
            i18nKey="result.continue.short"
            values={{ have: gems.balance, need: gems.shortBy }}
            components={{
              icon: <EmeraldIcon width={theme.sizes.icon.s} height={theme.sizes.icon.s} />,
            }}
          />
        </Text>
      ) : null}
      <Text variant="caption" style={styles.note}>
        {t("result.continue.note")}
      </Text>
    </View>
  );
};

export default CampaignContinueOptions;
