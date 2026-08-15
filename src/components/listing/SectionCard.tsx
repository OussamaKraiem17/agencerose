import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

export function SectionCard({ title, hint, children, className }: SectionCardProps) {
  return (
    <section className={cn("mb-8 last:mb-0", className)}>
      {title && (
        <div className="mb-4">
          <h3 className="text-base font-semibold">{title}</h3>
          {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
