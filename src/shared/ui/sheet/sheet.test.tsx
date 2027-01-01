import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { BackHandler, Text } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";
import { UnistylesRuntime } from "react-native-unistyles";

import { ScreenFocusContext } from "../screen-focus";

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

  test("waits for the opening to finish before closing, so it can open again (REL-49)", async () => {
    const modal = jest.requireActual<typeof ModalMock>("./test-utils/bottom-sheet-mock");
    modal.present.mockClear();
    modal.dismiss.mockClear();
    modal.present.mockImplementationOnce(() => undefined);
    const onDismiss = jest.fn();
    const sheet = (open: boolean) => (
      <Sheet isOpen={open} onDismiss={onDismiss}>
        {null}
      </Sheet>
    );
    const view = await render(sheet(true));
    await view.rerender(sheet(false));
    expect(modal.dismiss).not.toHaveBeenCalled();
    await act(async () => modal.finishOpening());
    expect(modal.dismiss).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();
    await view.rerender(sheet(true));
    expect(modal.present).toHaveBeenCalledTimes(2);
  });

  test("stays open when it is asked to close and open again while opening", async () => {
    const modal = jest.requireActual<typeof ModalMock>("./test-utils/bottom-sheet-mock");
    modal.present.mockClear();
    modal.dismiss.mockClear();
    modal.present.mockImplementationOnce(() => undefined);
    const sheet = (open: boolean) => (
      <Sheet isOpen={open} onDismiss={jest.fn()}>
        {null}
      </Sheet>
    );
    const view = await render(sheet(true));
    await view.rerender(sheet(false));
    await view.rerender(sheet(true));
    await act(async () => modal.finishOpening());
    expect(modal.present).toHaveBeenCalledTimes(1);
    expect(modal.dismiss).not.toHaveBeenCalled();
  });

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

  describe("when another screen covers its screen", () => {
    const modal = jest.requireActual<typeof ModalMock>("./test-utils/bottom-sheet-mock");
    const onDismiss = jest.fn();
    const sheet = (isFocused: boolean, isOpen = true) => (
      <ScreenFocusContext value={isFocused}>
        <Sheet isOpen={isOpen} onDismiss={onDismiss}>
          {null}
        </Sheet>
      </ScreenFocusContext>
    );

    beforeEach(() => {
      modal.present.mockClear();
      modal.dismiss.mockClear();
      onDismiss.mockClear();
    });

    test("hides without reporting a close and returns with the screen", async () => {
      const view = await render(sheet(true));
      await view.rerender(sheet(false));
      expect(modal.dismiss).toHaveBeenCalledTimes(1);
      expect(onDismiss).not.toHaveBeenCalled();
      await view.rerender(sheet(true));
      expect(modal.present).toHaveBeenCalledTimes(2);
    });

    test("waits for the screen when opened while covered", async () => {
      const view = await render(sheet(false));
      expect(modal.present).not.toHaveBeenCalled();
      await view.rerender(sheet(true));
      expect(modal.present).toHaveBeenCalledTimes(1);
    });

    test("stays closed when its parent closed it while covered", async () => {
      const view = await render(sheet(true));
      await view.rerender(sheet(false));
      await view.rerender(sheet(false, false));
      await view.rerender(sheet(true, false));
      expect(modal.present).toHaveBeenCalledTimes(1);
    });

    test("leaves Android Back to the covering screen", async () => {
      const remove = jest.fn();
      const listen = jest.spyOn(BackHandler, "addEventListener").mockReturnValue({ remove });
      const view = await render(sheet(true));
      await view.rerender(sheet(false));
      expect(remove).toHaveBeenCalledTimes(1);
      expect(listen).toHaveBeenCalledTimes(1);
      listen.mockRestore();
    });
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

  test("leaves room to scroll when it cannot rise above the keyboard (REL-73)", async () => {
    jest.mocked(useKeyboardState).mockReturnValue(300);
    jest.replaceProperty(UnistylesRuntime.screen, "height", 800);
    await render(
      <Sheet isOpen isScrollable onDismiss={jest.fn()}>
        <Text>content</Text>
      </Sheet>,
    );
    const layoutContent = (height: number) =>
      fireEvent(screen.getByText("content"), "layout", { nativeEvent: { layout: { height } } });

    await layoutContent(200);
    expect(screen.getByTestId("sheet-keyboard-room")).toHaveStyle({ height: 0 });
    await layoutContent(5000);
    expect(screen.getByTestId("sheet-keyboard-room")).toHaveStyle({ height: 300 });
  });
});
