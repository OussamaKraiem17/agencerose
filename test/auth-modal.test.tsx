import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthModal } from "@/components/auth/auth-modal";
import { useApp } from "@/context/app-context";
import { getCurrentUser, loginUser, registerUser } from "@/lib/api";
import { toast } from "sonner";
import { renderWithRouter } from "./support/render";

vi.mock("@/context/app-context", () => ({ useApp: vi.fn() }));
vi.mock("@/lib/api", () => ({
  getCurrentUser: vi.fn(),
  loginUser: vi.fn(),
  registerUser: vi.fn(),
}));
vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

const mockedUseApp = vi.mocked(useApp);
const mockedLogin = vi.mocked(loginUser);
const mockedRegister = vi.mocked(registerUser);
const mockedGetCurrentUser = vi.mocked(getCurrentUser);

describe("authentication forms", () => {
  beforeEach(() => {
    mockedUseApp.mockReturnValue({
      authOpen: true,
      authMode: "login",
      closeAuth: vi.fn(),
      openAuth: vi.fn(),
      signIn: vi.fn(),
    } as never);
  });

  it("shows validation errors before sending an invalid login", async () => {
    const user = userEvent.setup();
    renderWithRouter(<AuthModal />);

    await user.type(await screen.findByLabelText("Adresse email"), "email-invalide");
    await user.type(screen.getByLabelText("Mot de passe"), "court");
    const submit = screen.getByRole("button", { name: "Se connecter" });
    fireEvent.submit(submit.closest("form")!);

    expect(await screen.findByText("Adresse email invalide")).toBeInTheDocument();
    expect(screen.getByText("8 caractères minimum")).toBeInTheDocument();
    expect(mockedLogin).not.toHaveBeenCalled();
  });

  it("displays the backend login error without signing the user in", async () => {
    const user = userEvent.setup();
    mockedLogin.mockRejectedValue(new Error("Identifiants invalides"));
    renderWithRouter(<AuthModal />);

    await user.type(await screen.findByLabelText("Adresse email"), "user@example.com");
    await user.type(screen.getByLabelText("Mot de passe"), "Password1");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Identifiants invalides"));
    expect(getCurrentUser).not.toHaveBeenCalled();
    expect(registerUser).not.toHaveBeenCalled();
    expect(mockedUseApp.mock.results[0]?.value.signIn).not.toHaveBeenCalled();
  });

  it("registers, logs in and creates the visible user session", async () => {
    const signIn = vi.fn();
    mockedUseApp.mockReturnValue({
      authOpen: true,
      authMode: "register",
      closeAuth: vi.fn(),
      openAuth: vi.fn(),
      signIn,
    } as never);
    mockedRegister.mockResolvedValue({ id: "user-1" } as never);
    mockedLogin.mockResolvedValue({ accessToken: "access-token" });
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      firstName: "Sarah",
      lastName: "Mbala",
      email: "sarah@example.com",
      preferredLanguage: "fr",
      preferredCurrency: "USD",
      consentMarketing: false,
      consentWhatsapp: false,
      roles: [],
    });
    const user = userEvent.setup();
    renderWithRouter(<AuthModal />);

    await user.type(await screen.findByLabelText("Nom complet"), "Sarah Mbala");
    await user.type(screen.getByLabelText("Adresse email"), "sarah@example.com");
    await user.type(screen.getByLabelText("Mot de passe"), "Password1");
    await user.type(screen.getByLabelText("Confirmation"), "Password1");
    await user.click(screen.getByRole("button", { name: "Créer mon compte" }));

    await vi.waitFor(() =>
      expect(mockedRegister).toHaveBeenCalledWith({
        firstName: "Sarah",
        lastName: "Mbala",
        email: "sarah@example.com",
        password: "Password1",
      }),
    );
    expect(mockedLogin).toHaveBeenCalledWith({
      email: "sarah@example.com",
      password: "Password1",
    });
    expect(signIn).toHaveBeenCalledWith(expect.objectContaining({ email: "sarah@example.com" }));
  });
});
