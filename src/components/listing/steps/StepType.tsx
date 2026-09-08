import { motion } from "motion/react";
import { Check } from "lucide-react";
import { SectionCard } from "@/components/listing/SectionCard";
import { PropertyTypeCard } from "@/components/listing/PropertyTypeCard";
import { PROPERTY_TYPES, TRANSACTIONS, type ListingDraft } from "@/data/listing";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

interface StepTypeProps {
  transaction: ListingDraft["transaction"];
  propertyType: string;
  onChange: (next: Pick<ListingDraft, "transaction"> | Pick<ListingDraft, "propertyType">) => void;
}

export function StepType({ transaction, propertyType, onChange }: StepTypeProps) {
  const { t } = useI18n();
  return (
    <div>
      <SectionCard title="Type de transaction" hint="Vous vendez ou vous louez ce bien ?">
        <div className="grid gap-4 sm:grid-cols-2">
          {TRANSACTIONS.map((item) => {
            const selected = transaction === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onChange({ transaction: item.id as ListingDraft["transaction"] })}
                className={cn(
                  "flex items-center gap-4 rounded-2xl border bg-card p-5 text-left shadow-sm transition-colors",
                  selected
                    ? "border-primary bg-primary text-primary-foreground shadow-lg"
                    : "border-border hover:border-primary/40 hover:shadow-md",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                    selected ? "border-primary-foreground" : "border-muted-foreground/40",
                  )}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                </span>
                <span>
                  <span className="block text-base font-semibold">{t(item.label)}</span>
                  <span
                    className={cn(
                      "block text-sm",
                      selected ? "text-primary-foreground/80" : "text-muted-foreground",
                    )}
                  >
                    {t(item.hint)}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Type de bien" hint="Selectionnez la categorie correspondante.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {PROPERTY_TYPES.map((item) => (
            <PropertyTypeCard
              key={item.id}
              label={item.label}
              icon={item.icon}
              selected={propertyType === item.id}
              onSelect={() => onChange({ propertyType: item.id })}
            />
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
