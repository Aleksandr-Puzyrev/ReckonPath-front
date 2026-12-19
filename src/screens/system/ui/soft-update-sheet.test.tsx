import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Linking } from "react-native";

import { i18n } from "@shared/i18n";

import SoftUpdateSheet from "./soft-update-sheet";

jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));

const STORE_URL = "https://apps.apple.com/app/id000";

const renderSheet = (onDismiss = jest.fn(), storeUrl: string | null = STORE_URL) =>
  render(<SoftUpdateSheet isOpen version="1.5.0" storeUrl={storeUrl} onDismiss={onDismiss} />);

describe("SoftUpdateSheet", () => {
  beforeEach(() => i18n.changeLanguage("ru"));

  test("shows the new version (decision 0049 #2)", async () => {
    await renderSheet();

    expect(await screen.findByText("Вышла версия 1.5.0")).toBeOnTheScreen();
    expect(screen.getByText("Рекомендуем обновить")).toBeOnTheScreen();
  });

  test("hides «Обновить» when the backend has no link for this store (decision 0049 #6)", async () => {
    await renderSheet(jest.fn(), null);

    expect(await screen.findByRole("button", { name: "Позже" })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Обновить" })).toBeNull();
  });

  test("shows the supplied download size and localized changes", async () => {
    await render(
      <SoftUpdateSheet
        isOpen
        version="1.5.0"
        storeUrl={STORE_URL}
        downloadBytes={42_000_000}
        changelog={["Эмоции в матчах"]}
        onDismiss={jest.fn()}
      />,
    );

    expect(screen.getByText(/^42\s*МБ · Рекомендуем обновить$/iu)).toBeOnTheScreen();
    expect(screen.getByText("• Эмоции в матчах")).toBeOnTheScreen();
  });

  test("«Позже» closes the sheet", async () => {
    const onDismiss = jest.fn();
    await renderSheet(onDismiss);

    await fireEvent.press(await screen.findByRole("button", { name: "Позже" }));

    expect(onDismiss).toHaveBeenCalled();
  });

  test("«Обновить» opens the store and closes the sheet", async () => {
    const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    const onDismiss = jest.fn();
    await renderSheet(onDismiss);

    await fireEvent.press(await screen.findByRole("button", { name: "Обновить" }));

    expect(openURL).toHaveBeenCalledWith(STORE_URL);
    expect(onDismiss).toHaveBeenCalled();
  });
});
