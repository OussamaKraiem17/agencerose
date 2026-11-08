import { SectionCard } from "@/components/listing/SectionCard";
import { SwitchCard } from "@/components/listing/InputCard";
import type { ListingDraft } from "@/data/listing";
import { PropertyPriceFields } from "@/components/listing/PropertyPriceFields";

interface StepPrixProps {
  transaction: "vente" | "location";
  price?: number | undefined;
  priceType?: "FIXED" | "RANGE" | undefined;
  priceMin?: number | undefined;
  priceMax?: number | undefined;
  negotiable?: boolean | undefined;
  virtualTour?: boolean | undefined;
  availableImmediately?: boolean | undefined;
  hidePrice?: boolean | undefined;
  onChange: (
    next: Partial<
      Pick<
        ListingDraft,
        | "price"
        | "priceType"
        | "priceMin"
        | "priceMax"
        | "negotiable"
        | "virtualTour"
        | "availableImmediately"
        | "hidePrice"
      >
    >,
  ) => void;
}

export function StepPrix({
  transaction,
  price,
  priceType = "FIXED",
  priceMin,
  priceMax,
  negotiable,
  virtualTour,
  availableImmediately,
  hidePrice,
  onChange,
}: StepPrixProps) {
  const isRental = transaction === "location";

  return (
    <div>
      <SectionCard
        title={isRental ? "Charge mensuelle" : "Prix de vente"}
        hint={
          isRental
            ? "Indiquez le montant mensuel demandé pour ce bien."
            : "Un prix cohérent multiplie les contacts."
        }
      >
        <PropertyPriceFields
          transaction={transaction}
          price={price}
          priceType={priceType}
          priceMin={priceMin}
          priceMax={priceMax}
          hidePrice={hidePrice ?? false}
          onChange={onChange}
        />
      </SectionCard>

      <SectionCard title="Conditions">
        <div className="grid gap-4 sm:grid-cols-2">
          <SwitchCard
            label={isRental ? "Charge négociable" : "Prix négociable"}
            description="Ouvert aux propositions"
            checked={negotiable ?? false}
            onCheckedChange={(value) => onChange({ negotiable: value })}
          />
          <SwitchCard
            label="Visite virtuelle disponible"
            description="Visite 360° du bien"
            checked={virtualTour ?? false}
            onCheckedChange={(value) => onChange({ virtualTour: value })}
          />
          <SwitchCard
            label="Disponible immédiatement"
            description="Sans délai de préavis"
            checked={availableImmediately ?? false}
            onCheckedChange={(value) => onChange({ availableImmediately: value })}
          />
        </div>
      </SectionCard>
    </div>
  );
}
