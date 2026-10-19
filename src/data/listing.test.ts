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

  it("requires all contact details when submitting a user listing", () => {
    const missing = getListingValidationIssues(completeDraft(), { requireContact: true });

    expect(missing).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          stepId: "contact",
          message: "Indiquez votre numéro de téléphone.",
        }),
        expect.objectContaining({ stepId: "contact", message: "Indiquez votre numéro WhatsApp." }),
        expect.objectContaining({ stepId: "contact", message: "Indiquez votre adresse e-mail." }),
      ]),
    );

    expect(
      getListingValidationIssues(
        completeDraft({
          contactPhone: "+243 900 000 000",
          contactWhatsapp: "+243 900 000 001",
          contactEmail: "owner@example.com",
        }),
        { requireContact: true },
      ),
    ).toEqual([]);
  });

  it("requires a valid marketing authorization before submission", () => {
    const draft = completeDraft();
    const missing = getListingValidationIssues(draft, { requireAuthorization: true });

    expect(missing).toEqual(
      expect.arrayContaining([expect.objectContaining({ stepId: "autorisation" })]),
    );

    expect(
      getListingValidationIssues(
        completeDraft({
          submissionAuthorization: {
            fullName: "Partenaire Agence Rose",
            agencyName: "Agence Rose",
            phone: "+243 900 000 000",
            email: "partner@example.com",
            role: "REALTOR",
            marketingChannels: ["WEBSITE"],
            publicBuildingNameAllowed: false,
            addressVisibility: "NEIGHBORHOOD_ONLY",
            declarationAccepted: true,
          },
        }),
        { requireAuthorization: true },
      ),
    ).toEqual([]);
  });
});
