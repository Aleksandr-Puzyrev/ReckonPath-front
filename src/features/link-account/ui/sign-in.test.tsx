import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { useAccountStore, useSessionStore } from "@entities/session";
import { i18n } from "@shared/i18n";
import { mockServer } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import SignIn from "./sign-in";

const secureStore = jest.requireMock<{ __reset: () => void }>("expo-secure-store");

const callbacks = () => ({
  onBack: jest.fn(),
  onSignedIn: jest.fn(),
  onNeedsCode: jest.fn(),
  onForgot: jest.fn(),
  onSignUp: jest.fn(),
  onError: jest.fn(),
});

const renderSignIn = async (handlers: ReturnType<typeof callbacks>) => {
  await render(<SignIn {...handlers} />, { wrapper: createQueryWrapper() });
};

const signIn = async (password: string) => {
  await fireEvent.changeText(screen.getByTestId("sign-in-email"), "nova@mail.ru");
  await fireEvent.changeText(screen.getByTestId("sign-in-password"), password);
  await act(async () => fireEvent.press(screen.getByTestId("sign-in-submit")));
};

describe("SignIn", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  // Before each test, not after: the mounted form listens to the stores (до каждого теста, а не после: смонтированная форма слушает сторы).
  beforeEach(() => {
    useSessionStore.getState().reset();
    useAccountStore.getState().reset();
  });

  afterEach(() => {
    mockServer.reset();
    secureStore.__reset();
  });

  test("uses the email and password labels as placeholders", async () => {
    await renderSignIn(callbacks());

    expect(screen.getByPlaceholderText("E-mail")).toHaveAccessibleName("E-mail");
    expect(screen.getByPlaceholderText("Пароль")).toHaveAccessibleName("Пароль");
  });

  test("shows the field errors on an empty submit", async () => {
    await renderSignIn(callbacks());

    await act(async () => fireEvent.press(screen.getByTestId("sign-in-submit")));

    expect(screen.getByText("Проверь e-mail")).toBeOnTheScreen();
    expect(screen.getByText("Пароль — минимум 6 символов")).toBeOnTheScreen();
  });

  test("shows a wrong login or password under the password field", async () => {
    await renderSignIn(callbacks());

    await signIn("000000");

    expect(await screen.findByText("Неверный логин или пароль")).toBeOnTheScreen();
  });

  test("signs in with the right password", async () => {
    const handlers = callbacks();
    await renderSignIn(handlers);

    await signIn("Signal2026");

    expect(handlers.onSignedIn).toHaveBeenCalled();
  });

  test("asks for an e-mail, not a nickname (decision 0050 #3)", async () => {
    await renderSignIn(callbacks());

    expect(screen.getByText("E-mail")).toBeOnTheScreen();
  });

  test("leads to the password recovery with the typed e-mail (decision 0053 #9)", async () => {
    const handlers = callbacks();
    await renderSignIn(handlers);
    await fireEvent.changeText(screen.getByTestId("sign-in-email"), "nova@mail.ru");

    await fireEvent.press(screen.getByText("Забыли пароль?"));

    expect(handlers.onForgot).toHaveBeenCalledWith("nova@mail.ru");
  });
});
