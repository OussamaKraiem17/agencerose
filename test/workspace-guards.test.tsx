import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminLayout } from "@/routes/_admin";
import { CrmLayout } from "@/routes/_crm";
import { AgencyLayout } from "@/routes/_agency";
import { getAccessToken, getAgencyContext, getCurrentUser } from "@/lib/api";
import { useApp } from "@/context/app-context";
import { renderWithRouter } from "./support/render";
import { useState } from "react";
import userEvent from "@testing-library/user-event";

vi.mock("@/context/app-context", () => ({ useApp: vi.fn() }));
vi.mock("@/lib/api", () => ({
  getAccessToken: vi.fn(),
  getAgencyContext: vi.fn(),
  getCurrentUser: vi.fn(),
}));
vi.mock("@/components/admin/AdminSidebar", () => ({
  AdminSidebar: () => <aside>Admin navigation</aside>,
}));
vi.mock("@/components/crm/AppSidebar", () => ({ AppSidebar: () => <aside>CRM navigation</aside> }));
vi.mock("@/components/crm/Topbar", () => ({ Topbar: () => <header>CRM topbar</header> }));
vi.mock("@/components/layout/workspace-actions", () => ({
  WorkspaceActions: () => <div>Workspace actions</div>,
}));
vi.mock("@/features/agency/components/AppSidebar", () => ({
  AppSidebar: () => <aside>Agency navigation</aside>,
}));
vi.mock("@/features/agency/components/Topbar", () => ({
  Topbar: () => <header>Agency topbar</header>,
}));
vi.mock("@/components/ui/sidebar", () => ({
  SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const mockedUseApp = vi.mocked(useApp);
const mockedGetAccessToken = vi.mocked(getAccessToken);
const mockedGetCurrentUser = vi.mocked(getCurrentUser);
const mockedGetAgencyContext = vi.mocked(getAgencyContext);

describe("workspace guards", () => {
  beforeEach(() => {
    mockedUseApp.mockReturnValue({ isAuthLoading: false, openAuth: vi.fn() } as never);
    mockedGetAccessToken.mockReturnValue(null);
    mockedGetCurrentUser.mockReset();
    mockedGetAgencyContext.mockReset();
  });

  it("redirects an anonymous user from the admin workspace and opens login", async () => {
    const { router } = renderWithRouter(<AdminLayout />, "/admin", undefined, "/admin");

    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(screen.queryByText("Admin navigation")).not.toBeInTheDocument();
    expect(mockedUseApp.mock.results[0]?.value.openAuth).toHaveBeenCalledWith("login");
  });

  it("redirects an anonymous user from CRM and opens login", async () => {
    const { router } = renderWithRouter(<CrmLayout />, "/crm", undefined, "/crm");

    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(screen.queryByText("CRM navigation")).not.toBeInTheDocument();
  });

  it("shows a recoverable agency state when the agency context API fails", async () => {
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedGetAgencyContext.mockRejectedValue(new Error("agency unavailable"));
    renderWithRouter(<AgencyLayout />);

    expect(await screen.findByText(/Impossible de charger votre agence/i)).toBeInTheDocument();
  });

  it("loads the agency header after the session is restored on a direct page visit", async () => {
    mockedGetAgencyContext.mockResolvedValue({ agency: {}, member: {}, quotas: {} } as never);
    function RestoredSession() {
      const [restored, setRestored] = useState(false);
      mockedUseApp.mockReturnValue({ isAuthLoading: !restored, openAuth: vi.fn() } as never);
      mockedGetAccessToken.mockReturnValue(restored ? "restored-token" : null);
      return (
        <>
          <button onClick={() => setRestored(true)}>Restore session</button>
          <AgencyLayout />
        </>
      );
    }
    renderWithRouter(<RestoredSession />);
    expect(await screen.findByText(/Chargement de votre espace agence/)).toBeInTheDocument();
    expect(mockedGetAgencyContext).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Restore session" }));
    expect(await screen.findByText("Agency topbar")).toBeInTheDocument();
    expect(mockedGetAgencyContext).toHaveBeenCalledOnce();
  });
});
