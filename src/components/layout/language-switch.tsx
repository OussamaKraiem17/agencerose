import { useId } from "react";
import { motion } from "motion/react";

import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

type LanguageSwitchProps = {
  className?: string;
  inverted?: boolean;
};

export function LanguageSwitch({ className, inverted = false }: LanguageSwitchProps) {
  const { language, setLanguage, t } = useI18n();
  const layoutId = useId();

  return (
    <div
      role="radiogroup"
      aria-label={t("common.language")}
      className={cn(
        "isolate flex h-8 shrink-0 items-center gap-0.5 rounded-full border p-0.5 backdrop-blur-md",
        inverted ? "border-ink-foreground/20 bg-ink-foreground/10" : "border-border bg-muted/80",
        className,
      )}
    >
      {(["fr", "en"] as const).map((option) => {
        const selected = language === option;
        const languageName = option === "fr" ? t("common.french") : t("common.english");
        const flag = option === "fr" ? "\u{1f1eb}\u{1f1f7}" : "\u{1f1ec}\u{1f1e7}";

        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={languageName}
            title={languageName}
            onClick={() => setLanguage(option)}
            className={cn(
              "relative flex h-6 min-w-10 items-center justify-center gap-1 rounded-full px-2 text-[10px] font-bold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
              selected
                ? "text-primary-foreground"
                : inverted
                  ? "text-ink-foreground/75 hover:text-ink-foreground"
                  : "text-muted-foreground hover:text-foreground",
            )}
          >
            {selected ? (
              <motion.span
                layoutId={`language-switch-${layoutId}`}
                className="absolute inset-0 rounded-full bg-primary shadow-sm"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            ) : null}
            <span className="relative text-sm leading-none" aria-hidden="true">
              {flag}
            </span>
            <span className="relative">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
