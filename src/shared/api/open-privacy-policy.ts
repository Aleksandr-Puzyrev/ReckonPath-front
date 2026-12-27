import * as WebBrowser from "expo-web-browser";

import { i18n } from "@shared/i18n";

import { apiAssetUrl } from "./api-client";

export const openPrivacyPolicy = () => {
  void WebBrowser.openBrowserAsync(
    apiAssetUrl(`/document?type=privacy_policy&lang=${i18n.language}`),
  );
};
