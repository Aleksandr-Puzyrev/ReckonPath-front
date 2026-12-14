import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@shared/ui/button";
import { SystemIllustration } from "@shared/ui/system-illustration";
import { Text } from "@shared/ui/text";

import ProfileIcon from "@assets/icons/tabs/profile.svg";

import { styles } from "./friends-screen-styles";

interface IFriendsEmpty {
  isDisabled: boolean;
  onInvite: () => void;
}

const FriendsEmpty = ({ isDisabled, onInvite }: IFriendsEmpty) => {
  const { t } = useTranslation();

  return (
    <View style={styles.empty}>
      <View aria-hidden pointerEvents="none">
        <SystemIllustration tone="accent" Icon={ProfileIcon} />
        <View style={[styles.emptySlot, styles.emptySlotStart]} />
        <View style={[styles.emptySlot, styles.emptySlotEnd]} />
      </View>
      <Text variant="title.l" accessibilityRole="header" style={styles.emptyTitle}>
        {t("friends.empty")}
      </Text>
      <Text variant="body.m" style={styles.message}>
        {t("friends.emptyBody")}
      </Text>
      <Button
        testID="friends-invite"
        label={t("friends.inviteAction").toLocaleUpperCase()}
        variant="primary"
        size="l"
        isDisabled={isDisabled}
        onPress={onInvite}
      />
    </View>
  );
};

export default FriendsEmpty;
