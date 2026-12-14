import { useState } from "react";
import { useTranslation } from "react-i18next";

import { SupportSheet } from "@features/contact-support";
import { useAccountStore } from "@entities/session";
import { Button } from "@shared/ui/button";
import { Toast } from "@shared/ui/toast";
import type { ToastMessage } from "@shared/ui/toast";

import WarningIcon from "@assets/icons/system/warning.svg";

import SystemMessage from "./system-message";

interface ICriticalErrorScreen {
  code: string;
  onRestart: () => Promise<void>;
}

const CriticalErrorScreen = ({ code, onRestart }: ICriticalErrorScreen) => {
  const { t } = useTranslation();
  const hasLogin = useAccountStore((account) => account.hasLogin);
  const [isRestarting, setRestarting] = useState(false);
  const [isSupportOpen, setSupportOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const supportTitle = t("settings.support");
  const showToast = (text: string) => setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));

  const restart = async () => {
    setRestarting(true);
    try {
      await onRestart();
    } finally {
      setRestarting(false);
    }
  };

  return (
    <>
      <SystemMessage
        tone="warning"
        Icon={WarningIcon}
        title={t("system.critical.title")}
        body={t("system.critical.code", { code })}
      >
        <Button
          label={t("system.critical.restart")}
          variant="primary"
          size="l"
          isLoading={isRestarting}
          onPress={() => void restart()}
        />
        {hasLogin && (
          <Button
            label={supportTitle}
            size="l"
            isDisabled={isRestarting}
            onPress={() => setSupportOpen(true)}
          />
        )}
      </SystemMessage>
      {hasLogin && isSupportOpen && (
        <SupportSheet
          isOpen
          topic="support"
          title={supportTitle}
          onSent={(key) => {
            setSupportOpen(false);
            showToast(t(key));
          }}
          onError={(key) => showToast(t(key))}
          onClose={() => setSupportOpen(false)}
        />
      )}
      <Toast message={toast} onHide={() => setToast(null)} />
    </>
  );
};

export default CriticalErrorScreen;
