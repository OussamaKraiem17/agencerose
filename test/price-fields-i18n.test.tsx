import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "@/i18n";
import {
  PropertyPriceFields,
  type PropertyPriceValues,
} from "@/components/listing/PropertyPriceFields";

function PriceForm() {
  const [values, setValues] = useState<PropertyPriceValues>({ priceType: "FIXED" });
  return (
    <PropertyPriceFields
      {...values}
      transaction="vente"
      onChange={(next) => setValues((previous) => ({ ...previous, ...next }))}
    />
  );
}

describe("price fields with page translation", () => {
  it("preserves French text whitespace before hydration", () => {
    render(
      <I18nProvider>
        <span data-testid="space"> </span>
        <span data-testid="label">{" Prix minimum "}</span>
      </I18nProvider>,
    );
    expect(screen.getByTestId("space").textContent).toBe(" ");
    expect(screen.getByTestId("label").textContent).toBe(" Prix minimum ");
  });

  it("keeps French words that also have an unrelated English meaning", () => {
    render(
      <I18nProvider>
        <span data-testid="rental">Location</span>
      </I18nProvider>,
    );
    expect(screen.getByTestId("rental").textContent).toBe("Location");
  });

  it("keeps the correct labels when switching between fixed and range prices", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider>
        <PriceForm />
      </I18nProvider>,
    );
    expect(screen.getByLabelText("Prix", { exact: true })).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "Fourchette de prix" }));
    expect(screen.getByLabelText("Prix minimum", { exact: true })).toBeVisible();
    expect(screen.getByLabelText("Prix maximum", { exact: true })).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "Prix fixe" }));
    expect(screen.getByLabelText("Prix", { exact: true })).toBeVisible();
  });
});
