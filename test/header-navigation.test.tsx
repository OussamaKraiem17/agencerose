import { screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link } from "@tanstack/react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Header } from "@/components/layout/header";
import { MobileWorkspaceNav } from "@/components/layout/mobile-workspace-nav";
import { Topbar } from "@/components/crm/Topbar";
import { useApp } from "@/context/app-context";
import { renderWithRouter } from "./support/render";

vi.mock("@/context/app-context", () => ({ useApp: vi.fn() }));
vi.mock("@/context/theme-context", () => ({
  useTheme: () => ({ theme: "light", toggleTheme: vi.fn() }),
}));

beforeEach(() => {
  vi.mocked(useApp).mockReturnValue({
    user: null,
    favorites: [],
    openAuth: vi.fn(),
    signOut: vi.fn(),
    requireAuth: vi.fn(),
  } as never);
});

describe("header navigation", () => {
  it("opens desktop navigation by keyboard and closes it with Escape, restoring focus", async () => {
    const user = userEvent.setup();
    renderWithRouter(<Header solid />);
    const nav = await screen.findByRole("navigation", { name: "Navigation principale" });
    const trigger = within(nav).getByRole("button", { name: "ACHETER" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const link = within(nav).getByRole("link", { name: "Maisons & villas" });
    expect(link.getAttribute("href")).toContain("/proprietes?");
    expect(link.getAttribute("href")).toContain("SALE");
    link.focus();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
    expect(within(nav).queryByRole("link", { name: "Maisons & villas" })).not.toBeInTheDocument();
  });

  it("opens desktop navigation on a first click, including after hover", async () => {
    const user = userEvent.setup();
    renderWithRouter(<Header solid />);
    const nav = await screen.findByRole("navigation", { name: "Navigation principale" });
    await user.click(within(nav).getByRole("button", { name: "LOUER" }));
    expect(within(nav).getByRole("link", { name: "Biens à louer" })).toBeInTheDocument();
  });

  it("keeps language controls in the mobile menu and closes it before login", async () => {
    const user = userEvent.setup();
    renderWithRouter(<Header solid />, "/contact", undefined, "/contact");
    await user.click(await screen.findByRole("button", { name: "Menu", exact: true }));
    const dialog = await screen.findByRole("dialog", { name: "Menu" });
    expect(within(dialog).getByRole("radiogroup", { name: "Langue" })).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Connexion" }));
    expect(vi.mocked(useApp).mock.results[0]?.value.openAuth).toHaveBeenCalledWith("login");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it.each(["Menu CRM", "Menu administration"])(
    "closes %s after choosing a destination",
    async (title) => {
      const user = userEvent.setup();
      const { router } = renderWithRouter(
        <MobileWorkspaceNav title={title}>
          <Link to="/">Accueil</Link>
        </MobileWorkspaceNav>,
        "/workspace",
        undefined,
        "/workspace",
      );
      await user.click(await screen.findByRole("button", { name: title }));
      const dialog = await screen.findByRole("dialog", { name: title });
      await user.click(within(dialog).getByRole("link", { name: "Accueil" }));
      await waitFor(() => expect(router.state.location.pathname).toBe("/"));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    },
  );

  it("makes CRM navigation available from its top bar", async () => {
    const user = userEvent.setup();
    renderWithRouter(<Topbar />, "/crm/biens", undefined, "/crm/biens");
    expect(await screen.findByRole("heading", { name: "Tous les biens" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Menu CRM" }));
    const dialog = await screen.findByRole("dialog", { name: "Menu CRM" });
    expect(within(dialog).getByRole("link", { name: "Tous les clients" })).toHaveAttribute(
      "href",
      "/crm/clients",
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
