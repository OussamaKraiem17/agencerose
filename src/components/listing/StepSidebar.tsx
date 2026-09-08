import { motion } from "motion/react";
import { Check } from "lucide-react";
import type { StepDefinition } from "@/data/listing";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

interface StepSidebarProps {
  steps: StepDefinition[];
  current: number;
  onSelect: (index: number) => void;
}

export function StepSidebar({ steps, current, onSelect }: StepSidebarProps) {
  const { t } = useI18n();
  const progress = ((current + 1) / steps.length) * 100;

  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <h2 className="mb-8 text-xl font-bold tracking-tight">{t("Étapes de création")}</h2>
          <nav className="flex flex-col">
            {steps.map((step, i) => (
              <button key={step.id} type="button" onClick={() => onSelect(i)} className="text-left">
                <span
                  className={cn(
                    "mb-4 block text-sm transition-colors",
                    i === current
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t(step.label)}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <div className="sticky top-0 z-30 -mx-4 mb-6 border-b border-border bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold">{steps[current] ? t(steps[current].label) : ""}</p>
          <p className="text-xs text-muted-foreground">
            {t("Étape")} {current + 1} / {steps.length}
          </p>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-primary"
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {steps.map((step, i) => (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelect(i)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                i === current
                  ? "border-primary bg-primary text-primary-foreground"
                  : i < current
                    ? "border-primary/30 bg-primary/5 text-primary"
                    : "border-border bg-card text-muted-foreground",
              )}
            >
              {t(step.label)}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
