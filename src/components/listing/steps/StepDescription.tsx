import { Bold, Italic, List, ListOrdered, Link2, Heading2, Quote } from "lucide-react";
import { SectionCard } from "@/components/listing/SectionCard";
import { InputCard, SwitchCard } from "@/components/listing/InputCard";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n";

const TOOLS = [Heading2, Bold, Italic, List, ListOrdered, Quote, Link2];
const MAX = 4000;

interface StepDescriptionProps {
  title: string;
  description: string;
  highlights: string;
  features: {
    transports?: boolean;
    schools?: boolean;
    shops?: boolean;
    greenSpaces?: boolean;
  };
  onChange: (next: Partial<StepDescriptionProps>) => void;
}

export function StepDescription({
  title,
  description,
  highlights,
  features,
  onChange,
}: StepDescriptionProps) {
  const { t } = useI18n();
  return (
    <div>
      <SectionCard title="Titre de l'annonce" hint="80 caractères maximum, soyez précis.">
        <InputCard
          label="Titre"
          value={title}
          onChange={(event) => onChange({ title: event.target.value })}
        />
      </SectionCard>

      <SectionCard title="Description détaillée">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/50 px-2 py-1.5">
            {TOOLS.map((Tool, i) => (
              <button
                key={i}
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-primary"
              >
                <Tool className="h-4 w-4" />
              </button>
            ))}
          </div>
          <Textarea
            value={description}
            onChange={(e) => onChange({ description: e.target.value })}
            rows={10}
            className="resize-none rounded-none border-0 shadow-none focus-visible:ring-0"
          />
          <div className="flex justify-end border-t border-border px-3 py-2 text-xs text-muted-foreground">
            {description.length} / {MAX} {t("caractères")}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Points forts" hint="Séparez les points forts par une virgule.">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground/80">{t("Atouts du bien")}</Label>
          <Textarea
            value={highlights}
            onChange={(event) => onChange({ highlights: event.target.value })}
            rows={3}
            className="rounded-xl border-border shadow-sm"
          />
        </div>
      </SectionCard>

      <SectionCard title="Environnement">
        <div className="grid gap-4 sm:grid-cols-2">
          <SwitchCard
            label="Transports à proximité"
            description="Bus, taxi, arrêt principal"
            checked={features.transports}
            onCheckedChange={(value) => onChange({ features: { ...features, transports: value } })}
          />
          <SwitchCard
            label="Écoles à proximité"
            description="Primaire et secondaire"
            checked={features.schools}
            onCheckedChange={(value) => onChange({ features: { ...features, schools: value } })}
          />
          <SwitchCard
            label="Commerces à proximité"
            description="Supermarché, pharmacie"
            checked={features.shops}
            onCheckedChange={(value) => onChange({ features: { ...features, shops: value } })}
          />
          <SwitchCard
            label="Espaces verts"
            description="Parc à moins de 500 m"
            checked={features.greenSpaces}
            onCheckedChange={(value) => onChange({ features: { ...features, greenSpaces: value } })}
          />
        </div>
      </SectionCard>
    </div>
  );
}
