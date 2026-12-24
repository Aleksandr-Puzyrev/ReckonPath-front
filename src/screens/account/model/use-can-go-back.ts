import { useRootNavigationState } from "expo-router";

// router.canGoBack() is read before sign-out prunes the stack and never re-read, so back is taken from the live root state (router.canGoBack() читается до того, как выход сократит стек, и не перечитывается, поэтому «назад» берётся из актуального состояния корня).
export const useCanGoBack = () => (useRootNavigationState()?.index ?? 0) > 0;
