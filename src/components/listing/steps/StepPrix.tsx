import { SectionCard } from "@/components/listing/SectionCard";
import { InputCard, SwitchCard } from "@/components/listing/InputCard";
import type { ListingDraft } from "@/data/listing";

interface StepPrixProps {
  transaction: "vente" | "location";
  price?: number | undefined;
  negotiable?: boolean | undefined;
  virtualTour?: boolean | undefined;
  availableImmediately?: boolean | undefined;
  hidePrice?: boolean | undefined;
  onChange: (
    next: Partial<
      Pick<
        ListingDraft,
        "price" | "negotiable" | "virtualTour" | "availableImmediately" | "hidePrice"
      >
    >,
  ) => void;
}

export function StepPrix({
  transaction,
  price,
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
        <div className="max-w-md">
          <InputCard
            label={isRental ? "Charge mensuelle" : "Prix"}
            placeholder={isRental ? "1 200" : "285 000"}
            suffix="$"
            type="number"
            value={price ?? ""}
            onChange={(event) =>
              onChange({ price: event.target.value ? Number(event.target.value) : undefined })
            }
          />
        </div>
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
          <SwitchCard
            label={isRental ? "Masquer la charge" : "Masquer le prix"}
            description="Montant communiqué sur demande"
            checked={hidePrice ?? false}
            onCheckedChange={(value) => onChange({ hidePrice: value })}
          />
        </div>
      </SectionCard>
    </div>
  );
}
