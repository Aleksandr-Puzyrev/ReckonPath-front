import { View } from "react-native";
import type { ViewProps } from "react-native";

import ScreenBackdrop from "./screen-backdrop";
import { styles } from "./screen-styles";

const Screen = ({ style, children, ...props }: ViewProps) => (
  <View {...props} style={[styles.screen, style]}>
    <ScreenBackdrop />
    {children}
  </View>
);

export default Screen;
