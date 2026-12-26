import { Pressable } from "react-native";

import { Text } from "@shared/ui/text";

import { styles } from "./result-link-styles";

interface IResultLink {
  label: string;
  onPress: () => void;
  testID?: string;
}

const ResultLink = ({ label, onPress, testID }: IResultLink) => (
  <Pressable
    testID={testID}
    accessibilityRole="button"
    onPress={onPress}
    style={({ pressed }) => [styles.link, pressed && styles.pressed]}
  >
    <Text variant="button.m" style={styles.label}>
      {label}
    </Text>
  </Pressable>
);

export default ResultLink;
