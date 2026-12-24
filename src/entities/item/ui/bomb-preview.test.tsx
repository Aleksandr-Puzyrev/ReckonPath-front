import { fireEvent, render, screen } from "@testing-library/react-native";
import { View as MockView } from "react-native";

import "@shared/i18n";

import BombPreview from "./bomb-preview";

jest.mock(
  "./animation-preview",
  () =>
    function MockAnimation({
      animation,
      loop,
      onFinish,
    }: {
      animation: { url: string };
      loop: boolean;
      onFinish: () => void;
    }) {
      return (
        <MockView
          testID={animation.url}
          accessibilityState={{ busy: loop }}
          onTouchEnd={onFinish}
        />
      );
    },
);

test("waits for a tap and stays spent after a single explosion", async () => {
  const skin = {
    bombIdle: { url: "idle", colorFilters: [] },
    dropMotion: { bomb: { url: "blast", colorFilters: [] } },
  };
  await render(<BombPreview skin={skin} fallback={<MockView testID="spent" />} />);
  expect(screen.getByTestId("idle")).toHaveProp("accessibilityState", { busy: true });
  expect(screen.queryByTestId("blast")).toBeNull();
  await fireEvent.press(screen.getByRole("button"));
  expect(screen.queryByTestId("idle")).toBeNull();
  expect(screen.getByTestId("blast")).toHaveProp("accessibilityState", { busy: false });
  await fireEvent(screen.getByTestId("blast"), "touchEnd");
  expect(screen.getByTestId("spent")).toBeOnTheScreen();
  expect(screen.queryByTestId("idle")).toBeNull();
});
