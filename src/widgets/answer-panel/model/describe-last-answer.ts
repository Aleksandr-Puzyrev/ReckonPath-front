import type { TFunction } from "i18next";

import type { Idx } from "@reckon-path/engine";

import { cellLabel } from "@entities/level";
import type { PlayView } from "@entities/level";

export type AnswerTone = "normal" | "hot" | "warm" | "cold" | "danger";

export interface AnswerDescription {
  title: string;
  subtitle: string;
  tone: AnswerTone;
}

const idleSubtitle = (t: TFunction, game: PlayView) => {
  if (game.rules.probeMode === "direction") return t("play.panel.idleDirection");
  if (game.rules.probeMode === "hotcold") return t("play.panel.idleHotcold");
  if (game.board.beacons.length > 0) return t("play.panel.idleBeacons");
  return t("play.panel.idleDistance");
};

const COMPARE_TONE = { warmer: "hot", colder: "cold", same: "normal", none: "normal" } as const;

const describeAnswer = (t: TFunction, game: PlayView, idx: Idx): AnswerDescription | null => {
  const reveal = game.revealed.get(idx);
  if (reveal === undefined) return null;
  const cell = cellLabel(game.board.cols, idx);

  if (reveal.kind === "bomb") {
    return { title: t("play.panel.bomb", { cell }), subtitle: t("play.bomb"), tone: "danger" };
  }
  if (reveal.kind === "target") {
    const left = game.targetCount - game.foundCount;
    return {
      title: t("play.panel.target", { cell }),
      subtitle: left > 0 ? t("play.panel.targetsLeft", { count: left }) : t("play.panel.allFound"),
      tone: "warm",
    };
  }
  if (reveal.kind === "direction") {
    const dir = t(`play.dir.${reveal.dir}`);
    return {
      title: t("play.panel.direction", { cell, dir }),
      subtitle: t("play.panel.directionSub", { dir }),
      tone: "normal",
    };
  }
  if (reveal.kind === "hotcold") {
    return {
      title: t("play.panel.hotcold", { cell, cmp: t(`play.probe.${reveal.cmp}`) }),
      subtitle: t(reveal.cmp === "none" ? "play.panel.hotcoldFirst" : "play.panel.hotcoldSub"),
      tone: COMPARE_TONE[reveal.cmp],
    };
  }

  const next = game.foundCount + 1;
  return {
    title: t("play.panel.bearing", { cell, value: reveal.value }),
    subtitle: game.board.targetOrder
      ? t("play.panel.order", { n: next, count: reveal.value })
      : t("play.panel.withHeat", {
          text: t("play.panel.distance", { count: reveal.value }),
          heat: t(`play.probe.${reveal.heat}`),
        }),
    tone: reveal.heat,
  };
};

export const describeLastAnswer = (t: TFunction, game: PlayView): AnswerDescription => {
  const { lastCell } = game;
  const answer = lastCell === null ? null : describeAnswer(t, game, lastCell);
  if (answer === null) {
    return { title: t("play.panel.idle"), subtitle: idleSubtitle(t, game), tone: "normal" };
  }

  const reveal = lastCell === null ? undefined : game.revealed.get(lastCell);
  let subtitle = answer.subtitle;
  if (reveal !== undefined && "buoy" in reveal && reveal.buoy === true) {
    subtitle = t("play.panel.buoy", { text: subtitle });
  }
  if (reveal !== undefined && "bombNear" in reveal && reveal.bombNear) {
    subtitle = t("play.panel.bombNear", { text: subtitle });
  }
  if (game.rules.fog !== null && reveal?.kind !== "bomb") {
    subtitle = t("play.panel.fog", { text: subtitle, count: game.rules.fog });
  }
  return { ...answer, subtitle };
};
