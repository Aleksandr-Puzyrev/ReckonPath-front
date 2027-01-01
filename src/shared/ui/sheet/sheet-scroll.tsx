import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import type { BottomSheetScrollViewMethods } from "@gorhom/bottom-sheet";
import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { TextInput, View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";
import { useUnistyles } from "react-native-unistyles";

import { styles } from "./sheet-styles";

interface ISheetScroll {
  children: ReactNode;
}

const SheetScroll = ({ children }: ISheetScroll) => {
  const { rt } = useUnistyles();
  const scrollRef = useRef<BottomSheetScrollViewMethods>(null);
  const contentRef = useRef<View>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const keyboardHeight = useKeyboardState((state) => (state.isVisible ? state.height : 0));
  const maxHeight = rt.screen.height - rt.insets.top;
  // A sheet too tall to rise above the keyboard scrolls its lower part out from under it (лист, которому некуда подняться над клавиатурой, выводит нижнюю часть из-под неё прокруткой).
  const keyboardRoom = contentHeight + keyboardHeight > maxHeight ? keyboardHeight : 0;

  const handleLayout = ({ nativeEvent }: LayoutChangeEvent) =>
    setContentHeight(nativeEvent.layout.height);

  const showFocusedField = () => {
    const field = TextInput.State.currentlyFocusedInput();
    if (keyboardRoom === 0 || field === null || contentRef.current === null) return;
    field.measureLayout(contentRef.current, (_left, top, _width, height) =>
      scrollRef.current?.scrollTo({ y: Math.max(0, top - height), animated: true }),
    );
  };

  return (
    <BottomSheetScrollView
      ref={scrollRef}
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={showFocusedField}
    >
      <View ref={contentRef} style={styles.content} onLayout={handleLayout}>
        {children}
      </View>
      <View testID="sheet-keyboard-room" style={{ height: keyboardRoom }} />
    </BottomSheetScrollView>
  );
};

export default SheetScroll;
