import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { startSession, useAccountStore } from "@entities/session";
import { errorMessageKey, isApiError } from "@shared/api";
import type { ErrorMessageKey, components } from "@shared/api";

import { readSavedProgress, revokeCandidateSession } from "../api/candidate-session";
import { loginMutationOptions } from "../api/login-mutation";
import { resendCodeMutationOptions } from "../api/resend-code-mutation";

import { clearLegacyProgress, readLegacyStars } from "./legacy-progress";
import type { SignInSchema } from "./sign-in-schema";

export interface SignInCallbacks {
  onSignedIn: () => void;
  onWrongCredentials: (messageKey: ErrorMessageKey) => void;
  onNeedsCode: (email: string, resendAfter: number) => void;
  onError: (messageKey: ErrorMessageKey) => void;
}

type TokenPair = components["schemas"]["TokenPair"];

export interface SignInConflict {
  legacyStars: number;
  saved: components["schemas"]["SavedProgress"];
}

export const useSignIn = ({
  onSignedIn,
  onWrongCredentials,
  onNeedsCode,
  onError,
}: SignInCallbacks) => {
  const queryClient = useQueryClient();
  const [conflict, setConflict] = useState<SignInConflict | null>(null);
  const candidate = useRef<TokenPair | null>(null);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const token = candidate.current?.accessToken;
      candidate.current = null;
      if (token !== undefined) void revokeCandidateSession(token).catch(() => undefined);
    };
  }, []);

  const finishSignIn = async (tokens: TokenPair, clearProgress: boolean) => {
    await startSession(tokens);
    candidate.current = null;
    if (clearProgress) clearLegacyProgress();
    useAccountStore.getState().markSignedIn();
    await queryClient.invalidateQueries();
    onSignedIn();
  };

  const stageSignIn = async (tokens: TokenPair) => {
    if (!mounted.current || candidate.current !== null) {
      void revokeCandidateSession(tokens.accessToken).catch(() => undefined);
      return;
    }
    candidate.current = tokens;
    const legacyStars = readLegacyStars();
    try {
      if (legacyStars === null) {
        await finishSignIn(tokens, false);
        return;
      }
      const saved = await readSavedProgress(tokens.accessToken);
      if (mounted.current) setConflict({ legacyStars, saved });
    } catch (error) {
      if (candidate.current === tokens) {
        candidate.current = null;
        void revokeCandidateSession(tokens.accessToken).catch(() => undefined);
      }
      throw error;
    }
  };

  const resolveConflict = useMutation({
    networkMode: "always",
    gcTime: 0,
    mutationFn: async (load: boolean) => {
      const tokens = candidate.current;
      if (tokens === null) return;
      if (load) {
        await finishSignIn(tokens, true);
      } else {
        await revokeCandidateSession(tokens.accessToken);
        candidate.current = null;
        setConflict(null);
      }
    },
    onError: (error) => onError(errorMessageKey(error)),
  });

  const resend = useMutation({
    ...resendCodeMutationOptions(),
    onSuccess: ({ resendAfter }, email) => onNeedsCode(email, resendAfter),
    onError: (error) => onError(errorMessageKey(error)),
  });

  const login = useMutation({
    ...loginMutationOptions(),
    onSuccess: stageSignIn,
    onError: (error, { email }) => {
      const code = isApiError(error) ? error.code : null;
      if (code === "invalid_credentials") {
        onWrongCredentials(errorMessageKey(error));
        return;
      }
      if (code === "email_not_verified") {
        resend.mutate(email);
        return;
      }
      onError(errorMessageKey(error));
    },
  });

  return {
    submit: ({ email, password }: SignInSchema) => login.mutate({ email, password }),
    isPending: login.isPending || resend.isPending || resolveConflict.isPending,
    conflict,
    accept: () => resolveConflict.mutate(true),
    cancel: () => resolveConflict.mutate(false),
    stageSignIn,
  };
};
