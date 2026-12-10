import type * as Lottie from "lottie-react-native";
import { UIManager } from "react-native";

const LOTTIE_NATIVE_VIEW = "LottieAnimationView";

// The JS package is always bundled, but a build without the native view crashes on mount, so the native registry is asked first; without it the static preview is shown (JS-пакет есть всегда, но сборка без нативного вью падает при монтировании, поэтому сначала спрашивается нативный реестр; без вью показывается статичное превью).
const loadLottie = (): typeof Lottie.default | null => {
  if (!UIManager.hasViewManagerConfig(LOTTIE_NATIVE_VIEW)) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const module = require("lottie-react-native") as typeof Lottie;
    return module.default;
  } catch {
    return null;
  }
};

export const LottieView = loadLottie();
