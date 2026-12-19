import { Pressable, ScrollView } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "@shared/ui/text";

import { styles } from "./kind-filter-styles";

interface IKindFilter<T extends string> {
  filters: readonly { slot: T | null; title: string }[];
  selected: T | null;
  onSelect: (slot: T | null) => void;
}

const ALL_KEY = "all";

const KindFilter = <T extends string>({ filters, selected, onSelect }: IKindFilter<T>) => {
  const { theme } = useUnistyles();
  // The pill is smaller than a touch target, so the slop makes up the rest (таблетка меньше зоны касания, недостающее добирает slop).
  const hitSlop = (theme.sizes.touchTarget - theme.sizes.button.s) / 2;
  if (filters.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {filters.map(({ slot, title }) => {
        const isSelected = slot === selected;
        return (
          <Pressable
            key={slot ?? ALL_KEY}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            hitSlop={hitSlop}
            onPress={() => onSelect(slot)}
            style={[styles.chip, isSelected ? styles.selected : null]}
          >
            <Text variant="caption" style={isSelected ? styles.selectedLabel : styles.label}>
              {title}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

export default KindFilter;
