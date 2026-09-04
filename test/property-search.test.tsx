import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SearchBar } from "@/components/search/search-bar";
import { apiUrl, searchProperties } from "@/lib/api";
import { parsePropertySearch, serializePropertySearch } from "@/lib/property-search";
import { server } from "./support/msw/server";
import { renderWithRouter } from "./support/render";

describe("property search", () => {
  it("serializes API filters without losing repeated amenities", async () => {
    let requestedUrl = "";
    server.use(
      http.get(`${apiUrl}/properties`, ({ request }) => {
        requestedUrl = request.url;
        return HttpResponse.json({ items: [], total: 0, page: 2, limit: 20, clustered: false });
      }),
    );

    await searchProperties({
      page: 2,
      limit: 20,
      query: "Gombe",
      transactionType: "SALE",
      amenities: ["Parking", "Piscine"],
    });

    const url = new URL(requestedUrl);
    expect(url.searchParams.get("query")).toBe("Gombe");
    expect(url.searchParams.get("transactionType")).toBe("SALE");
    expect(url.searchParams.getAll("amenities")).toEqual(["Parking", "Piscine"]);
  });

  it("validates URL filters and preserves them when serializing navigation state", () => {
    const parsed = parsePropertySearch({
      page: "2",
      query: "  Gombe  ",
      minPrice: "100000",
      amenities: ["Parking", "Jardin"],
      transactionType: "SALE",
      type: "VILLA",
      ignored: "value",
    });

    expect(parsed).toEqual({
      page: 2,
      limit: 100,
      query: "Gombe",
      minPrice: 100000,
      maxPrice: undefined,
      minSurfaceArea: undefined,
      maxSurfaceArea: undefined,
      bedrooms: undefined,
      bathrooms: undefined,
      amenities: ["Parking", "Jardin"],
      transactionType: "SALE",
      type: "VILLA",
    });
    expect(serializePropertySearch(parsed)).not.toHaveProperty("ignored");
    expect(serializePropertySearch(parsed)).not.toHaveProperty("maxPrice");
  });

  it("parses multiple category filters", () => {
    const parsed = parsePropertySearch({
      transactionTypes: ["RENTAL_LONG", "RENTAL_SHORT"],
      types: ["HOUSE", "VILLA"],
    });

    expect(parsed.transactionTypes).toEqual(["RENTAL_LONG", "RENTAL_SHORT"]);
    expect(parsed.types).toEqual(["HOUSE", "VILLA"]);
  });

  it("restores visible criteria and submits a user search", async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    renderWithRouter(
      <SearchBar
        variant="inline"
        initialParams={{ query: "Gombe", transactionType: "RENTAL_LONG" }}
        onSearch={onSearch}
      />,
    );

    const location = await screen.findByRole("textbox", {
      name: "Ville, quartier ou code postal",
    });
    expect(location).toHaveValue("Gombe");
    expect(screen.getByRole("tab", { name: "Louer" })).toHaveAttribute("aria-selected", "true");

    await user.clear(location);
    await user.type(location, "Ngaliema{Enter}");

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 1,
        limit: 100,
        query: "Ngaliema",
        transactionType: "RENTAL_LONG",
      }),
    );
  });
});
