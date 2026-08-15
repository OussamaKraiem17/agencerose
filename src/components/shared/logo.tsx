import logoImage from "../../../logo.jpg";
import { cn } from "@/lib/utils";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <img
        src={logoImage}
        alt="Logo AgenceRose"
        width={40}
        height={40}
        className="h-10 w-10 rounded-full object-cover"
      />
      <span
        className={cn(
          "font-display text-lg font-extrabold tracking-tight",
          inverted ? "text-ink-foreground" : "text-foreground",
        )}
      >
        Agence<span className="text-primary">Rose</span>
      </span>
    </span>
  );
}
