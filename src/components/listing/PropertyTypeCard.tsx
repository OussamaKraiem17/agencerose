import { motion } from "motion/react";
import { Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

interface PropertyTypeCardProps {
  label: string;
  icon: LucideIcon;
  selected: boolean;
  onSelect: () => void;
}

export function PropertyTypeCard({ label, icon: Icon, selected, onSelect }: PropertyTypeCardProps) {
  const { t } = useI18n();
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={cn(
        "relative flex h-32 flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-colors",
        selected
          ? "border-primary bg-primary text-primary-foreground shadow-lg"
          : "border-border hover:border-primary/40 hover:shadow-md",
      )}
    >
      {selected && (
        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary-foreground">
          <Check className="h-3 w-3 text-primary" />
        </span>
      )}
      <Icon className={cn("h-7 w-7", selected ? "" : "text-primary")} />
      <span className="text-sm font-medium">{t(label)}</span>
    </motion.button>
  );
}
