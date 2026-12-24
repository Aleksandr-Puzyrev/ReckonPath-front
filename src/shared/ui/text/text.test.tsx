import { act, render, screen } from "@testing-library/react-native";
import { Dimensions } from "react-native";

import Text from "./text";

describe("Text", () => {
  test("is measured again after the system text size changes (REL-23)", async () => {
    await render(<Text>Сигнал найден</Text>);
    const before = screen.getByText("Сигнал найден");
    const window = Dimensions.get("window");

    await act(async () => {
      Dimensions.set({ window: { ...window, fontScale: window.fontScale + 0.3 } });
    });

    expect(screen.getByText("Сигнал найден")).not.toBe(before);
  });
});
