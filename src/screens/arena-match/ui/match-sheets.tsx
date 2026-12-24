import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@shared/ui/button";
import { Dialog } from "@shared/ui/dialog";
import { Sheet } from "@shared/ui/sheet";
import { Text } from "@shared/ui/text";

import { styles } from "./arena-match-styles";
import MatchMuteRow from "./match-mute-row";

interface IMatchSheets {
  isMenuOpen: boolean;
  isSurrenderOpen: boolean;
  surrenderLoss: number;
  isFriendly: boolean;
  isTraining: boolean;
  onSurrenderOpen: () => void;
  onSurrender: () => void;
  onClose: () => void;
  isMuted: boolean;
  onMute?: () => void;
}

const MatchSheets = ({
  isMenuOpen,
  isSurrenderOpen,
  surrenderLoss,
  isFriendly,
  isTraining,
  onSurrenderOpen,
  onSurrender,
  onClose,
  isMuted,
  onMute,
}: IMatchSheets) => {
  const { t } = useTranslation();

  return (
    <>
      <Sheet isOpen={isMenuOpen} onDismiss={onClose} isFullWindow>
        <View style={styles.menu}>
          {onMute !== undefined && <MatchMuteRow isMuted={isMuted} onToggle={onMute} />}
          {isTraining ? (
            <Text variant="body.m">{t("arenaTraining.noSurrender")}</Text>
          ) : (
            <Button
              testID="match-surrender"
              label={t("match.surrender.action")}
              variant="danger"
              onPress={onSurrenderOpen}
            />
          )}
        </View>
      </Sheet>
      <Dialog
        isOpen={isSurrenderOpen}
        title={
          isFriendly
            ? t("match.surrender.confirmFriendly")
            : t("match.surrender.confirm", { count: surrenderLoss })
        }
        onCancel={onClose}
        actions={[
          { label: t("match.surrender.cancel"), variant: "secondary", onPress: onClose },
          { label: t("match.surrender.action"), variant: "danger", onPress: onSurrender },
        ]}
      />
    </>
  );
};

export default MatchSheets;
