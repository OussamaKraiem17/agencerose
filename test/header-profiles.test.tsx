import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Header } from "@/components/layout/header";
import { useApp } from "@/context/app-context";
import { submitAgencyRequest, submitPromoterRequest } from "@/lib/api";
import { toast } from "sonner";
import { renderWithRouter } from "./support/render";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  useNavigate: () => navigate,
}));
vi.mock("@/context/app-context", () => ({ useApp: vi.fn() }));
vi.mock("@/context/theme-context", () => ({
  useTheme: () => ({ theme: "light", toggleTheme: vi.fn() }),
}));
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  submitAgencyRequest: vi.fn(),
  submitPromoterRequest: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

async function openMenu(mobile = false) {
  renderWithRouter(<Header solid />, "/contact", undefined, "/contact");
  if (mobile) {
    const buttons = await screen.findAllByRole("button", { name: "Menu", exact: true });
    await userEvent.click(buttons.find((button) => button.getAttribute("aria-haspopup") === "dialog")!);
    const navigation = screen.getByRole("navigation", { name: "Navigation mobile" });
    await userEvent.click(within(navigation).getByRole("button", { name: "QUI ÊTES-VOUS ?" }));
    return within(navigation);
  }
  const navigation = await screen.findByRole("navigation", { name: "Navigation principale" });
  await userEvent.hover(within(navigation).getByRole("button", { name: "QUI ÊTES-VOUS ?" }));
  return within(navigation);
}

describe("Header profile menu", () => {
  beforeEach(() => {
    vi.mocked(useApp).mockReturnValue({
      user: {
        name: "Sarah Mbala",
        email: "sarah@example.com",
        initials: "SM",
        isInternal: false,
        isAgencyMember: false,
      },
      favorites: [],
      requireAuth: (action: () => void) => action(),
      openAuth: vi.fn(),
      signOut: vi.fn(),
    } as never);
  });

  it.each([false, true])("sends owners to the new listing flow (mobile: %s)", async (mobile) => {
    const menu = await openMenu(mobile);
    await userEvent.click(menu.getByRole("button", { name: "Propriétaire" }));
    expect(navigate).toHaveBeenCalledWith({
      to: "/deposer-une-annonce",
      search: { propertyId: undefined, mode: "new" },
    });
    expect(screen.queryByRole("button", { name: "Propriétaire" })).not.toBeInTheDocument();
  });

  it.each([false, true])("opens the agency form from another page (mobile: %s)", async (mobile) => {
    const menu = await openMenu(mobile);
    await userEvent.click(menu.getByRole("button", { name: "Agence", exact: true }));
    expect(
      await screen.findByRole("dialog", { name: "Devenir agence partenaire" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/E-mail professionnel/)).toHaveValue("sarah@example.com");
  });

  it.each([false, true])("opens the existing promoter form (mobile: %s)", async (mobile) => {
    const menu = await openMenu(mobile);
    await userEvent.click(menu.getByRole("button", { name: "Promoteur", exact: true }));
    expect(
      await screen.findByRole("dialog", { name: "Demander le badge Promoteur" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Représentant légal/)).toHaveValue("Sarah Mbala");
    expect(submitPromoterRequest).not.toHaveBeenCalled();
  });

  it("keeps authentication required for visitors", async () => {
    const requireAuth = vi.fn();
    vi.mocked(useApp).mockReturnValue({ user: null, favorites: [], requireAuth } as never);
    const menu = await openMenu();
    await userEvent.click(menu.getByRole("button", { name: "Agence", exact: true }));
    expect(requireAuth).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(submitAgencyRequest).not.toHaveBeenCalled();
  });

  it("submits agency details and keeps the form open when the request fails", async () => {
    vi.mocked(submitAgencyRequest).mockRejectedValue(new Error("Veuillez réessayer"));
    const menu = await openMenu();
    await userEvent.click(menu.getByRole("button", { name: "Agence", exact: true }));
    const dialog = await screen.findByRole("dialog", { name: "Devenir agence partenaire" });
    for (const [label, value] of [
      [/Nom de l’agence/, "Agence Test"],
      [/RCCM/, "RCCM-123"],
      [/Téléphone professionnel/, "+243812345678"],
      [/Adresse de l’agence/, "12 Avenue Test, Kinshasa"],
      [/Villes et zones/, "Gombe, Limete"],
      [/Présentez votre agence/, "Une agence immobilière établie à Kinshasa."],
    ] as const) {
      fireEvent.change(within(dialog).getByLabelText(label), { target: { value } });
    }
    await userEvent.click(within(dialog).getByRole("button", { name: "Envoyer ma demande" }));
    expect(submitAgencyRequest).toHaveBeenCalledWith({
      name: "Agence Test",
      rccm: "RCCM-123",
      publicPhone: "+243812345678",
      publicEmail: "sarah@example.com",
      address: "12 Avenue Test, Kinshasa",
      zones: ["Gombe", "Limete"],
      description: "Une agence immobilière établie à Kinshasa.",
    });
    expect(toast.error).toHaveBeenCalledWith("Veuillez réessayer");
    expect(dialog).toBeInTheDocument();
    vi.mocked(submitAgencyRequest).mockResolvedValue({
      id: "agency-1",
      name: "Agence Test",
      partnershipStatus: "PENDING",
    });
    await userEvent.click(within(dialog).getByRole("button", { name: "Envoyer ma demande" }));
    expect(toast.success).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
