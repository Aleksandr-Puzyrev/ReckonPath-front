import { useTranslation } from "react-i18next";
import { Pressable, useWindowDimensions, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { LevelInput, Idx } from "@reckon-path/engine";

import { Sheet } from "@shared/ui/sheet";
import { Text } from "@shared/ui/text";
import { BoardMapPreview } from "@widgets/board";

import type { ZoomedMap } from "../model/use-arena-result";

import { styles } from "./arena-result-styles";

interface IResultMaps {
  myLevel: LevelInput | null;
  theirLevel: LevelInput;
  myTaps: readonly Idx[];
  theirTaps: readonly Idx[];
  theirLabel: string;
  zoomed: ZoomedMap;
  onZoom: (map: ZoomedMap) => void;
}

const CARD_BORDER = 1;

const ResultMaps = ({
  myLevel,
  theirLevel,
  myTaps,
  theirTaps,
  theirLabel,
  zoomed,
  onZoom,
}: IResultMaps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { width } = useWindowDimensions();
  const zoomSize = width - theme.space[5] * 2;
  // Two cards share the row; the map match shows one larger card (две карточки делят строку; матч против карты показывает одну, крупнее).
  const cardInset = (theme.space[3] + CARD_BORDER) * 2;
  const previewSize =
    myLevel === null ? theme.sizes.arena.resultMap : (zoomSize - theme.space[3]) / 2 - cardInset;

  return (
    <>
      <View style={styles.maps}>
        {myLevel === null ? null : (
          <Pressable
            testID="result-my-map"
            accessibilityRole="button"
            accessibilityLabel={t("result.pvp.myMap")}
            onPress={() => onZoom("mine")}
            style={styles.map}
          >
            <BoardMapPreview level={myLevel} taps={myTaps} size={previewSize} />
            <Text variant="caption" style={styles.secondary}>
              {t("result.pvp.myMap")}
            </Text>
          </Pressable>
        )}
        <Pressable
          testID="result-their-map"
          accessibilityRole="button"
          accessibilityLabel={theirLabel}
          onPress={() => onZoom("theirs")}
          style={styles.map}
        >
          <BoardMapPreview level={theirLevel} taps={theirTaps} size={previewSize} />
          <Text variant="caption" style={styles.secondary}>
            {theirLabel}
          </Text>
        </Pressable>
      </View>
      <Sheet isOpen={zoomed !== null} onDismiss={() => onZoom(null)} isFullWindow>
        <View style={styles.zoom}>
          {zoomed === "mine" && myLevel !== null ? (
            <BoardMapPreview level={myLevel} taps={myTaps} size={zoomSize} />
          ) : (
            <BoardMapPreview level={theirLevel} taps={theirTaps} size={zoomSize} />
          )}
        </View>
      </Sheet>
    </>
  );
};

export default ResultMaps;
