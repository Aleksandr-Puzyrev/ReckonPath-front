import { fireEvent, render, screen } from "@testing-library/react-native";

import PillTabs from "./pill-tabs";

const OPTIONS = [
  { value: "all", label: "All" },
  { value: "friends", label: "Friends" },
] as const;

describe("PillTabs", () => {
  test("marks the chosen pill and reports a new choice", async () => {
    const onChange = jest.fn();
    await render(<PillTabs testID="scope" options={OPTIONS} value="all" onChange={onChange} />);

    expect(screen.getByTestId("scope-all")).toBeSelected();
    await fireEvent.press(screen.getByTestId("scope-friends"));

    expect(onChange).toHaveBeenCalledWith("friends");
  });
});
