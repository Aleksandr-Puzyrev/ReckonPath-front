import { getLocales } from "expo-localization";

const COUNTRY_CODE = /^[A-Z]{2}$/;

export const countryOfRegion = (region: string | null | undefined) => {
  const code = region?.toUpperCase() ?? "";
  return COUNTRY_CODE.test(code) ? code : null;
};

export const deviceCountry = () => countryOfRegion(getLocales()[0]?.regionCode);
