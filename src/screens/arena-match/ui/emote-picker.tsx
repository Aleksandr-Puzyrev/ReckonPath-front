import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@shared/ui/button";
import { ARENA_EMOTES } from "@shared/ws";
import type { ArenaEmote } from "@shared/ws";

import { styles } from "./arena-match-styles";
import MatchMuteRow from "./match-mute-row";

interface IEmotePicker {
  isCoolingDown: boolean;
  isMuted: boolean;
  onSelect: (emote: ArenaEmote) => void;
  onMute: () => void;
}

const EMOTES_PER_ROW = 3;
const ROWS = [ARENA_EMOTES.slice(0, EMOTES_PER_ROW), ARENA_EMOTES.slice(EMOTES_PER_ROW)];

const EmotePicker = ({ isCoolingDown, isMuted, onSelect, onMute }: IEmotePicker) => {
  const { t } = useTranslation();

  return (
    <View testID="match-emote-picker" style={styles.emotePicker}>
      {ROWS.map((row) => (
        <View key={row[0]} style={styles.controls}>
          {row.map((emote) => (
            <View key={emote} style={styles.control}>
              <Button
                label={t(`match.emotes.phrases.${emote}`)}
                isDisabled={isCoolingDown}
                onPress={() => onSelect(emote)}
              />
            </View>
          ))}
        </View>
      ))}
      <MatchMuteRow isMuted={isMuted} onToggle={onMute} />
    </View>
  );
};

export default EmotePicker;
