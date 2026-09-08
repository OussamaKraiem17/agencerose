import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

interface SectionCardProps {
  title?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

export function SectionCard({ title, hint, children, className }: SectionCardProps) {
  const { t } = useI18n();
  return (
    <section className={cn("mb-8 last:mb-0", className)}>
      {title && (
        <div className="mb-4">
          <h3 className="text-base font-semibold">{t(title)}</h3>
          {hint && <p className="mt-1 text-sm text-muted-foreground">{t(hint)}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
