import { render, screen } from "@testing-library/react-native";

import type * as Competition from "@entities/competition";
import { i18n } from "@shared/i18n";

import LiveEventBanner from "./live-event-banner";

const mockUseEvents = jest.fn();

jest.mock("@entities/competition", () => ({
  ...jest.requireActual<typeof Competition>("@entities/competition"),
  useEvents: () => mockUseEvents() as unknown,
}));

const NOW = Date.parse("2026-12-27T12:00:00Z");

const RUNNING = {
  id: "1",
  code: "WINTERAA",
  title: "Winter reconnaissance",
  description: "",
  status: "running",
  startsAt: "2026-12-20T00:00:00Z",
  endsAt: "2026-12-30T12:00:00Z",
};

const banner = () => <LiveEventBanner onOpen={jest.fn()} onAll={jest.fn()} />;

describe("LiveEventBanner", () => {
  beforeEach(async () => {
    jest.useFakeTimers({ now: NOW });
    await i18n.changeLanguage("en");
  });

  afterEach(() => jest.useRealTimers());

  test("mounts a new banner when the events load instead of restyling the link (REL-48)", async () => {
    mockUseEvents.mockReturnValue({ data: undefined });
    const { rerender } = await render(banner());
    const link = screen.getByTestId("home-events");

    mockUseEvents.mockReturnValue({ data: { pages: [[RUNNING]] } });
    await rerender(banner());

    expect(screen.getByText("Winter reconnaissance")).toBeOnTheScreen();
    expect(screen.getByTestId("home-event")).not.toBe(link);
  });
});
