import type { ReactNode } from "react";
import { forwardRef, useEffect, useImperativeHandle } from "react";
import { TextInput } from "react-native";
import type { TextInputProps } from "react-native";

interface IModal {
  onDismiss: () => void;
  onChange?: (index: number) => void;
  topInset?: number;
  children: ReactNode;
}

const lastSheet: {
  onDismiss: (() => void) | null;
  onChange?: (index: number) => void;
  topInset?: number;
} = { onDismiss: null };

export const present = jest.fn((finish: () => void) => finish());
export const dismiss = jest.fn((finish: () => void) => finish());

// Mirrors the library: dismiss() always ends in onDismiss (как в библиотеке: dismiss() всегда завершается onDismiss).
export const BottomSheetModal = forwardRef(function MockBottomSheetModal(
  { onDismiss, onChange, topInset, children }: IModal,
  ref,
) {
  useEffect(() => {
    lastSheet.onDismiss = onDismiss;
    lastSheet.onChange = onChange;
    lastSheet.topInset = topInset;
  }, [onDismiss, onChange, topInset]);
  useImperativeHandle(ref, () => ({
    present: () => present(() => onChange?.(0)),
    dismiss: () => dismiss(onDismiss),
  }));
  return children;
});

export const dismissByUser = () => lastSheet.onDismiss?.();

export const finishOpening = () => lastSheet.onChange?.(0);

export const lastTopInset = () => lastSheet.topInset;

export const BottomSheetView = ({ children }: { children: ReactNode }) => children;

export const BottomSheetBackdrop = () => null;

export const BottomSheetScrollView = ({ children }: { children: ReactNode }) => children;

export const BottomSheetTextInput = (props: TextInputProps) => <TextInput {...props} />;
