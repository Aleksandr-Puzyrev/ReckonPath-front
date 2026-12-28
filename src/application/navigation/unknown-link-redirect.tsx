import { router, useFocusEffect } from "expo-router";

const openHome = () => router.dismissTo("/");

const UnknownLinkRedirect = () => {
  useFocusEffect(openHome);
  return null;
};

export default UnknownLinkRedirect;
