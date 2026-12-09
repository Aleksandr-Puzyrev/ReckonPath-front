import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { useAccountStore } from "@entities/session";
import { i18n } from "@shared/i18n";
import {
  incomingChallengeMock,
  mockServer,
  passMockLevels,
  setMockChallenges,
} from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import ChallengeCard from "./challenge-card";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@shared/config", () => ({
  ...jest.requireActual("@shared/config"),
  HAS_ARENA_SERVER: true,
}));
jest.mock("@shared/ws", () => ({
  arenaSocket: jest.requireActual("@shared/test-utils/mock-arena-socket").mockArenaSocket,
}));

const ARENA_LEVEL = 12;
const SECOND_MS = 1000;

const renderCard = async (isHidden = false) => {
  passMockLevels(ARENA_LEVEL);
  useAccountStore.getState().markSignedIn();
  await render(<ChallengeCard isHidden={isHidden} onToast={jest.fn()} />, {
    wrapper: createQueryWrapper(),
  });
};

describe("ChallengeCard (design 19.1, decision 0081 #7)", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  beforeEach(() =>
    setMockChallenges([
      incomingChallengeMock({
        id: "challenge-in",
        from: "mock-2",
        expiresAt: new Date(Date.now() + 48 * SECOND_MS).toISOString(),
      }),
    ]),
  );

  afterEach(async () => {
    await cleanup();
    mockServer.reset();
    useAccountStore.getState().reset();
  });

  test("shows the incoming challenge with its format and the time it waits", async () => {
    await renderCard();

    expect(await screen.findByText("Kira вызывает на дуэль")).toBeOnTheScreen();
    expect(screen.getByText(/^6×6 · ждёт 0:4\d$/)).toBeOnTheScreen();
  });

  test("goes away once declined", async () => {
    await renderCard();
    await fireEvent.press(await screen.findByTestId("challenge-decline"));

    await waitFor(() => expect(screen.queryByTestId("challenge-card")).toBeNull());
  });

  test("stays hidden where challenges are not shown", async () => {
    await renderCard(true);

    expect(screen.queryByTestId("challenge-card")).toBeNull();
  });
});
