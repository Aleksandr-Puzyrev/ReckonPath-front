import * as WebBrowser from "expo-web-browser";

import { apiAssetUrl } from "./api-client";

const TERMS_OF_USE_URL = apiAssetUrl("/document?type=terms_of_use");

export const openTermsOfUse = () => {
  void WebBrowser.openBrowserAsync(TERMS_OF_USE_URL);
};
