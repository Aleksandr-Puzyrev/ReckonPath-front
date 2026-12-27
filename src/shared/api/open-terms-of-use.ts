import * as WebBrowser from "expo-web-browser";

import { i18n } from "@shared/i18n";

import { apiAssetUrl } from "./api-client";

export const openTermsOfUse = () => {
  void WebBrowser.openBrowserAsync(
    apiAssetUrl(`/document?type=terms_of_use&lang=${i18n.language}`),
  );
};
