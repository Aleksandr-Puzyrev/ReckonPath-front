import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { FriendAvatar } from "@entities/friend";
import { formatDuration } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { IconButton } from "@shared/ui/icon-button";
import { Text } from "@shared/ui/text";

import CloseIcon from "@assets/icons/friends/close.svg";

import { useChallengeBanner } from "../model/use-challenge-banner";

import { styles } from "./challenge-card-styles";

interface IChallengeCard {
  isHidden: boolean;
  onToast: (text: string) => void;
}

const ChallengeCard = ({ isHidden, onToast }: IChallengeCard) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const card = useChallengeBanner(isHidden, onToast);
  const { challenge } = card;

  if (challenge === null) return null;

  const { name } = challenge.from;

  return (
    <View style={styles.card} testID="challenge-card" accessibilityLiveRegion="polite">
      <View style={styles.avatar}>
        <FriendAvatar name={name} size="match" />
      </View>
      <View style={styles.texts}>
        <Text variant="title.s" numberOfLines={2}>
          {t("friends.challenge.incoming", { name })}
        </Text>
        <Text variant="caption" style={styles.secondary} numberOfLines={1}>
          {t("home.challengeSub", {
            size: `${challenge.format.rows}×${challenge.format.cols}`,
            time: formatDuration(card.leftMs),
          })}
        </Text>
      </View>
      <IconButton
        testID="challenge-decline"
        accessibilityLabel={t("friends.challenge.decline")}
        icon={
          <CloseIcon
            width={theme.sizes.icon.m}
            height={theme.sizes.icon.m}
            color={theme.colors.text.secondary}
          />
        }
        isDisabled={card.isPending}
        onPress={card.handleDecline}
      />
      <Button
        testID="challenge-accept"
        label={t("friends.challenge.accept")}
        variant="primary"
        size="s"
        isDisabled={card.isPending}
        isLoading={card.isAccepting}
        onPress={card.handleAccept}
      />
    </View>
  );
};

export default ChallengeCard;
