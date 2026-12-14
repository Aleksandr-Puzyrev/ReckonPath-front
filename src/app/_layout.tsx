import { AppProviders, RootStack } from "@application/index";

export { RootErrorBoundary as ErrorBoundary } from "@application/index";

const RootLayout = () => (
  <AppProviders>
    <RootStack />
  </AppProviders>
);

export default RootLayout;
