import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { SignUp } from "@features/link-account";
import type { ErrorMessageKey } from "@shared/api";
import { Screen } from "@shared/ui/screen";
import { Toast } from "@shared/ui/toast";
import type { ToastMessage } from "@shared/ui/toast";

import { useCanGoBack } from "../model/use-can-go-back";

import { styles } from "./account-screen-styles";

const SignUpScreen = () => {
  const { t } = useTranslation();
  const canGoBack = useCanGoBack();
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showError = (messageKey: ErrorMessageKey) =>
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text: t(messageKey) }));

  return (
    <Screen>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <SignUp
          onBack={canGoBack ? () => router.back() : undefined}
          onCodeSent={(email, resendAfter) =>
            router.push({
              pathname: "/account/code",
              params: { email, resendAfter: String(resendAfter) },
            })
          }
          onSignedIn={() => router.dismissTo("/")}
          onSignIn={() => router.replace("/account/sign-in")}
          onError={showError}
        />
      </KeyboardAwareScrollView>
      <Toast message={toast} onHide={() => setToast(null)} />
    </Screen>
  );
};

export default SignUpScreen;
