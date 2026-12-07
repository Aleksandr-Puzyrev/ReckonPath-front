import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { useSettingsStore } from "@entities/settings";

import { setUpNativeDelivery } from "../model/native-push";

import PushControls from "./push-controls";

jest.mock("../model/native-push", () => ({ setUpNativeDelivery: jest.fn() }));

const renderControls = async () => {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <PushControls />
    </QueryClientProvider>,
  );
};

describe("PushControls", () => {
  beforeEach(() => {
    jest.mocked(setUpNativeDelivery).mockResolvedValue("registered");
    useSettingsStore.getState().setPushDelivery(false);
  });

  test("turns delivery on from the switch row", async () => {
    await renderControls();

    await fireEvent(screen.getByTestId("push-delivery"), "valueChange", true);

    await waitFor(() => expect(useSettingsStore.getState().isPushDeliveryEnabled).toBe(true));
    expect(setUpNativeDelivery).toHaveBeenCalled();
  });
});
