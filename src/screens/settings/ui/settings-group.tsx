import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "@shared/ui/text";

import { styles } from "./settings-styles";

interface ISettingsGroup {
  title: string;
  notice?: ReactNode;
  children: ReactNode;
}

const SettingsGroup = ({ title, notice, children }: ISettingsGroup) => (
  <View style={styles.group}>
    <Text variant="eyebrow" style={styles.groupTitle} accessibilityRole="header">
      {title}
    </Text>
    {notice}
    <View style={styles.card}>{children}</View>
  </View>
);

export default SettingsGroup;
