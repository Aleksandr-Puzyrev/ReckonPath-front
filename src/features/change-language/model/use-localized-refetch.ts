import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export const useLocalizedRefetch = () => {
  const queryClient = useQueryClient();
  const { i18n } = useTranslation();

  useEffect(() => {
    // Almost every server response carries texts in the X-Locale language, so the whole cache goes stale (почти каждый ответ сервера несёт тексты на языке X-Locale, поэтому устаревает весь кэш).
    const handleLanguageChanged = () => void queryClient.invalidateQueries();
    i18n.on("languageChanged", handleLanguageChanged);
    return () => i18n.off("languageChanged", handleLanguageChanged);
  }, [i18n, queryClient]);
};
