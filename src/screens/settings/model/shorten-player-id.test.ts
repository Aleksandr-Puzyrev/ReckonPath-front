import { shortenPlayerId } from "./shorten-player-id";

describe("shortenPlayerId", () => {
  test("keeps the start and the end of a long ID (REL-15)", () => {
    expect(shortenPlayerId("8f14e45f-ceea-467a-9575-0a7cc3e9b2a1")).toBe("8f14e45f…e9b2a1");
  });

  test("leaves a short ID as it is", () => {
    expect(shortenPlayerId("RP-48210-7F")).toBe("RP-48210-7F");
  });
});
