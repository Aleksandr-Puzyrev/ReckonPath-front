import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

import { Button } from "../button";
import type { ButtonVariant } from "../button";
import { ModalOverlay } from "../modal-overlay";
import { Text } from "../text";

import { styles } from "./dialog-styles";

export interface DialogAction {
  label: string;
  variant: ButtonVariant;
  onPress: () => void;
  testID?: string;
}

const MAX_ACTIONS_IN_ROW = 2;

interface IDialog {
  isOpen: boolean;
  title: ReactNode;
  message?: ReactNode;
  actions: readonly DialogAction[];
  onCancel: () => void;
  children?: ReactNode;
}

const Dialog = ({ isOpen, title, message, actions, onCancel, children }: IDialog) => (
  <ModalOverlay isOpen={isOpen} onRequestClose={onCancel}>
    <View style={styles.backdrop}>
      <KeyboardAvoidingView behavior="padding" style={StyleSheet.absoluteFill}>
        <View style={styles.content}>
          <View style={styles.card} accessibilityRole="alert">
            <Text variant="title.m" style={styles.title}>
              {title}
            </Text>
            {message === undefined ? null : (
              <Text variant="body.m" style={styles.message}>
                {message}
              </Text>
            )}
            {children}
            <View
              testID="dialog-actions"
              style={actions.length > MAX_ACTIONS_IN_ROW ? styles.stackedActions : styles.actions}
            >
              {actions.map((action) => (
                <View
                  key={action.label}
                  style={actions.length > MAX_ACTIONS_IN_ROW ? undefined : styles.action}
                >
                  <Button
                    testID={action.testID}
                    label={action.label}
                    variant={action.variant}
                    onPress={action.onPress}
                  />
                </View>
              ))}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  </ModalOverlay>
);

export default Dialog;
