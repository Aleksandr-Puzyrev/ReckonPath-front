import { kindOfSlot, slotOfKind } from "./kind-slots";

describe("kind slots", () => {
  test("maps a backend kind to the client slot and back", () => {
    expect(slotOfKind("heavy")).toBe("x2");
    expect(kindOfSlot("x2")).toBe("heavy");
  });

  test("gives no slot to a bundle or an unknown kind", () => {
    expect(slotOfKind("bundle")).toBeNull();
    expect(slotOfKind("badge")).toBeNull();
  });
});
