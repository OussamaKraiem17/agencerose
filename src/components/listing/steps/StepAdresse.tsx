import { SectionCard } from "@/components/listing/SectionCard";
import { InputCard } from "@/components/listing/InputCard";
import { MapboxLocationPreview } from "@/components/map/property-map";
import type { ListingDraft } from "@/data/listing";

type AddressFields = Pick<
  ListingDraft,
  "province" | "city" | "commune" | "neighborhood" | "avenue" | "landmark"
>;

interface StepAdresseProps extends AddressFields {
  onChange: (next: Partial<AddressFields>) => void;
}

export function StepAdresse({
  province,
  city,
  commune,
  neighborhood,
  avenue,
  landmark,
  onChange,
}: StepAdresseProps) {
  return (
    <div>
      <SectionCard
        title="Localisation"
        hint="L'adresse complete n'est jamais affichee publiquement."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <InputCard
            label="Province"
            value={province}
            onChange={(event) => onChange({ province: event.target.value })}
          />
          <InputCard
            label="Ville"
            value={city}
            onChange={(event) => onChange({ city: event.target.value })}
          />
          <InputCard
            label="Commune"
            value={commune}
            onChange={(event) => onChange({ commune: event.target.value })}
          />
          <InputCard
            label="Quartier"
            value={neighborhood}
            onChange={(event) => onChange({ neighborhood: event.target.value })}
          />
          <InputCard
            label="Avenue"
            value={avenue}
            onChange={(event) => onChange({ avenue: event.target.value })}
            className="sm:col-span-2"
          />
          <InputCard
            label="Point de repere"
            value={landmark}
            onChange={(event) => onChange({ landmark: event.target.value })}
            className="sm:col-span-2"
          />
        </div>
      </SectionCard>

      <SectionCard title="Position approximative">
        <MapboxLocationPreview />
      </SectionCard>
    </div>
  );
}
