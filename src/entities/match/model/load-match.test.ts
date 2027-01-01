import { matchViewMock } from "@shared/test-utils/api-mock";

import { fetchMatch, loadCurrentMatch } from "../api/match-queries";

import { loadMatch } from "./load-match";
import { useMatchStore } from "./match-store";

jest.mock("../api/match-queries", () => ({
  fetchMatch: jest.fn(),
  loadCurrentMatch: jest.fn(),
}));

const current = jest.mocked(loadCurrentMatch);
const byId = jest.mocked(fetchMatch);

describe("loadMatch", () => {
  beforeEach(() => {
    useMatchStore.getState().reset();
    current.mockReset();
    byId.mockReset();
  });

  test("takes the live match when it is the one asked for", async () => {
    const live = matchViewMock({ id: "m1" });
    current.mockResolvedValue(live);

    await loadMatch("m1");

    expect(useMatchStore.getState().view?.id).toBe("m1");
    expect(byId).not.toHaveBeenCalled();
  });

  test("reads a match that already ended by its id", async () => {
    current.mockResolvedValue(null);
    byId.mockResolvedValue(matchViewMock({ id: "m1", status: "done" }));

    await loadMatch("m1");

    expect(byId).toHaveBeenCalledWith("m1");
    expect(useMatchStore.getState().view?.status).toBe("done");
  });

  test("tells whether the match was loaded (REL-75)", async () => {
    current.mockResolvedValueOnce(matchViewMock({ id: "m1" }));
    expect(await loadMatch("m1")).toBe(true);

    current.mockRejectedValueOnce(new Error("offline"));
    expect(await loadMatch("m1")).toBe(false);
  });
});
