import { create } from "zustand";

import type { ToastMessage } from "./toast-message-type";

interface ToastLayerState {
  message: ToastMessage | null;
  sheets: readonly string[];
  show: (message: ToastMessage) => void;
  hide: (message: ToastMessage) => void;
  openSheet: (id: string) => void;
  closeSheet: (id: string) => void;
}

export const useToastLayerStore = create<ToastLayerState>()((set) => ({
  message: null,
  sheets: [],
  show: (message) => set({ message }),
  hide: (message) => set((state) => (state.message === message ? { message: null } : state)),
  openSheet: (id) => set(({ sheets }) => ({ sheets: [...sheets, id] })),
  closeSheet: (id) => set(({ sheets }) => ({ sheets: sheets.filter((sheet) => sheet !== id) })),
}));
