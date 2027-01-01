import { use, useEffect, useEffectEvent } from "react";
import { useUnistyles } from "react-native-unistyles";

import { ScreenFocusContext } from "../screen-focus";

import ToastBubble from "./toast-bubble";
import { useToastLayerStore } from "./toast-layer-store";
import type { ToastMessage } from "./toast-message-type";

interface IToast {
  message: ToastMessage | null;
  onHide: () => void;
}

const Toast = ({ message, onHide }: IToast) => {
  const { theme } = useUnistyles();
  const isFocused = use(ScreenFocusContext);
  const hasSheet = useToastLayerStore(({ sheets }) => sheets.length > 0);
  const hide = useEffectEvent(onHide);

  useEffect(() => {
    if (message === null) return;
    const timer = setTimeout(hide, theme.motion.toast.duration);
    return () => clearTimeout(timer);
  }, [message, theme.motion.toast.duration]);

  useEffect(() => {
    if (message === null || !isFocused) return;
    const layer = useToastLayerStore.getState();
    layer.show(message);
    return () => layer.hide(message);
  }, [message, isFocused]);

  // An open sheet covers the screen, so it shows the message itself (открытый лист закрывает экран, поэтому показывает сообщение сам).
  if (message === null || (hasSheet && isFocused)) return null;

  return <ToastBubble key={message.id} text={message.text} />;
};

export default Toast;
