import { SectionCard } from "@/components/listing/SectionCard";
import { InputCard, SwitchCard } from "@/components/listing/InputCard";
import { getPropertyCharacteristics, type ListingDraft } from "@/data/listing";

type CharacteristicFields = Pick<
  ListingDraft,
  "propertyType" | "surfaceArea" | "bedrooms" | "bathrooms" | "yearBuilt" | "amenities"
>;

interface StepCaracteristiquesProps extends CharacteristicFields {
  onChange: (next: Partial<CharacteristicFields>) => void;
}

const numberValue = (value: string) => (value ? Number(value) : undefined);

export function StepCaracteristiques({
  propertyType,
  surfaceArea,
  bedrooms,
  bathrooms,
  yearBuilt,
  amenities,
  onChange,
}: StepCaracteristiquesProps) {
  const configuration = getPropertyCharacteristics(propertyType);
  const shows = (field: (typeof configuration.fields)[number]) =>
    configuration.fields.includes(field);
  const toggleAmenity = (amenity: string, checked: boolean) => {
    onChange({
      amenities: checked ? [...amenities, amenity] : amenities.filter((item) => item !== amenity),
    });
  };

  return (
    <div>
      <SectionCard title="Surface et distribution">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shows("surfaceArea") && (
            <InputCard
              label={configuration.labels?.surfaceArea ?? "Surface habitable"}
              suffix="m2"
              type="number"
              value={surfaceArea ?? ""}
              onChange={(event) => onChange({ surfaceArea: numberValue(event.target.value) })}
            />
          )}
          {shows("bedrooms") && (
            <InputCard
              label={configuration.labels?.bedrooms ?? "Chambres"}
              type="number"
              value={bedrooms ?? ""}
              onChange={(event) => onChange({ bedrooms: numberValue(event.target.value) })}
            />
          )}
          {shows("bathrooms") && (
            <InputCard
              label={configuration.labels?.bathrooms ?? "Salles de bain"}
              type="number"
              value={bathrooms ?? ""}
              onChange={(event) => onChange({ bathrooms: numberValue(event.target.value) })}
            />
          )}
          {shows("yearBuilt") && (
            <InputCard
              label={configuration.labels?.yearBuilt ?? "Annee de construction"}
              type="number"
              value={yearBuilt ?? ""}
              onChange={(event) => onChange({ yearBuilt: numberValue(event.target.value) })}
            />
          )}
        </div>
      </SectionCard>

      {configuration.amenities.length > 0 && (
        <SectionCard title="Equipements">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {configuration.amenities.map((amenity) => (
              <SwitchCard
                key={amenity}
                label={amenity}
                checked={amenities.includes(amenity)}
                onCheckedChange={(checked) => toggleAmenity(amenity, checked)}
              />
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
