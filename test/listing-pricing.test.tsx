import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { StepPrix } from "@/components/listing/steps/StepPrix";
import {
  DEFAULT_LISTING_DRAFT,
  getListingPricePayload,
  getListingValidationIssues,
  type ListingDraft,
} from "@/data/listing";
import { formatPropertyPrice } from "@/lib/format";
import { normalizeProperty } from "@/lib/api";

function Form({ initial = DEFAULT_LISTING_DRAFT }: { initial?: ListingDraft }) {
  const [draft, setDraft] = useState(initial);
  return (
    <>
      <StepPrix
        {...draft}
        onChange={(next) => setDraft((previous) => ({ ...previous, ...next }))}
      />
      <output data-testid="public-price">{formatPropertyPrice(draft)}</output>
      <output data-testid="payload">
        {JSON.stringify({ ...getListingPricePayload(draft), hidePrice: draft.hidePrice })}
      </output>
    </>
  );
}

describe("listing pricing", () => {
  it("lets the owner choose a range, save numeric limits and hide or show it", async () => {
    const user = userEvent.setup();
    render(<Form />);
    expect(screen.getByRole("radio", { name: "Prix fixe" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Fourchette de prix" }));
    await user.type(screen.getByLabelText("Prix minimum"), "400000");
    await user.type(screen.getByLabelText("Prix maximum"), "500000");
    expect(screen.getByTestId("public-price")).toHaveTextContent("400,000 – 500,000 $");
    const checkbox = screen.getByRole("checkbox", { name: "Masquer le prix sur le site" });
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getByTestId("public-price")).toHaveTextContent("Prix sur demande");
    expect(JSON.parse(screen.getByTestId("payload").textContent!)).toEqual({
      priceType: "RANGE",
      price: 400000,
      priceMin: 400000,
      priceMax: 500000,
      hidePrice: true,
    });
    await user.click(checkbox);
    expect(screen.getByTestId("public-price")).toHaveTextContent("400,000 – 500,000 $");
  });

  it("restores range fields from a draft and clears submitted bounds when switching to fixed", async () => {
    const user = userEvent.setup();
    render(
      <Form
        initial={{
          ...DEFAULT_LISTING_DRAFT,
          priceType: "RANGE",
          priceMin: 400000,
          priceMax: 500000,
          price: 450000,
          hidePrice: true,
        }}
      />,
    );
    expect(screen.getByLabelText("Prix minimum")).toHaveValue(400000);
    expect(screen.getByLabelText("Prix maximum")).toHaveValue(500000);
    expect(screen.getByRole("checkbox")).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Prix fixe" }));
    expect(JSON.parse(screen.getByTestId("payload").textContent!)).toMatchObject({
      priceType: "FIXED",
      price: 450000,
      priceMin: null,
      priceMax: null,
    });
  });

  it("rejects reversed and incomplete ranges even when the price is hidden", () => {
    const draft = {
      ...DEFAULT_LISTING_DRAFT,
      priceType: "RANGE" as const,
      priceMin: 500000,
      priceMax: 400000,
      hidePrice: true,
    };
    render(<Form initial={draft} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Le prix maximum doit être supérieur ou égal au prix minimum.",
    );
    expect(getListingValidationIssues(draft).some((issue) => issue.stepId === "prix")).toBe(true);
    expect(
      getListingValidationIssues({ ...draft, priceMax: undefined }).some(
        (issue) => issue.stepId === "prix",
      ),
    ).toBe(true);
  });

  it("formats fixed, range and hidden prices in both languages without turning null into zero", () => {
    expect(formatPropertyPrice({ price: 400000 })).toBe("400,000 $");
    expect(
      formatPropertyPrice(
        { priceType: "RANGE", priceMin: 1000, priceMax: 1500, transaction: "location" },
        "en",
      ),
    ).toBe("1,000 – 1,500 $ /month");
    const hidden = normalizeProperty({
      id: "hidden",
      price: null,
      priceMin: null,
      priceMax: null,
      hidePrice: true,
    });
    expect(hidden.price).toBeNull();
    expect(formatPropertyPrice(hidden, "en")).toBe("Price on request");
  });
});
