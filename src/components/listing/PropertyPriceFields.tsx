import { useId } from "react";
import { InputCard } from "@/components/listing/InputCard";
import type { ListingDraft } from "@/data/listing";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useI18n } from "@/i18n";

export type PropertyPriceValues = Pick<
  ListingDraft,
  "price" | "priceType" | "priceMin" | "priceMax" | "hidePrice"
>;

type PropertyPriceFieldsProps = PropertyPriceValues & {
  transaction: "vente" | "location";
  currency?: string;
  onChange: (next: Partial<PropertyPriceValues>) => void;
};

export function PropertyPriceFields({
  transaction,
  currency = "USD",
  price,
  priceType = "FIXED",
  priceMin,
  priceMax,
  hidePrice,
  onChange,
}: PropertyPriceFieldsProps) {
  const id = useId();
  const { t } = useI18n();
  const isRental = transaction === "location";
  const invalidRange = priceMin != null && priceMax != null && priceMax < priceMin;
  return (
    <>
      <RadioGroup
        aria-label={t("Type de prix")}
        value={priceType}
        onValueChange={(value) => onChange({ priceType: value === "RANGE" ? "RANGE" : "FIXED" })}
        className="mb-5 grid gap-3 sm:grid-cols-2"
      >
        <Label
          htmlFor={`${id}-fixed`}
          className="flex cursor-pointer items-center gap-3 rounded-xl border p-4 has-[[data-state=checked]]:border-primary"
        >
          <RadioGroupItem id={`${id}-fixed`} value="FIXED" />
          {t("Prix fixe")}
        </Label>
        <Label
          htmlFor={`${id}-range`}
          className="flex cursor-pointer items-center gap-3 rounded-xl border p-4 has-[[data-state=checked]]:border-primary"
        >
          <RadioGroupItem id={`${id}-range`} value="RANGE" />
          {t("Fourchette de prix")}
        </Label>
      </RadioGroup>
      {priceType === "FIXED" ? (
        <div key="fixed" className="max-w-md">
          <InputCard
            label={isRental ? "Charge mensuelle" : "Prix"}
            placeholder={isRental ? "1200" : "400000"}
            suffix={currency === "CDF" ? "CDF" : "$"}
            type="number"
            value={price ?? ""}
            onChange={(event) =>
              onChange({ price: event.target.value ? Number(event.target.value) : undefined })
            }
          />
        </div>
      ) : (
        <div key="range" className="grid gap-4 sm:grid-cols-2">
          <InputCard
            label="Prix minimum"
            suffix={currency === "CDF" ? "CDF" : "$"}
            type="number"
            placeholder={isRental ? "1000" : "400000"}
            value={priceMin ?? ""}
            onChange={(event) =>
              onChange({ priceMin: event.target.value ? Number(event.target.value) : undefined })
            }
          />
          <InputCard
            label="Prix maximum"
            suffix={currency === "CDF" ? "CDF" : "$"}
            type="number"
            placeholder={isRental ? "1500" : "500000"}
            value={priceMax ?? ""}
            onChange={(event) =>
              onChange({ priceMax: event.target.value ? Number(event.target.value) : undefined })
            }
          />
          {invalidRange && (
            <p role="alert" className="text-sm text-destructive sm:col-span-2">
              {t("Le prix maximum doit être supérieur ou égal au prix minimum.")}
            </p>
          )}
        </div>
      )}
      <div className="mt-5 flex items-start gap-3 rounded-xl border bg-muted/30 p-4">
        <Checkbox
          id={`${id}-hidden`}
          checked={hidePrice ?? false}
          onCheckedChange={(checked) => onChange({ hidePrice: checked === true })}
        />
        <div className="space-y-1">
          <Label htmlFor={`${id}-hidden`} className="cursor-pointer">
            {t("Masquer le prix sur le site")}
          </Label>
          <p className="text-xs text-muted-foreground">
            {t("Si cette case est cochée, aucun montant ne sera affiché aux visiteurs.")}
          </p>
        </div>
      </div>
    </>
  );
}
