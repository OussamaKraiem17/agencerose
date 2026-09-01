import { describe, expect, it } from "vitest";
import { DEFAULT_LISTING_DRAFT, getListingValidationIssues, type ListingDraft } from "./listing";

function completeDraft(overrides: Partial<ListingDraft> = {}): ListingDraft {
  return {
    ...DEFAULT_LISTING_DRAFT,
    city: "Kinshasa",
    commune: "Gombe",
    neighborhood: "Golf",
    surfaceArea: 120,
    title: "Appartement lumineux",
    description: "Appartement renove avec une description complete.",
    price: 150000,
    photoUrls: ["https://example.com/photo.jpg"],
    ...overrides,
  };
}

describe("getListingValidationIssues", () => {
  it("accepts a complete listing", () => {
    expect(getListingValidationIssues(completeDraft())).toEqual([]);
  });

  it("reports the step containing the first missing requirement", () => {
    const issues = getListingValidationIssues(completeDraft({ neighborhood: "", photoUrls: [] }));

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ stepId: "adresse" }),
        expect.objectContaining({ stepId: "photos" }),
      ]),
    );
  });
});
