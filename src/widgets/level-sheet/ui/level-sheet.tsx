import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ElementChip, publicBoardElements } from "@entities/level";
import type { CampaignLevel, CampaignWorld, PublicBoard } from "@entities/level";
import { Button } from "@shared/ui/button";
import { Sheet } from "@shared/ui/sheet";
import { StarRating } from "@shared/ui/star-rating";
import { Text } from "@shared/ui/text";

import { styles } from "./level-sheet-styles";

interface ISheetLevel {
  level: CampaignLevel;
  world: CampaignWorld;
}

interface ILevelSheet {
  sheet: ISheetLevel | null;
  board: PublicBoard | null;
  preview: ReactNode;
  onPlay: (level: CampaignLevel) => void;
  onDismiss: () => void;
}

const NO_LIMIT = 0;
const SINGLE = 1;

const LevelSheet = ({ sheet, board, preview, onPlay, onDismiss }: ILevelSheet) => {
  // Measured case: the compiler reused the rows of a sheet built in the old theme, and Unistyles 3.3 does not restyle views re-mounted with cached props, so a theme switch left them stale (замеренный случай: компилятор переиспользовал строки листа, собранного в старой теме, а Unistyles 3.3 не перекрашивает заново смонтированные вью с закэшированными пропсами, и после смены темы они оставались старыми).
  "use no memo";
  const { t, i18n } = useTranslation();

  if (sheet === null)
    return (
      <Sheet isOpen={false} onDismiss={onDismiss}>
        {null}
      </Sheet>
    );
  const { level, world } = sheet;
  const hasLimit = board !== null && board.limit !== NO_LIMIT;
  const [three, two] = board?.stars ?? [];
  const facts = [
    hasLimit
      ? {
          key: "limit",
          label: t("levels.sheet.limit"),
          value: t("levels.sheet.moves", { count: board.limit }),
        }
      : null,
    hasLimit && three !== undefined
      ? {
          key: "three",
          label: t("levels.sheet.three"),
          value: t("levels.sheet.upTo", { count: three }),
        }
      : null,
    hasLimit && two !== undefined
      ? { key: "two", label: t("levels.sheet.two"), value: t("levels.sheet.upTo", { count: two }) }
      : null,
    level.bestMoves === undefined
      ? null
      : {
          key: "best",
          label: t("levels.sheet.best"),
          value: t("levels.sheet.moves", { count: level.bestMoves }),
        },
  ].filter((fact) => fact !== null);

  return (
    <Sheet isOpen onDismiss={onDismiss}>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text variant="eyebrow" style={styles.eyebrow}>
            {t("levels.world.sheetEyebrow", { n: world.number, name: world.title })}
          </Text>
          <Text variant="display.m">{t("levels.sheet.title", { n: level.number })}</Text>
          {level.title === "" ? null : (
            <Text variant="body.s" style={styles.secondary}>
              {level.title}
            </Text>
          )}
        </View>
        <StarRating
          stars={level.stars}
          size="l"
          accessibilityLabel={t("result.stars", { count: level.stars })}
        />
      </View>
      <View style={styles.body}>
        {preview}
        <View style={styles.facts}>
          {facts.map(({ key, label, value }) => (
            <View key={key} style={styles.fact}>
              <Text variant="caption" style={styles.secondary}>
                {label}
              </Text>
              <Text variant="caption" style={styles.value}>
                {value}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.chips}>
        {(board === null ? [] : publicBoardElements(board)).map(({ element, count }) => (
          <ElementChip
            key={element}
            element={element}
            label={
              count > SINGLE
                ? t(`levels.element.${element}`, { count })
                : t(`home.element.${element}`)
            }
          />
        ))}
      </View>
      <Button
        testID="sheet-play"
        label={t("home.play").toLocaleUpperCase(i18n.language)}
        variant="primary"
        size="l"
        onPress={() => onPlay(level)}
      />
    </Sheet>
  );
};

export default LevelSheet;
