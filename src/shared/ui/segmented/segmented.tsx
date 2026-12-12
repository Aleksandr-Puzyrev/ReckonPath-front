import { Pressable, View } from "react-native";

import { Text } from "../text";
import { playSound } from "../../audio";

import { styles } from "./segmented-styles";

// A zero-width space after a hyphen lets a long label wrap there instead of mid-word (пробел нулевой ширины после дефиса позволяет длинной подписи переноситься там, а не посреди слова).
const breakAtHyphens = (label: string) => label.replaceAll("-", "-\u200B");

interface ISegmented<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}

const Segmented = <T extends string>({ options, value, onChange, testID }: ISegmented<T>) => (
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
          onPress={() => {
            playSound("ui_toggle");
            onChange(option.value);
          }}
          style={[styles.option, isSelected ? styles.selected : null]}
        >
          <Text variant="button.s" style={isSelected ? styles.selectedLabel : styles.label}>
            {breakAtHyphens(option.label)}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

export default Segmented;
