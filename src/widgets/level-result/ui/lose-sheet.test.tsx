import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import type * as ReactNative from "react-native";

import LoseSheet from "./lose-sheet";

jest.mock("@shared/ui/sheet", () => {
  const { View } = jest.requireActual<typeof ReactNative>("react-native");
  return {
    Sheet: ({ isFullWindow, children }: { isFullWindow?: boolean; children: ReactNode }) => (
      <View testID={isFullWindow ? "full-window-sheet" : "sheet"}>{children}</View>
    ),
  };
});

describe("LoseSheet", () => {
  test("opens above the full-screen game on iOS (REL-22)", async () => {
    await render(
      <LoseSheet
        isOpen
        isBombLoss={false}
        found={1}
        total={2}
        continueOptions={null}
        onRestart={jest.fn()}
        onDecline={jest.fn()}
        onExit={jest.fn()}
      />,
    );

    expect(screen.getByTestId("full-window-sheet")).toBeOnTheScreen();
  });
});
