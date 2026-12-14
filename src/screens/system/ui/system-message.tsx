import type { ComponentType, ReactNode } from "react";
import { ScrollView, View } from "react-native";
import type { SvgProps } from "react-native-svg";

import { Screen } from "@shared/ui/screen";
import { SystemIllustration } from "@shared/ui/system-illustration";
import type { IllustrationTone } from "@shared/ui/system-illustration";
import { Text } from "@shared/ui/text";

import { styles } from "./system-message-styles";

interface ISystemMessage {
  tone: IllustrationTone;
  Icon: ComponentType<SvgProps>;
  title: string;
  body: string | null;
  children: ReactNode;
}

const SystemMessage = ({ tone, Icon, title, body, children }: ISystemMessage) => (
  <Screen>
    <ScrollView contentContainerStyle={styles.area}>
      <View style={styles.content}>
        <SystemIllustration tone={tone} Icon={Icon} hasSweep />
        <Text variant="display.m" accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {body === null ? null : (
          <Text variant="body.m" style={styles.body}>
            {body}
          </Text>
        )}
        {children === null ? null : <View style={styles.actions}>{children}</View>}
      </View>
    </ScrollView>
  </Screen>
);

export default SystemMessage;
