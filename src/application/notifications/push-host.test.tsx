import { act, render } from "@testing-library/react-native";

import PushHost from "./push-host";

const mockPush = jest.fn();
const mockUnsubscribe = jest.fn();
const mockSubscribe = jest.fn(
  (_receive: (data: unknown, id?: string) => boolean) => mockUnsubscribe,
);

jest.mock("expo-router", () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
  usePathname: () => "/profile",
  useRootNavigationState: () => ({ key: "root" }),
}));

jest.mock("@features/push-delivery", () => ({
  usePushRegistration: () => undefined,
  subscribeNativeNotificationOpens: (receive: (data: unknown, id?: string) => boolean) =>
    mockSubscribe(receive),
}));

test("opens Daily only for daily notification taps and handles a duplicate once", async () => {
  const view = await render(<PushHost />);
  const receive = mockSubscribe.mock.calls[0]?.[0];
  expect(receive).toBeDefined();

  await act(async () => {
    receive?.({ type: "invite", screen: "daily" }, "invite");
    receive?.({ type: "streak_warning", screen: "daily" }, "reminder");
    receive?.({ type: "streak_warning", screen: "daily" }, "reminder");
  });

  expect(mockPush).toHaveBeenCalledTimes(1);
  expect(mockPush).toHaveBeenCalledWith("/daily");
  await view.unmount();
  expect(mockUnsubscribe).toHaveBeenCalled();
});
