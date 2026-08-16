import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/theme-context";
import { cn } from "@/lib/utils";

export function ThemeToggle({ inverted = false }: { inverted?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="iconSm"
      onClick={toggleTheme}
      className={cn(
        inverted && "text-ink-foreground hover:bg-ink-foreground/15 hover:text-ink-foreground",
      )}
      aria-label={dark ? "Activer le theme clair" : "Activer le theme sombre"}
      title={dark ? "Theme clair" : "Theme sombre"}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
