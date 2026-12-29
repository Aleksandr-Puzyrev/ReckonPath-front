import { Switch } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { playSound } from "../../audio";

import { styles } from "./toggle-styles";

interface IToggle {
  label: string;
  isOn: boolean;
  onToggle: () => void;
  testID?: string;
  isDisabled?: boolean;
}

const Toggle = ({ label, isOn, onToggle, testID, isDisabled = false }: IToggle) => {
  const { theme } = useUnistyles();

  return (
    <Switch
      testID={testID}
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
      style={styles.toggle}
      value={isOn}
      disabled={isDisabled}
      onValueChange={() => {
        if (isDisabled) return;
        playSound("ui_toggle");
        onToggle();
      }}
      trackColor={{ true: theme.colors.accent.cyan, false: theme.colors.border.strong }}
      thumbColor={theme.colors.text.onAccent}
    />
  );
};

export default Toggle;
