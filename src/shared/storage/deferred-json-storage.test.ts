import { deferredJSONStorage } from "./deferred-json-storage";

describe("deferredJSONStorage", () => {
  test("skips writes while deferred and reads back the last written state", () => {
    let isDeferred = false;
    const storage = deferredJSONStorage<{ count: number }>(() => isDeferred);
    storage.setItem("deferred-test", { state: { count: 1 }, version: 0 });

    isDeferred = true;
    storage.setItem("deferred-test", { state: { count: 2 }, version: 0 });

    expect(storage.getItem("deferred-test")).toEqual({ state: { count: 1 }, version: 0 });
  });

  test("reads nothing for a missing key", () => {
    expect(deferredJSONStorage(() => false).getItem("deferred-missing")).toBeNull();
  });
});
