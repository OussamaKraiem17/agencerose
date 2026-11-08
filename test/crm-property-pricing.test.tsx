import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/_crm/crm/biens";
import { EditPropertyDialog } from "@/components/crm/EditPropertyDialog";
import { apiUrl, getCrmProperties, normalizeProperty, setAuthSession } from "@/lib/api";
import { renderWithRouter } from "./support/render";
import { server } from "./support/msw/server";

const fixed = {
  id: "crm-price-1",
  reference: "PRICE-1",
  title: "Villa test",
  status: "PUBLISHED",
  price: "400000",
  priceType: "FIXED" as const,
  priceMin: null,
  priceMax: null,
  hidePrice: false,
  currency: "USD",
  transactionType: "SALE",
  type: "VILLA",
  city: "Kinshasa",
  commune: "Gombe",
  publishedAt: "2026-11-01T12:00:00.000Z",
};

beforeEach(() => setAuthSession({ accessToken: "crm-member-token" }));

describe("CRM property pricing", () => {
  it("loads stored prices only through the authenticated CRM client", async () => {
    const hidden = {
      ...fixed,
      hidePrice: true,
      priceType: "RANGE" as const,
      priceMin: "400000",
      priceMax: "500000",
    };
    server.use(
      http.get(`${apiUrl}/crm/internal/properties`, ({ request }) => {
        expect(request.headers.get("authorization")).toBe("Bearer crm-member-token");
        return HttpResponse.json({ items: [hidden], total: 1, page: 1, limit: 100 });
      }),
    );
    expect((await getCrmProperties()).items[0]).toMatchObject({
      price: 400000,
      priceMin: 400000,
      priceMax: 500000,
      hidePrice: true,
    });
    expect(normalizeProperty(hidden)).toMatchObject({
      price: null,
      priceMin: null,
      priceMax: null,
    });
  });

  it("saves and reopens fixed, range, hidden and visible prices from the CRM list", async () => {
    const user = userEvent.setup();
    let stored: Record<string, unknown> = { ...fixed };
    const updates: Record<string, unknown>[] = [];
    server.use(
      http.get(`${apiUrl}/crm/internal/properties`, () =>
        HttpResponse.json({ items: [stored], total: 1, page: 1, limit: 100 }),
      ),
      http.patch(`${apiUrl}/crm/internal/properties/${fixed.id}`, async ({ request }) => {
        expect(request.headers.get("authorization")).toBe("Bearer crm-member-token");
        const payload = (await request.json()) as Record<string, unknown>;
        updates.push(payload);
        stored = { ...stored, ...payload };
        return HttpResponse.json(stored);
      }),
    );
    const PropertiesPage = Route.options.component!;
    renderWithRouter(<PropertiesPage />);
    expect(await screen.findByText("400,000 $")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Modifier" }));
    await user.click(screen.getByRole("radio", { name: "Fourchette de prix" }));
    await user.type(screen.getByLabelText("Prix minimum"), "450000");
    await user.type(screen.getByLabelText("Prix maximum"), "600000");
    await user.click(screen.getByRole("checkbox", { name: "Masquer le prix sur le site" }));
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(await screen.findByText("Masqué sur le site")).toBeInTheDocument();
    expect(screen.getByText("450,000 – 600,000 $")).toBeInTheDocument();
    expect(updates[0]).toMatchObject({
      priceType: "RANGE",
      price: 450000,
      priceMin: 450000,
      priceMax: 600000,
      hidePrice: true,
    });

    await user.click(screen.getByRole("button", { name: "Modifier" }));
    expect(screen.getByLabelText("Prix minimum")).toHaveValue(450000);
    expect(screen.getByLabelText("Prix maximum")).toHaveValue(600000);
    expect(screen.getByRole("checkbox", { name: "Masquer le prix sur le site" })).toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: "Masquer le prix sur le site" }));
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(await screen.findByText("Visible sur le site")).toBeInTheDocument();
    expect(updates[1]).toMatchObject({
      priceType: "RANGE",
      priceMin: 450000,
      priceMax: 600000,
      hidePrice: false,
    });

    await user.click(screen.getByRole("button", { name: "Modifier" }));
    await user.click(screen.getByRole("radio", { name: "Prix fixe" }));
    await user.clear(screen.getByLabelText("Prix"));
    await user.type(screen.getByLabelText("Prix"), "550000");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(await screen.findByText("550,000 $")).toBeInTheDocument();
    expect(updates[2]).toMatchObject({
      priceType: "FIXED",
      price: 550000,
      priceMin: null,
      priceMax: null,
    });
    await user.click(screen.getByRole("button", { name: "Modifier" }));
    expect(screen.getByRole("radio", { name: "Prix fixe" })).toBeChecked();
    expect(screen.getByLabelText("Prix")).toHaveValue(550000);
  });

  it("prevents incomplete, reversed and negative prices even when hidden", async () => {
    const user = userEvent.setup();
    renderWithRouter(
      <EditPropertyDialog
        property={normalizeProperty(fixed)}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("radio", { name: "Fourchette de prix" }));
    await user.click(screen.getByRole("checkbox", { name: "Masquer le prix sur le site" }));
    const save = screen.getByRole("button", { name: "Enregistrer" });
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText("Prix minimum"), "500000");
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText("Prix maximum"), "400000");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Le prix maximum doit être supérieur ou égal au prix minimum.",
    );
    expect(save).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "Prix fixe" }));
    await user.clear(screen.getByLabelText("Prix"));
    await user.type(screen.getByLabelText("Prix"), "-5");
    expect(save).toBeDisabled();
  });

  it("keeps edits open when the server rejects saving", async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    server.use(
      http.patch(`${apiUrl}/crm/internal/properties/${fixed.id}`, () =>
        HttpResponse.json({ message: "Save failed" }, { status: 500 }),
      ),
    );
    renderWithRouter(
      <EditPropertyDialog
        property={normalizeProperty(fixed)}
        onClose={vi.fn()}
        onSaved={onSaved}
      />,
    );
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("checkbox", { name: "Masquer le prix sur le site" }));
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Enregistrer" })).toBeEnabled());
    expect(screen.getByRole("checkbox", { name: "Masquer le prix sur le site" })).toBeChecked();
    expect(onSaved).not.toHaveBeenCalled();
  });
});
