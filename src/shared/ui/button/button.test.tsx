import { fireEvent, render, screen } from "@testing-library/react-native";

import Button from "./button";

describe("Button", () => {
  test("shows a spinner and ignores presses while loading", async () => {
    const onPress = jest.fn();
    await render(<Button label="Сохранить" isLoading onPress={onPress} />);

    const button = screen.getByRole("button", { name: "Сохранить" });
    expect(button).toBeBusy();
    await fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
  });

  test("reports a press when idle", async () => {
    const onPress = jest.fn();
    await render(<Button label="Сохранить" onPress={onPress} />);

    await fireEvent.press(screen.getByRole("button", { name: "Сохранить" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
