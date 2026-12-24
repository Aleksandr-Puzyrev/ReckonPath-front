import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import type { ThemeSkin } from "../model/skin-data";

import AnimationPreview from "./animation-preview";

interface IBombPreview {
  skin: ThemeSkin | undefined;
  fallback: ReactNode;
}

const BombPreview = ({ skin, fallback }: IBombPreview) => {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "blast" | "spent">("idle");
  const motion =
    phase === "idle" ? skin?.bombIdle : phase === "blast" ? skin?.dropMotion?.bomb : undefined;
  if (reduced || !skin?.dropMotion?.bomb) return fallback;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("shop.preview.explode")}
      disabled={phase === "blast"}
      onPress={() => setPhase("blast")}
    >
      {motion ? (
        <AnimationPreview
          key={phase}
          animation={motion}
          loop={phase === "idle"}
          onFinish={() => setPhase("spent")}
          fallback={fallback}
        />
      ) : (
        fallback
      )}
    </Pressable>
  );
};
export default BombPreview;
