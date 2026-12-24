import { useQuery } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react-native";

import { i18n } from "@shared/i18n";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import { useLocalizedRefetch } from "./use-localized-refetch";

const useLevelTitle = () => {
  useLocalizedRefetch();
  return useQuery({
    queryKey: ["level-title"],
    queryFn: () => (i18n.language === "en" ? "Two channels" : "Две протоки"),
    staleTime: Infinity,
  });
};

describe("useLocalizedRefetch", () => {
  afterEach(async () => {
    await i18n.changeLanguage("ru");
  });

  test("refetches server texts in the new language without a restart (NET-12)", async () => {
    await i18n.changeLanguage("ru");
    const { result } = await renderHook(useLevelTitle, { wrapper: createQueryWrapper() });
    await waitFor(() => expect(result.current.data).toBe("Две протоки"));

    await act(() => i18n.changeLanguage("en"));

    await waitFor(() => expect(result.current.data).toBe("Two channels"));
  });
});
