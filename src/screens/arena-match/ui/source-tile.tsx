import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "@shared/ui/text";

import { styles } from "./prepare-styles";

interface ISourceTile {
  label: string;
  visual: ReactNode;
  isDisabled: boolean;
  isLoading: boolean;
  onPress: () => void;
  testID: string;
}

const SourceTile = ({ label, visual, isDisabled, isLoading, onPress, testID }: ISourceTile) => {
  const { theme } = useUnistyles();
  styles.useVariants({ isDisabled });

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <View style={styles.tileVisual}>
        {isLoading ? <ActivityIndicator color={theme.colors.player.me} /> : visual}
      </View>
      <Text variant="button.s" numberOfLines={1} adjustsFontSizeToFit>
        {label}
      </Text>
    </Pressable>
  );
};

export default SourceTile;
