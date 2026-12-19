import type * as ReactNative from "react-native";

import type * as Environment from "./env";

describe("iOS push configuration", () => {
  const originalUrl = process.env.EXPO_PUBLIC_API_URL;
  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_URL = "https://example.test/api";
  });
  afterEach(() => {
    if (originalUrl === undefined) delete process.env.EXPO_PUBLIC_API_URL;
    else process.env.EXPO_PUBLIC_API_URL = originalUrl;
  });
  test.each([
    ["NativeRNFBTurboApp", false],
    ["NativeRNFBTurboMessaging", false],
    [null, true],
  ] as const)("checks the native build with missing module %s", (missing, expected) => {
    jest.isolateModules(() => {
      const { TurboModuleRegistry } = jest.requireActual<typeof ReactNative>("react-native");
      const native = jest
        .spyOn(TurboModuleRegistry, "get")
        .mockImplementation((name) => (name === missing ? null : {}));
      jest.doMock("expo-constants", () => ({
        expoConfig: { version: "1.0.0", extra: { iosFcm: true } },
      }));
      const env = jest.requireActual<typeof Environment>("./env");
      native.mockRestore();
      expect(env.HAS_FCM).toBe(expected);
    });
  });
});
