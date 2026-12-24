import type { ConfigContext } from "expo/config";
import { withPlugins } from "expo/config-plugins";
import type { ExportedConfig } from "expo/config-plugins";

const withIosFirebase = (config: ExportedConfig): ExportedConfig => {
  // Keep the Android build on expo-notifications, including when only the iOS plist is set.
  const android = config.mods?.android;
  const scoped: ExportedConfig = { ...config, mods: { ...config.mods, android: {} } };
  const next: ExportedConfig = withPlugins(scoped, [
    require.resolve("@react-native-firebase/app/app.plugin.js"),
    require.resolve("@react-native-firebase/messaging/app.plugin.js"),
  ]);
  return { ...next, mods: { ...next.mods, android: android ?? {} } };
};

// Store and TestFlight profiles carry the production push environment; only the dev client uses the sandbox (профили магазина и TestFlight несут production-окружение push, песочница — только у dev-клиента).
const APS_ENVIRONMENT = process.env.APP_VARIANT === "development" ? "development" : "production";

const VARIANT_SUFFIXES: Record<string, string> = {
  development: ".dev",
  preview: ".preview",
};

const withVariantIdentifiers = (config: ConfigContext["config"]): ConfigContext["config"] => {
  const suffix = VARIANT_SUFFIXES[process.env.APP_VARIANT ?? ""];
  if (!suffix) return config;
  return {
    ...config,
    // Variants installed side by side must not share a scheme, or a link opens a random one (варианты, установленные рядом, не должны делить схему, иначе ссылку откроет случайный).
    scheme: `${config.scheme}${suffix}`,
    ios: { ...config.ios, bundleIdentifier: `${config.ios?.bundleIdentifier}${suffix}` },
    android: { ...config.android, package: `${config.android?.package}${suffix}` },
  };
};

const configureApp = ({ config: baseConfig }: ConfigContext) => {
  const config = withVariantIdentifiers(baseConfig);
  const androidGoogleServicesFile = process.env.RECKON_ANDROID_GOOGLE_SERVICES_FILE?.trim();
  const iosGoogleServicesFile = process.env.RECKON_IOS_GOOGLE_SERVICES_FILE?.trim();
  if (!androidGoogleServicesFile && !iosGoogleServicesFile) return config;

  const plugins: NonNullable<ExportedConfig["plugins"]> = (config.plugins ?? []).map((plugin) => {
    if (!iosGoogleServicesFile || !Array.isArray(plugin) || plugin[0] !== "expo-build-properties") {
      return plugin;
    }
    const options = plugin[1];
    return [plugin[0], { ...options, ios: { ...options.ios, useFrameworks: "dynamic" } }];
  });
  if (androidGoogleServicesFile) {
    plugins.push([
      "expo-notifications",
      { defaultChannel: "default", icon: "./assets/images/notification-icon.png" },
    ]);
  }

  const next = {
    ...config,
    ...(androidGoogleServicesFile
      ? { android: { ...config.android, googleServicesFile: androidGoogleServicesFile } }
      : {}),
    ...(iosGoogleServicesFile
      ? {
          ios: {
            ...config.ios,
            googleServicesFile: iosGoogleServicesFile,
            entitlements: { "aps-environment": APS_ENVIRONMENT, ...config.ios?.entitlements },
          },
        }
      : {}),
    extra: {
      ...config.extra,
      androidFcm: Boolean(androidGoogleServicesFile),
      iosFcm: Boolean(iosGoogleServicesFile),
    },
    plugins,
  };
  if (!iosGoogleServicesFile) return next;
  if (!next.name || !next.slug) throw new Error("Missing Expo app name or slug");
  return withIosFirebase({ ...next, name: next.name, slug: next.slug });
};

export default configureApp;
