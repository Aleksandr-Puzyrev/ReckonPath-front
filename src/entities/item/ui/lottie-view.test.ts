import { UIManager } from "react-native";

import type * as LottieViewModule from "./lottie-view";

const loadLottieView = () => {
  let view: unknown;
  jest.isolateModules(() => {
    view = jest.requireActual<typeof LottieViewModule>("./lottie-view").LottieView;
  });
  return view;
};

describe("LottieView", () => {
  afterEach(() => jest.restoreAllMocks());

  test("falls back to the static preview when the native view is not registered", () => {
    jest.spyOn(UIManager, "hasViewManagerConfig").mockReturnValue(false);

    expect(loadLottieView()).toBeNull();
  });

  test("uses Lottie when the native view is registered", () => {
    jest.spyOn(UIManager, "hasViewManagerConfig").mockReturnValue(true);

    expect(loadLottieView()).not.toBeNull();
  });
});
