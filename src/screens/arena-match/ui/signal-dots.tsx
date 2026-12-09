import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@shared/ui/text";

import { styles } from "./arena-match-styles";

interface ISignalDots {
  found: number;
  total: number;
}

const SignalDots = ({ found, total }: ISignalDots) => {
  const { t } = useTranslation();

  return (
    <View style={styles.signals}>
      {Array.from({ length: total }, (_, index) => (
        <View key={index} style={[styles.signalDot, index < found && styles.signalFound]} />
      ))}
      <Text variant="caption" style={styles.secondary}>
        {t("match.found", { found, total })}
      </Text>
    </View>
  );
};

export default SignalDots;
