import { reloadAppAsync } from "expo";
import type { ErrorBoundaryProps } from "expo-router";

import { CriticalErrorScreen } from "@screens/system";
import { isApiError } from "@shared/api";

import AppProviders from "../providers/app-providers";

const RootErrorBoundary = ({ error, retry }: ErrorBoundaryProps) => {
  const code = isApiError(error) ? (error.code ?? `HTTP ${error.status}`) : "APP_RUNTIME_ERROR";
  const restart = async () => {
    try {
      await reloadAppAsync(code);
    } catch {
      await retry();
    }
  };

  return (
    <AppProviders>
      <CriticalErrorScreen code={code} onRestart={restart} />
    </AppProviders>
  );
};

export default RootErrorBoundary;
