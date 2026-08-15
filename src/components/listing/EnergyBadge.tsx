import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { ENERGY_COLORS, type EnergyClass } from "@/data/listing";

interface EnergyBadgeProps {
  value: EnergyClass;
  selected?: boolean;
  size?: "sm" | "md";
  onClick?: () => void;
}

export function EnergyBadge({ value, selected, size = "md", onClick }: EnergyBadgeProps) {
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      style={{ backgroundColor: ENERGY_COLORS[value] }}
      className={cn(
        "inline-flex items-center justify-center rounded-xl font-bold text-white shadow-sm transition-all",
        size === "md" ? "h-14 w-14 text-lg" : "h-9 w-9 text-sm",
        onClick && "hover:scale-105 hover:shadow-md",
        selected
          ? "ring-2 ring-foreground ring-offset-2 ring-offset-card"
          : onClick && "opacity-55 hover:opacity-100",
      )}
    >
      {value}
    </Tag>
  );
}
