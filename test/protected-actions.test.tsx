import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PropertyCard } from "@/components/property/property-card";
import { useApp } from "@/context/app-context";
import type { Property } from "@/lib/api";

vi.mock("@/context/app-context", () => ({ useApp: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

const mockedUseApp = vi.mocked(useApp);
const property: Property = {
  id: "property-1",
  reference: "REF-1",
  title: "Villa Gombe",
  transaction: "vente",
  type: "Villa",
  price: 250000,
  surface: 300,
  rooms: 5,
  bedrooms: 4,
  bathrooms: 3,
  city: "Kinshasa",
  district: "Gombe",
  postalCode: "",
  address: "Gombe, Kinshasa",
  lat: -4.31,
  lng: 15.31,
  energy: "D",
  images: ["/property.jpg"],
  amenities: [],
  agencyId: "agency-1",
  verified: true,
  isNew: false,
  publishedAt: "2026-08-01T00:00:00.000Z",
  description: "Villa test",
  currency: "USD",
};

describe("protected property actions", () => {
  const toggleFavorite = vi.fn(() => Promise.resolve());
  const setPreviewProperty = vi.fn();

  beforeEach(() => {
    toggleFavorite.mockClear();
    setPreviewProperty.mockClear();
  });

  it("does not execute a favorite mutation until authentication succeeds", async () => {
    const requireAuth = vi.fn();
    mockedUseApp.mockReturnValue({
      isFavorite: () => false,
      toggleFavorite,
      requireAuth,
      setPreviewProperty,
    } as never);
    render(<PropertyCard property={property} />);

    await userEvent.click(screen.getByRole("button", { name: "Ajouter aux favoris" }));

    expect(requireAuth).toHaveBeenCalledOnce();
    expect(toggleFavorite).not.toHaveBeenCalled();
  });

  it("executes the favorite mutation after the authentication guard accepts it", async () => {
    mockedUseApp.mockReturnValue({
      isFavorite: () => false,
      toggleFavorite,
      requireAuth: (action: () => void) => action(),
      setPreviewProperty,
    } as never);
    render(<PropertyCard property={property} />);

    await userEvent.click(screen.getByRole("button", { name: "Ajouter aux favoris" }));

    expect(toggleFavorite).toHaveBeenCalledWith("property-1");
  });
});
