import { act, render, screen, within } from "@testing-library/react-native";
import { View } from "react-native";

import SheetToast from "./sheet-toast";
import Toast from "./toast";

describe("Toast", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test("shows the message and asks to hide it after 1.5 s", async () => {
    const onHide = jest.fn();
    await render(<Toast message={{ id: 1, text: "Сначала пройди уровень 2" }} onHide={onHide} />);
    expect(screen.getByText("Сначала пройди уровень 2")).toBeOnTheScreen();

    await act(async () => jest.advanceTimersByTime(1499));
    expect(onHide).not.toHaveBeenCalled();
    await act(async () => jest.advanceTimersByTime(1));
    expect(onHide).toHaveBeenCalledTimes(1);
  });

  test("moves into the open sheet, which covers the screen (REL-74)", async () => {
    const message = { id: 1, text: "Покупка не прошла" };
    const view = await render(
      <>
        <Toast message={message} onHide={jest.fn()} />
        <View testID="sheet">
          <SheetToast />
        </View>
      </>,
    );
    expect(within(screen.getByTestId("sheet")).getByText(message.text)).toBeOnTheScreen();
    expect(screen.getAllByText(message.text)).toHaveLength(1);

    await view.rerender(<Toast message={message} onHide={jest.fn()} />);
    expect(screen.getByText(message.text)).toBeOnTheScreen();
  });

  test("renders nothing without a message", async () => {
    await render(<Toast message={null} onHide={jest.fn()} />);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
