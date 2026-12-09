import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";
import { PlayerTile } from "@widgets/player-tile";

import { styles } from "./leaderboards-styles";

interface ILeaderboardsNoFriends {
  nickname: string;
  isDisabled: boolean;
  onInvite: () => void;
}

const LeaderboardsNoFriends = ({ nickname, isDisabled, onInvite }: ILeaderboardsNoFriends) => {
  const { t } = useTranslation();

  return (
    <View style={styles.empty}>
      <View style={styles.rings} importantForAccessibility="no-hide-descendants">
        <View style={styles.ringInner}>
          <PlayerTile name={nickname} side="me" size="match" />
        </View>
      </View>
      <Text variant="display.m" style={styles.emptyTitle}>
        {t("daily.addFriends")}
      </Text>
      <Text variant="body.m" style={styles.message}>
        {t("leaderboard.noFriends")}
      </Text>
      <Button
        testID="leaderboards-invite"
        label={t("friends.inviteAction").toLocaleUpperCase()}
        variant="primary"
        size="l"
        isDisabled={isDisabled}
        onPress={onInvite}
      />
    </View>
  );
};

export default LeaderboardsNoFriends;
