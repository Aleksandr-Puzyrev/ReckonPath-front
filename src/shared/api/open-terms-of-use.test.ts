import * as WebBrowser from "expo-web-browser";

import { i18n } from "@shared/i18n";

import { openTermsOfUse } from "./open-terms-of-use";

jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => ({})) }));

describe("openTermsOfUse", () => {
  beforeAll(() => i18n.changeLanguage("en"));

  test("opens the terms document of the API in the in-app browser (decision 0122 #4)", () => {
    openTermsOfUse();

    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith(
      expect.stringMatching(/\/v1\/document\?type=terms_of_use&lang=en$/),
    );
  });
});
