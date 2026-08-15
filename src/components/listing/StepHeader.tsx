interface StepHeaderProps {
  title: string;
  description: string;
  step: number;
  total: number;
}

export function StepHeader({ title, description, step, total }: StepHeaderProps) {
  return (
    <header className="mb-8 border-b border-border pb-6">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
        Étape {step} sur {total}
      </p>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </header>
  );
}
