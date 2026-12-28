import type { ReactNode } from "react";
import { use } from "react";
import { Modal, Platform, StyleSheet } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { FullWindowOverlay } from "react-native-screens";
import { useUnistyles } from "react-native-unistyles";

import { ScreenFocusContext } from "../screen-focus";

interface IModalOverlay {
  isOpen: boolean;
  onRequestClose: () => void;
  children: ReactNode;
}

const ModalOverlay = ({ isOpen, onRequestClose, children }: IModalOverlay) => {
  const { theme } = useUnistyles();
  const isVisible = use(ScreenFocusContext) && isOpen;

  if (Platform.OS !== "ios") {
    return (
      <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onRequestClose}>
        {children}
      </Modal>
    );
  }
  if (!isVisible) return null;

  // An iOS Modal opened during a screen transition is not shown but blocks every touch (Modal на iOS, открытый во время перехода между экранами, не показывается, но блокирует все касания).
  return (
    <FullWindowOverlay unstable_accessibilityContainerViewIsModal>
      <Animated.View
        entering={FadeIn.duration(theme.motion.duration.base)}
        style={StyleSheet.absoluteFill}
      >
        {children}
      </Animated.View>
    </FullWindowOverlay>
  );
};

export default ModalOverlay;
