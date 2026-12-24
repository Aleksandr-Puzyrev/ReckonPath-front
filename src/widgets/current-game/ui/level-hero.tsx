import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { ElementChip, publicBoardElements } from "@entities/level";
import type { CampaignLevel, CampaignWorld, PublicBoard } from "@entities/level";
import { Button } from "@shared/ui/button";
import { Gradient } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";

import { styles } from "./current-game-styles";

interface ActiveGame {
  found: number;
  total: number;
}

interface ILevelHero {
  level: CampaignLevel;
  world: CampaignWorld;
  board: PublicBoard | null;
  active: ActiveGame | null;
  renderPreview: (board: PublicBoard, levelNumber: number) => ReactNode;
  onPlay: () => void;
}

const NO_LIMIT = 0;
const SINGLE_TARGET = 1;

const LevelHero = ({ level, world, board, active, renderPreview, onPlay }: ILevelHero) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { number, title } = level;
  const worldLine = t("levels.world.sheetEyebrow", { n: world.number, name: world.title });

  return (
    <View style={styles.hero} testID="current-game">
      <Gradient name="heroHome" radius={theme.radius.xxl} />
      <View style={styles.head}>
        <Text variant="eyebrow" style={styles.eyebrow}>
          {t("home.eyebrow")}
        </Text>
        {board === null || board.limit === NO_LIMIT ? null : (
          <View style={styles.badge}>
            <Text variant="eyebrow" style={styles.onHero}>
              {t("home.moves", { count: board.limit })}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.texts}>
        <Text variant="display.l" style={styles.title} accessibilityRole="header">
          {t("home.level", { n: number })}
        </Text>
        <Text variant="body.s" style={styles.subtitle}>
          {title === "" ? worldLine : t("home.subtitle", { title, world: worldLine })}
        </Text>
      </View>
      {board === null ? null : (
        <View style={styles.chips}>
          {publicBoardElements(board).map(({ element }) => (
            <ElementChip
              key={element}
              element={element}
              label={t(`home.element.${element}`)}
              isOnHero
            />
          ))}
          {board.targets > SINGLE_TARGET ? (
            <ElementChip
              element="targets"
              label={t("home.targets", { count: board.targets })}
              isOnHero
            />
          ) : null}
        </View>
      )}
      <Pressable
        testID="current-game-preview"
        accessibilityRole="button"
        accessibilityLabel={t("home.preview", { n: number })}
        onPress={onPlay}
        style={styles.preview}
      >
        {board === null ? null : renderPreview(board, number)}
      </Pressable>
      <View style={styles.actions}>
        <View style={styles.badge}>
          <Text variant="eyebrow" style={styles.onHero}>
            {active === null
              ? t("brand.tagline")
              : t("home.found", { found: active.found, total: active.total })}
          </Text>
        </View>
        <View style={styles.play}>
          <Button
            testID="current-game-play"
            label={t(active === null ? "home.play" : "home.continue").toLocaleUpperCase()}
            variant="primary"
            size="l"
            isSingleLine
            onPress={onPlay}
          />
        </View>
      </View>
    </View>
  );
};

export default LevelHero;
