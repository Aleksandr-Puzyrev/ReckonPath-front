import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { PlayerView } from "@entities/match";
import { LeagueEmblem } from "@shared/ui/league-emblem";
import { Text } from "@shared/ui/text";
import { leagueToneOf } from "@widgets/arena-hero";
import { PlayerTile } from "@widgets/player-tile";

import { playerLineOf } from "../model/player-line";

import { styles } from "./versus-styles";

interface IVersusHalf {
  side: "me" | "opponent";
  player: PlayerView;
}

const VersusHalf = ({ side, player }: IVersusHalf) => {
  const { t, i18n } = useTranslation();
  styles.useVariants({ side });

  return (
    <View style={styles.half} testID={`versus-${side}`}>
      <PlayerTile name={player.name} look={player.look} side={side} size="versus" />
      <Text variant="display.m" numberOfLines={1} adjustsFontSizeToFit style={styles.name}>
        {player.name}
      </Text>
      {player.bot === true ? (
        <View style={styles.botBlock}>
          <View style={styles.botChip}>
            <Text variant="caption" style={styles.botLabel}>
              {t("vs.bot")}
            </Text>
          </View>
          <Text variant="caption" style={[styles.secondary, styles.name]}>
            {t("match.botTrophies")}
          </Text>
        </View>
      ) : (
        <View style={styles.line}>
          <LeagueEmblem
            league={leagueToneOf(player.league.league)}
            numeral={player.league.division}
            size="s"
          />
          <Text variant="body.s" numberOfLines={1} style={styles.lineText}>
            {playerLineOf(player, player.look.title?.title, i18n.language)}
          </Text>
        </View>
      )}
    </View>
  );
};

export default VersusHalf;
