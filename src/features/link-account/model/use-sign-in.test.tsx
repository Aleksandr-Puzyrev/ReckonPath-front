import { act, renderHook, waitFor } from "@testing-library/react-native";
import { getItemAsync } from "expo-secure-store";
import { http, HttpResponse } from "msw/http";

import { useAccountStore, useSessionStore } from "@entities/session";
import { MOCK_WRONG_PASSWORD } from "@shared/api/mocks/auth-handlers";
import { keyValueStorage } from "@shared/storage";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import { useSignIn } from "./use-sign-in";

const secureStore = jest.requireMock<{ __reset: () => void }>("expo-secure-store");

const CREDENTIALS = { email: "nova@mail.ru", password: "Signal2026" };
const LEGACY_PROGRESS = JSON.stringify({
  state: { best: { "c-1": { stars: 3, moves: 5 } } },
  version: 1,
});

const callbacks = () => ({
  onSignedIn: jest.fn(),
  onWrongCredentials: jest.fn(),
  onNeedsCode: jest.fn(),
  onError: jest.fn(),
});

const renderSignIn = (handlers: ReturnType<typeof callbacks>) =>
  renderHook(() => useSignIn(handlers), { wrapper: createQueryWrapper() });

afterEach(() => {
  keyValueStorage.removeItem("progress");
  mockServer.reset();
  secureStore.__reset();
  useSessionStore.getState().reset();
  useAccountStore.getState().reset();
});

describe("useSignIn", () => {
  test("opens the account's session", async () => {
    const handlers = callbacks();
    const { result } = await renderSignIn(handlers);

    await act(async () => result.current.submit(CREDENTIALS));

    await waitFor(() => expect(handlers.onSignedIn).toHaveBeenCalled());
    expect(useAccountStore.getState().hasLogin).toBe(true);
    expect(await getItemAsync("reckon-path.refresh-token")).toBe("r_1");
  });

  test("puts wrong credentials under the password field", async () => {
    const handlers = callbacks();
    const { result } = await renderSignIn(handlers);

    await act(async () => result.current.submit({ ...CREDENTIALS, password: MOCK_WRONG_PASSWORD }));

    await waitFor(() =>
      expect(handlers.onWrongCredentials).toHaveBeenCalledWith("errors.invalid_credentials"),
    );
    expect(useAccountStore.getState().hasLogin).toBe(false);
  });

  test.each([true, false])(
    "stages the saved account before resolving the conflict (load: %s)",
    async (load) => {
      keyValueStorage.setItem("progress", LEGACY_PROGRESS);
      let progressAuthorization: string | null = null;
      let logoutAuthorization: string | null = null;
      mockServer.use(
        http.get(mockUrl("/me/progress"), ({ request }) => {
          progressAuthorization = request.headers.get("Authorization");
          return HttpResponse.json({ accountId: "saved", level: 31, levelsDone: 44, stars: 121 });
        }),
        http.post(mockUrl("/auth/logout"), ({ request }) => {
          logoutAuthorization = request.headers.get("Authorization");
          return new HttpResponse(null, { status: 204 });
        }),
      );
      const handlers = callbacks();
      const { result } = await renderSignIn(handlers);

      await act(async () => result.current.submit(CREDENTIALS));
      await waitFor(() => expect(result.current.conflict?.saved.stars).toBe(121));
      expect(progressAuthorization).toBe("Bearer a_1");
      expect(useAccountStore.getState().hasLogin).toBe(false);
      expect(await getItemAsync("reckon-path.refresh-token")).toBeNull();

      if (load) {
        await act(async () => result.current.accept());
        await waitFor(() => expect(handlers.onSignedIn).toHaveBeenCalled());
        expect(keyValueStorage.getItem("progress")).toBeNull();
        expect(await getItemAsync("reckon-path.refresh-token")).toBe("r_1");
      } else {
        await act(async () => result.current.cancel());
        await waitFor(() => expect(result.current.conflict).toBeNull());
        expect(logoutAuthorization).toBe(progressAuthorization);
        expect(keyValueStorage.getItem("progress")).toBe(LEGACY_PROGRESS);
        expect(handlers.onSignedIn).not.toHaveBeenCalled();
      }
    },
  );

  test("sends a new code for an unconfirmed e-mail (decision 0050 #2)", async () => {
    const handlers = callbacks();
    mockServer.use(
      http.post(mockUrl("/auth/login"), () =>
        HttpResponse.json({ error: { code: "email_not_verified" } }, { status: 403 }),
      ),
    );
    const { result } = await renderSignIn(handlers);

    await act(async () => result.current.submit(CREDENTIALS));

    await waitFor(() => expect(handlers.onNeedsCode).toHaveBeenCalledWith(CREDENTIALS.email, 60));
  });

  test("shows other failures as a toast", async () => {
    const handlers = callbacks();
    mockServer.use(
      http.post(mockUrl("/auth/login"), () =>
        HttpResponse.json({ error: { code: "too_many_requests" } }, { status: 429 }),
      ),
    );
    const { result } = await renderSignIn(handlers);

    await act(async () => result.current.submit(CREDENTIALS));

    await waitFor(() => expect(handlers.onError).toHaveBeenCalledWith("errors.too_many_requests"));
  });
});
