import { act, render, screen } from "@testing-library/react-native";
import { BackHandler, Text } from "react-native";
import { UnistylesRuntime } from "react-native-unistyles";

import Sheet from "./sheet";
import type * as ModalMock from "./test-utils/bottom-sheet-mock";

jest.mock("@gorhom/bottom-sheet", () => jest.requireActual("./test-utils/bottom-sheet-mock"));

const userDismiss = jest.requireActual("./test-utils/bottom-sheet-mock")
  .dismissByUser as () => void;

describe("Sheet", () => {
  test.each([true, false])(
    "honours the last open request while a dismiss is pending (%s)",
    async (reopen) => {
      const modal = jest.requireActual<typeof ModalMock>("./test-utils/bottom-sheet-mock");
      modal.present.mockClear();
      modal.dismiss.mockImplementationOnce(() => undefined);
      const onDismiss = jest.fn();
      const sheet = (open: boolean) => (
        <Sheet isOpen={open} onDismiss={onDismiss}>
          {null}
        </Sheet>
      );
      const view = await render(sheet(true));
      await view.rerender(sheet(false));
      await view.rerender(sheet(true));
      if (!reopen) await view.rerender(sheet(false));
      expect(modal.present).toHaveBeenCalledTimes(1);
      await act(async () => userDismiss());
      expect(modal.present).toHaveBeenCalledTimes(reopen ? 2 : 1);
      expect(onDismiss).not.toHaveBeenCalled();
    },
  );

  test("does not report a close requested by its parent", async () => {
    const onDismiss = jest.fn();
    const view = await render(
      <Sheet isOpen onDismiss={onDismiss}>
        {null}
      </Sheet>,
    );
    await view.rerender(
      <Sheet isOpen={false} onDismiss={onDismiss}>
        {null}
      </Sheet>,
    );
    expect(onDismiss).not.toHaveBeenCalled();
  });

  test("does not report the close caused by leaving the screen", async () => {
    const onDismiss = jest.fn();
    const view = await render(
      <Sheet isOpen onDismiss={onDismiss}>
        {null}
      </Sheet>,
    );
    await view.unmount();
    await act(async () => userDismiss());
    expect(onDismiss).not.toHaveBeenCalled();
  });

  test("stops below the status bar when the content is tall", async () => {
    const modal = jest.requireActual<typeof ModalMock>("./test-utils/bottom-sheet-mock");
    await render(
      <Sheet isOpen onDismiss={jest.fn()}>
        {null}
      </Sheet>,
    );
    expect(modal.lastTopInset()).toBe(UnistylesRuntime.insets.top);
  });

  test("reports a close by the user", async () => {
    const onDismiss = jest.fn();
    await render(
      <Sheet isOpen onDismiss={onDismiss}>
        {null}
      </Sheet>,
    );
    await act(async () => userDismiss());
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  test("closes on Android Back when it can be dismissed", async () => {
    const listen = jest.spyOn(BackHandler, "addEventListener");
    const onDismiss = jest.fn();
    await render(
      <Sheet isOpen onDismiss={onDismiss}>
        {null}
      </Sheet>,
    );
    const handler = listen.mock.calls.at(-1)?.[1];
    expect(handler?.({ type: "hardwareBackPress", timeStamp: 0 })).toBe(true);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    listen.mockRestore();
  });

  test("renders a scrollable sheet's content", async () => {
    await render(
      <Sheet isOpen isScrollable onDismiss={jest.fn()}>
        <Text>content</Text>
      </Sheet>,
    );

    expect(screen.getByText("content")).toBeOnTheScreen();
  });
});
