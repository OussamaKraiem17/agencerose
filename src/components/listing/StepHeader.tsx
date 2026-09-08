interface StepHeaderProps {
  title: string;
  description: string;
  step: number;
  total: number;
}
import { useI18n } from "@/i18n";

export function StepHeader({ title, description, step, total }: StepHeaderProps) {
  const { t } = useI18n();
  return (
    <header className="mb-8 border-b border-border pb-6">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
        {t("Étape")} {step} {t("sur")} {total}
      </p>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t(title)}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t(description)}</p>
    </header>
  );
}
