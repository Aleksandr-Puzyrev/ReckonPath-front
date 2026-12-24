import { render, screen } from "@testing-library/react-native";

import { i18n } from "@shared/i18n";

import AboutGroup from "./about-group";

const LONG_ID = "8f14e45f-ceea-467a-9575-0a7cc3e9b2a1";

describe("AboutGroup", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("shares the row with the label and shows a shortened player ID (REL-15)", async () => {
    await render(
      <AboutGroup
        versionLabel="1.0.0"
        playerId={LONG_ID}
        onCopyId={jest.fn()}
        onRate={jest.fn()}
      />,
    );

    const id = screen.getByText("8f14e45f…e9b2a1");
    expect(id.parent).toHaveStyle({ flex: 1 });
    expect(screen.getByText("ID игрока")).toBeOnTheScreen();
  });
});
