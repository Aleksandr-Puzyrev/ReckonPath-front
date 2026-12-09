import { renderHook, waitFor } from "@testing-library/react-native";
import { getLocales } from "expo-localization";
import type * as Localization from "expo-localization";
import { http, HttpResponse } from "msw/http";

import { useAccountStore } from "@entities/session";
import { apiClient } from "@shared/api";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import { useCountrySync } from "./use-country-sync";

jest.mock("expo-localization", () => {
  const actual = jest.requireActual<typeof Localization>("expo-localization");
  return { ...actual, getLocales: jest.fn(actual.getLocales) };
});

const mockRegion = (regionCode: string | null) =>
  jest
    .mocked(getLocales)
    .mockReturnValue([{ regionCode } as ReturnType<typeof getLocales>[number]]);

const savedCountry = async () => (await apiClient.GET("/me")).data?.country;

describe("useCountrySync (decision 0089 #2)", () => {
  beforeEach(() => useAccountStore.getState().markSignedIn());

  afterEach(() => {
    mockServer.reset();
    useAccountStore.getState().reset();
  });

  test("saves the device region as the profile country", async () => {
    mockRegion("ru");

    await renderHook(useCountrySync, { wrapper: createQueryWrapper() });

    await waitFor(async () => expect(await savedCountry()).toBe("RU"));
  });

  test("sends nothing when the region is unknown", async () => {
    const calls: unknown[] = [];
    mockServer.use(
      http.patch(mockUrl("/me"), async ({ request }) => {
        calls.push(await request.json());
        return HttpResponse.json({});
      }),
    );
    mockRegion(null);

    await renderHook(useCountrySync, { wrapper: createQueryWrapper() });

    await waitFor(async () => expect(await savedCountry()).toBeUndefined());
    expect(calls).toEqual([]);
  });

  test("does not resend a country the profile already has", async () => {
    mockRegion("de");
    await apiClient.PATCH("/me", { body: { country: "DE" } });
    const calls: unknown[] = [];
    mockServer.use(
      http.patch(mockUrl("/me"), async ({ request }) => {
        calls.push(await request.json());
        return HttpResponse.json({});
      }),
    );

    await renderHook(useCountrySync, { wrapper: createQueryWrapper() });

    await waitFor(async () => expect(await savedCountry()).toBe("DE"));
    expect(calls).toEqual([]);
  });
});
