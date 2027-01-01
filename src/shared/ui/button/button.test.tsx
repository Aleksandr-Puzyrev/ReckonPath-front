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

  test("shrinks a single-line label instead of breaking the word (REL-23)", async () => {
    await render(<Button label="ПРОДОЛЖИТЬ" isSingleLine />);

    const label = screen.getByText("ПРОДОЛЖИТЬ");
    expect(label).toHaveProp("numberOfLines", 1);
    expect(label).toHaveProp("adjustsFontSizeToFit", true);
  });

  test("gives the label the whole button width (REL-12)", async () => {
    await render(<Button label="View" />);

    expect(screen.getByText("View").parent).toHaveStyle({ flexGrow: 1 });
  });

  test("keeps the label wrappers native so Android does not move the label (REL-71)", async () => {
    await render(<Button label="Save" />);

    const wrapper = screen.getByText("Save").parent;
    expect(wrapper).toHaveProp("collapsable", false);
    expect(wrapper?.parent).toHaveProp("collapsable", false);
  });

  test("reports a press when idle", async () => {
    const onPress = jest.fn();
    await render(<Button label="Сохранить" onPress={onPress} />);

    await fireEvent.press(screen.getByRole("button", { name: "Сохранить" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
