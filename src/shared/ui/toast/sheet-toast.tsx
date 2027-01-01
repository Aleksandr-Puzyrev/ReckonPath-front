import { useEffect, useId } from "react";

import ToastBubble from "./toast-bubble";
import { useToastLayerStore } from "./toast-layer-store";

const SheetToast = () => {
  const id = useId();
  const message = useToastLayerStore((state) => state.message);
  const isTop = useToastLayerStore(({ sheets }) => sheets.at(-1) === id);

  useEffect(() => {
    const layer = useToastLayerStore.getState();
    layer.openSheet(id);
    return () => layer.closeSheet(id);
  }, [id]);

  return message !== null && isTop ? <ToastBubble key={message.id} text={message.text} /> : null;
};

export default SheetToast;
