import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "../text";

import { styles } from "./pill-tabs-styles";

interface IPillTabs<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}

// A pill is shorter than a touch target, so the slop makes up the rest (пилюля ниже зоны касания, поэтому остаток добирает hitSlop).
const PillTabs = <T extends string>({ options, value, onChange, testID }: IPillTabs<T>) => {
  const { theme } = useUnistyles();
  const slop = (theme.sizes.touchTarget - theme.sizes.button.s) / 2;

  return (
    <View style={styles.group} accessibilityRole="radiogroup" testID={testID}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            testID={testID === undefined ? undefined : `${testID}-${option.value}`}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected }}
            hitSlop={slop}
            onPress={() => onChange(option.value)}
            style={[styles.pill, isSelected ? styles.selected : null]}
          >
            <Text variant="button.s" style={isSelected ? styles.selectedLabel : styles.label}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default PillTabs;
