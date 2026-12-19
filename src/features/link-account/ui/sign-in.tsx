import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { ErrorMessageKey } from "@shared/api";
import { Button } from "@shared/ui/button";
import { TextField } from "@shared/ui/text-field";

import { signInSchema } from "../model/sign-in-schema";
import type { SignInSchema } from "../model/sign-in-schema";
import { fieldErrorKey } from "../model/field-error-key";
import { useSignIn } from "../model/use-sign-in";

import AccountConflict from "./account-conflict";
import FormFooter from "./form-footer";
import FormHeader from "./form-header";
import OAuthSignIn from "./oauth-sign-in";
import { styles } from "./sign-in-styles";

interface ISignIn {
  initialEmail?: string;
  onBack?: () => void;
  onSignedIn: () => void;
  onNeedsCode: (email: string, resendAfter: number) => void;
  onForgot: (email: string) => void;
  onSignUp: () => void;
  onError: (messageKey: ErrorMessageKey) => void;
}

const SignIn = ({
  initialEmail = "",
  onBack,
  onSignedIn,
  onNeedsCode,
  onForgot,
  onSignUp,
  onError,
}: ISignIn) => {
  const { t } = useTranslation();
  const { control, handleSubmit, setError, getValues } = useForm<SignInSchema>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: initialEmail, password: "" },
  });
  const signIn = useSignIn({
    onSignedIn,
    onWrongCredentials: (messageKey) => setError("password", { message: messageKey }),
    onNeedsCode,
    onError,
  });
  const errorText = (message?: string) => {
    const key = fieldErrorKey(message);
    return key === undefined ? undefined : t(key);
  };

  if (signIn.conflict !== null) {
    return (
      <AccountConflict
        conflict={signIn.conflict}
        pending={signIn.isPending}
        onLoad={signIn.accept}
        onCancel={signIn.cancel}
      />
    );
  }

  return (
    <View style={styles.form}>
      <FormHeader
        eyebrow={t("account.signIn.eyebrow")}
        title={t("account.signIn.title")}
        onBack={onBack}
      />
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            testID="sign-in-email"
            label={t("account.signUp.email")}
            placeholder={t("account.signUp.email")}
            keyboardType="email-address"
            autoComplete="email"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errorText(fieldState.error?.message)}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            testID="sign-in-password"
            label={t("account.password")}
            placeholder={t("account.password")}
            autoComplete="current-password"
            secureToggle={{ show: t("account.showPassword"), hide: t("account.hidePassword") }}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errorText(fieldState.error?.message)}
          />
        )}
      />
      <View style={styles.forgot}>
        <Button
          testID="sign-in-forgot"
          label={t("account.forgot.link")}
          onPress={() => onForgot(getValues("email").trim())}
          variant="ghost"
        />
      </View>
      <Button
        testID="sign-in-submit"
        label={signIn.isPending ? t("account.signIn.submitting") : t("account.signIn.submit")}
        onPress={handleSubmit(signIn.submit)}
        variant="primary"
        size="l"
        isDisabled={signIn.isPending}
        isLoading={signIn.isPending}
      />
      <OAuthSignIn
        onSignedIn={onSignedIn}
        onError={onError}
        isDisabled={signIn.isPending}
        stageSignIn={signIn.stageSignIn}
      />
      <FormFooter
        question={t("account.signIn.noAccount")}
        action={t("account.signUpAction")}
        onPress={onSignUp}
      />
    </View>
  );
};

export default SignIn;
