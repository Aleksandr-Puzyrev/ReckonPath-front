import { render } from "@testing-library/react-native";
import { BackHandler } from "react-native";

import { ScreenFocusContext } from "./screen-focus-context";
import { useHardwareBack } from "./use-hardware-back";

const onBack = jest.fn(() => true);

const Probe = () => {
  useHardwareBack(onBack);
  return null;
};

const probe = (isFocused: boolean) => (
  <ScreenFocusContext value={isFocused}>
    <Probe />
  </ScreenFocusContext>
);

describe("useHardwareBack", () => {
  afterEach(() => jest.restoreAllMocks());

  test("leaves Back to the covering screen and keeps its place among the listeners (REL-53)", async () => {
    const remove = jest.fn();
    const listen = jest.spyOn(BackHandler, "addEventListener").mockReturnValue({ remove });
    const view = await render(probe(true));
    const press = () => listen.mock.calls[0]?.[1]({ type: "hardwareBackPress", timeStamp: 0 });
    expect(press()).toBe(true);

    await view.rerender(probe(false));
    expect(press()).toBe(false);
    expect(onBack).toHaveBeenCalledTimes(1);

    await view.rerender(probe(true));
    expect(press()).toBe(true);
    expect(listen).toHaveBeenCalledTimes(1);

    await view.unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
