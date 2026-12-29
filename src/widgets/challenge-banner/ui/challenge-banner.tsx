import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { FriendAvatar } from "@entities/friend";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { useChallengeBanner } from "../model/use-challenge-banner";

import { styles } from "./challenge-banner-styles";

const PERCENT = 100;

interface IChallengeBanner {
  isHidden: boolean;
  onToast: (text: string) => void;
}

const ChallengeBanner = ({ isHidden, onToast }: IChallengeBanner) => {
  const { t } = useTranslation();
  const banner = useChallengeBanner(isHidden, onToast);
  const { challenge } = banner;

  if (challenge === null) return null;

  const { name } = challenge.from;

  return (
    <View style={styles.banner} testID="challenge-banner" accessibilityLiveRegion="polite">
      <View style={styles.content}>
        <View style={styles.person}>
          <FriendAvatar name={name} size="match" />
          <View style={styles.texts}>
            <Text variant="title.s" numberOfLines={2}>
              {t("friends.challenge.incoming", { name })}
            </Text>
            <Text variant="body.s" style={styles.secondary}>
              {t("friends.challenge.incomingSub", {
                size: `${challenge.format.rows}×${challenge.format.cols}`,
              })}
            </Text>
          </View>
        </View>
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              testID="challenge-decline"
              label={t("friends.challenge.decline")}
              size="s"
              isDisabled={banner.isPending}
              isLoading={banner.isDeclining}
              onPress={banner.handleDecline}
            />
          </View>
          <View style={styles.action}>
            <Button
              testID="challenge-accept"
              label={t("friends.challenge.accept")}
              variant="primary"
              size="s"
              isDisabled={banner.isPending}
              isLoading={banner.isAccepting}
              onPress={banner.handleAccept}
            />
          </View>
        </View>
      </View>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${banner.share * PERCENT}%` }]} />
      </View>
    </View>
  );
};

export default ChallengeBanner;
