import { getItemAsync, setItemAsync } from "expo-secure-store";

import { deleteRefreshToken, readRefreshToken, saveRefreshToken } from "./secure-session";

const secureStore = jest.requireMock<{ __reset: () => void }>("expo-secure-store");

const REFRESH_KEY = "reckon-path.refresh-token";
const RETRY_MS = 10_000;

const failWrites = (times: number) => {
  for (let write = 0; write < times; write += 1) {
    jest.mocked(setItemAsync).mockRejectedValueOnce(new Error("No space left on device"));
  }
};

beforeEach(() => jest.useFakeTimers());

afterEach(async () => {
  await deleteRefreshToken();
  secureStore.__reset();
  jest.useRealTimers();
});

describe("the refresh token on a device without free space (REL-58)", () => {
  test("is the new one even when the storage still holds the old one", async () => {
    await saveRefreshToken("r_1");
    failWrites(1);

    await saveRefreshToken("r_2");

    expect(await getItemAsync(REFRESH_KEY)).toBe("r_1");
    expect(await readRefreshToken()).toBe("r_2");
  });

  test("is written again until the storage accepts it", async () => {
    failWrites(2);
    await saveRefreshToken("r_1");

    await jest.advanceTimersByTimeAsync(RETRY_MS);
    expect(await getItemAsync(REFRESH_KEY)).toBeNull();

    await jest.advanceTimersByTimeAsync(RETRY_MS);
    expect(await getItemAsync(REFRESH_KEY)).toBe("r_1");
  });

  test("does not overwrite a newer token with the retry", async () => {
    failWrites(1);
    await saveRefreshToken("r_1");
    await saveRefreshToken("r_2");

    await jest.advanceTimersByTimeAsync(RETRY_MS);

    expect(await getItemAsync(REFRESH_KEY)).toBe("r_2");
  });

  test("does not come back after signing out", async () => {
    failWrites(1);
    await saveRefreshToken("r_1");

    await deleteRefreshToken();
    await jest.advanceTimersByTimeAsync(RETRY_MS);

    expect(await readRefreshToken()).toBeNull();
    expect(await getItemAsync(REFRESH_KEY)).toBeNull();
  });
});
