import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { useSettingsStore } from "@entities/settings";

import { setUpNativeDelivery } from "../model/native-push";

import PushControls from "./push-controls";

jest.mock("../model/native-push", () => ({ setUpNativeDelivery: jest.fn() }));

const renderControls = async (onPermissionChange = jest.fn()) => {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <PushControls isSystemBlocked={false} onPermissionChange={onPermissionChange} />
    </QueryClientProvider>,
  );
  return onPermissionChange;
};

describe("PushControls", () => {
  beforeEach(() => {
    jest.mocked(setUpNativeDelivery).mockResolvedValue("registered");
    useSettingsStore.getState().setPushDelivery(false);
  });

  test("turns delivery on from the switch row", async () => {
    const onPermissionChange = await renderControls();

    await fireEvent(screen.getByTestId("push-delivery"), "valueChange", true);

    await waitFor(() => expect(useSettingsStore.getState().isPushDeliveryEnabled).toBe(true));
    expect(setUpNativeDelivery).toHaveBeenCalled();
    expect(onPermissionChange).toHaveBeenCalledWith(true);
  });

  test("reports a denied system permission without enabling delivery", async () => {
    jest.mocked(setUpNativeDelivery).mockResolvedValue("permissionDenied");
    const onPermissionChange = await renderControls();

    await fireEvent(screen.getByTestId("push-delivery"), "valueChange", true);

    await waitFor(() => expect(onPermissionChange).toHaveBeenCalledWith(false));
    expect(useSettingsStore.getState().isPushDeliveryEnabled).toBe(false);
  });
});
