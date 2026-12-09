import { View } from "react-native";

import { Text } from "@shared/ui/text";

import { styles } from "./arena-map-styles";

interface IFormatChip {
  label: string;
}

const FormatChip = ({ label }: IFormatChip) => (
  <View style={styles.formatChip}>
    <Text variant="button.s" style={styles.formatText}>
      {label}
    </Text>
  </View>
);

export default FormatChip;
