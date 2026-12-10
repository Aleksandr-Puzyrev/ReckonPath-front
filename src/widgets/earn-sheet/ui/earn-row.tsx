import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "@shared/ui/text";

import ChevronRightIcon from "@assets/icons/levels/chevron-right.svg";

import { styles } from "./earn-row-styles";

interface IEarnRow {
  icon: ReactNode;
  title: string;
  testID?: string;
  onPress: () => void;
}

const EarnRow = ({ icon, title, testID, onPress }: IEarnRow) => {
  const { theme } = useUnistyles();
  const chevronSize = theme.sizes.icon.m;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.icon}>{icon}</View>
      <Text variant="title.s" style={styles.title}>
        {title}
      </Text>
      <ChevronRightIcon
        width={chevronSize}
        height={chevronSize}
        color={theme.colors.text.secondary}
      />
    </Pressable>
  );
};

export default EarnRow;
