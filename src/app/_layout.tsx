import { AppProviders, RootStack } from "@application/index";

export { RootErrorBoundary as ErrorBoundary } from "@application/index";

// A deep-linked screen opens above the tabs, so Back returns to them (экран по ссылке открывается поверх вкладок, «назад» возвращает к ним).
export const unstable_settings = { anchor: "(tabs)" };

const RootLayout = () => (
  <AppProviders>
    <RootStack />
  </AppProviders>
);

export default RootLayout;
