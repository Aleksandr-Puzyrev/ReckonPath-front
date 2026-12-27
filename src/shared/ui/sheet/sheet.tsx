import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import type { BottomSheetBackdropProps } from "@gorhom/bottom-sheet";
import type { PropsWithChildren, ReactNode } from "react";
import { use, useEffect, useEffectEvent, useRef } from "react";
import { BackHandler, Platform } from "react-native";
import { FullWindowOverlay } from "react-native-screens";
import { useUnistyles } from "react-native-unistyles";

import { playSound } from "../../audio";

import { ScreenFocusContext } from "./screen-focus-context";
import { styles } from "./sheet-styles";

interface ISheet {
  isOpen: boolean;
  onDismiss: () => void;
  isDismissible?: boolean;
  isScrollable?: boolean;
  isFullWindow?: boolean;
  children: ReactNode;
}

const HIDDEN_INDEX = -1;

const FullWindowSheetContainer = ({ children }: PropsWithChildren) => (
  <FullWindowOverlay unstable_accessibilityContainerViewIsModal>{children}</FullWindowOverlay>
);

// A long sheet with fields scrolls and rises above the keyboard; short sheets keep their default behaviour (длинный лист с полями прокручивается и поднимается над клавиатурой; короткие листы ведут себя как раньше).
const SCROLLABLE_KEYBOARD = {
  keyboardBehavior: "interactive",
  keyboardBlurBehavior: "restore",
  android_keyboardInputMode: "adjustResize",
} as const;

const Sheet = ({
  isOpen,
  onDismiss,
  isDismissible = true,
  isScrollable = false,
  isFullWindow = false,
  children,
}: ISheet) => {
  const ref = useRef<BottomSheetModal>(null);
  const { rt } = useUnistyles();
  // Sheets are drawn above every screen, so a covered screen hides its own (листы рисуются поверх всех экранов, поэтому закрытый экран прячет свой).
  const isVisible = use(ScreenFocusContext) && isOpen;
  const isVisibleRef = useRef(isVisible);
  const isPresentedRef = useRef(false);
  const isOpenedRef = useRef(false);
  const isClosingRef = useRef(false);
  const reopenRef = useRef(false);

  const present = () => {
    isPresentedRef.current = true;
    ref.current?.present();
    playSound("ui_sheet_open");
  };

  const close = () => {
    isClosingRef.current = true;
    ref.current?.dismiss();
    playSound("ui_sheet_close");
  };

  useEffect(() => {
    isVisibleRef.current = isVisible;
    // A native dismissal unmounts the portal. Wait for it before presenting the latest content.
    if (isClosingRef.current) {
      reopenRef.current = isVisible;
      return;
    }
    if (isVisible) {
      if (!isPresentedRef.current) present();
      return;
    }
    if (isOpenedRef.current) close();
  }, [isVisible]);

  // The library loses onDismiss of a sheet dismissed while it is opening, so such a close waits for the end of the opening (библиотека теряет onDismiss листа, закрытого во время открытия, поэтому такое закрытие ждёт конца открытия).
  const handleChange = (index: number) => {
    if (index === HIDDEN_INDEX) return;
    isOpenedRef.current = true;
    if (!isVisibleRef.current && !isClosingRef.current) close();
  };

  const handleBack = useEffectEvent(() => {
    if (isDismissible) onDismiss();
    return true;
  });

  // Android Back closes the open sheet instead of leaving the screen (Android «Назад» закрывает открытый лист, а не уходит с экрана).
  useEffect(() => {
    if (!isVisible) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => subscription.remove();
  }, [isVisible]);

  // The library calls onDismiss for every close; only a close by the user is reported (библиотека вызывает onDismiss при любом закрытии; наружу сообщается только закрытие пользователем).
  const handleDismiss = () => {
    // A portal can finish dismissing after its screen has unmounted.
    if (!ref.current) return;
    isPresentedRef.current = false;
    isOpenedRef.current = false;
    if (isClosingRef.current) {
      isClosingRef.current = false;
      if (reopenRef.current) {
        reopenRef.current = false;
        present();
      }
      return;
    }
    playSound("ui_sheet_close");
    onDismiss();
  };

  const renderBackdrop = (props: BottomSheetBackdropProps) => (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={HIDDEN_INDEX}
      pressBehavior={isDismissible ? "close" : "none"}
    />
  );

  return (
    <BottomSheetModal
      ref={ref}
      topInset={rt.insets.top}
      containerComponent={
        isFullWindow && Platform.OS === "ios" ? FullWindowSheetContainer : undefined
      }
      onChange={handleChange}
      onDismiss={handleDismiss}
      enablePanDownToClose={isDismissible}
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.background}
      handleIndicatorStyle={styles.handle}
      {...(isScrollable ? SCROLLABLE_KEYBOARD : {})}
    >
      {isScrollable ? (
        <BottomSheetScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </BottomSheetScrollView>
      ) : (
        <BottomSheetView style={styles.content}>{children}</BottomSheetView>
      )}
    </BottomSheetModal>
  );
};

export default Sheet;
