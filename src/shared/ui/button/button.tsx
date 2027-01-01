import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { playSound } from "../../audio";
import { Gradient } from "../gradient";
import { Text } from "../text";

import { styles } from "./button-styles";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "l" | "m" | "s";

interface IButton {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isDisabled?: boolean;
  isLoading?: boolean;
  onDisabledPress?: () => void;
  isLabelDanger?: boolean;
  isSingleLine?: boolean;
  caption?: string;
  icon?: ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

const TEXT_VARIANT = { l: "button.l", m: "button.m", s: "button.s" } as const;

const Button = ({
  label,
  onPress,
  variant = "secondary",
  size = "m",
  isDisabled = false,
  isLoading = false,
  onDisabledPress,
  isLabelDanger = false,
  isSingleLine = false,
  caption,
  icon,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: IButton) => {
  const { theme } = useUnistyles();
  styles.useVariants({ variant, size, isDisabled, isLabelDanger });
  const hasGradient = variant === "primary" && !isDisabled;
  const spinnerColor = {
    primary: theme.colors.text.onAccent,
    secondary: theme.colors.text.primary,
    ghost: theme.colors.accent.cyan,
    danger: theme.colors.text.onAccent,
  }[variant];

  const handlePress = () => {
    if (isDisabled) {
      onDisabledPress?.();
      return;
    }
    if (onPress === undefined) return;
    playSound("ui_tap");
    onPress();
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={[accessibilityLabel ?? label, caption].filter(Boolean).join(", ")}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      // Pressable's own disabled would overwrite the announced state, so a button that explains itself leaves it unset (собственный disabled у Pressable перезаписал бы объявленное состояние, поэтому кнопка, объясняющая причину, его не задаёт).
      disabled={isLoading || (onDisabledPress === undefined ? isDisabled : undefined)}
      onPress={handlePress}
      style={({ pressed }) => [styles.button, pressed && !isDisabled && styles.pressed]}
    >
      {hasGradient ? <Gradient name="primary" radius={theme.radius.l} /> : null}
      {/* Android crashes when a loading switch flattens these wrappers and moves the label (Android падает, когда переход в загрузку схлопывает эти обёртки и переносит подпись). */}
      <View
        collapsable={false}
        style={[styles.content, icon === undefined && styles.wide, isLoading && styles.hidden]}
      >
        {icon}
        <View collapsable={false} style={icon === undefined && styles.grow}>
          <Text
            variant={TEXT_VARIANT[size]}
            style={styles.label}
            numberOfLines={isSingleLine ? 1 : undefined}
            adjustsFontSizeToFit={isSingleLine}
          >
            {label}
          </Text>
          {caption === undefined ? null : (
            <Text variant="caption" style={styles.caption}>
              {caption}
            </Text>
          )}
        </View>
      </View>
      {isLoading ? <ActivityIndicator color={spinnerColor} style={styles.spinner} /> : null}
    </Pressable>
  );
};

export default Button;
