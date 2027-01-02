import { fireEvent, render, screen } from "@testing-library/react-native";
import { Platform } from "react-native";

import { ScreenFocusContext } from "../screen-focus";

import Dialog from "./dialog";

const onCancel = jest.fn();

const dialog = (isFocused: boolean, isOpen = true) => (
  <ScreenFocusContext value={isFocused}>
    <Dialog
      isOpen={isOpen}
      title="Start over?"
      onCancel={onCancel}
      actions={[{ label: "Cancel", variant: "secondary", onPress: onCancel }]}
    />
  </ScreenFocusContext>
);

describe.each(["ios", "android"] as const)("Dialog on %s", (os) => {
  beforeEach(() => {
    jest.replaceProperty(Platform, "OS", os);
    onCancel.mockClear();
  });

  afterEach(() => jest.restoreAllMocks());

  test("hides under another screen without cancelling and returns with its screen (REL-51)", async () => {
    const view = await render(dialog(true));
    expect(screen.getByText("Start over?")).toBeOnTheScreen();

    await view.rerender(dialog(false));
    expect(screen.queryByText("Start over?")).toBeNull();
    expect(onCancel).not.toHaveBeenCalled();

    await view.rerender(dialog(true));
    await fireEvent.press(screen.getByText("Cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test("shows nothing while closed", async () => {
    await render(dialog(true, false));
    expect(screen.queryByText("Start over?")).toBeNull();
  });
});

describe("Dialog", () => {
  afterEach(() => jest.restoreAllMocks());

  test.each<[string[], "row" | "column-reverse"]>([
    [["Cancel", "Save"], "row"],
    [["Cancel", "Don't save", "Save"], "column-reverse"],
  ])("lays out the actions %j as %s (REL-85)", async (labels, flexDirection) => {
    await render(
      <Dialog
        isOpen
        title="Save changes?"
        onCancel={onCancel}
        actions={labels.map((label) => ({ label, variant: "secondary", onPress: onCancel }))}
      />,
    );
    expect(screen.getByTestId("dialog-actions")).toHaveStyle({ flexDirection });
  });

  test("does not use the system modal on iOS, which freezes a screen it is reopened on (REL-52)", async () => {
    jest.replaceProperty(Platform, "OS", "ios");
    await render(dialog(true));
    expect(screen.container.queryAll((node) => node.type === "Modal")).toHaveLength(0);
    expect(screen.container.queryAll((node) => node.type === "RNSFullWindowOverlay")).toHaveLength(
      1,
    );
  });
});
