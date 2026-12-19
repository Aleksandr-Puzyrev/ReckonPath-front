import type { ReactNode } from "react";
import { forwardRef, useEffect, useImperativeHandle } from "react";
import { TextInput } from "react-native";
import type { TextInputProps } from "react-native";

interface IModal {
  onDismiss: () => void;
  children: ReactNode;
}

const lastSheet: { onDismiss: (() => void) | null } = { onDismiss: null };

export const present = jest.fn();
export const dismiss = jest.fn((finish: () => void) => finish());

// Mirrors the library: dismiss() always ends in onDismiss (как в библиотеке: dismiss() всегда завершается onDismiss).
export const BottomSheetModal = forwardRef(function MockBottomSheetModal(
  { onDismiss, children }: IModal,
  ref,
) {
  useEffect(() => {
    lastSheet.onDismiss = onDismiss;
  }, [onDismiss]);
  useImperativeHandle(ref, () => ({ present, dismiss: () => dismiss(onDismiss) }));
  return children;
});

export const dismissByUser = () => lastSheet.onDismiss?.();

export const BottomSheetView = ({ children }: { children: ReactNode }) => children;

export const BottomSheetBackdrop = () => null;

export const BottomSheetScrollView = ({ children }: { children: ReactNode }) => children;

export const BottomSheetTextInput = (props: TextInputProps) => <TextInput {...props} />;
