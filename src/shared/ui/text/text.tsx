import { Text as NativeText, useWindowDimensions } from "react-native";
import type { TextProps } from "react-native";

import { typography } from "@shared/theme";
import type { TypographyVariant } from "@shared/theme";

import { styles } from "./text-styles";

interface IText extends TextProps {
  variant?: TypographyVariant;
}

const Text = ({ variant = "body.m", style, ...props }: IText) => {
  const { fontScale } = useWindowDimensions();
  styles.useVariants({ variant });

  return (
    <NativeText
      // iOS keeps the old text measurement after a system text size change, so the text is remounted (iOS хранит старый замер текста после смены системного размера, поэтому текст пересоздаётся).
      key={fontScale}
      maxFontSizeMultiplier={typography[variant].maxFontSizeMultiplier}
      {...props}
      style={[styles.text, style]}
    />
  );
};

export default Text;
