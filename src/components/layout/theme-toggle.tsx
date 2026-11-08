import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/theme-context";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

export function ThemeToggle({ inverted = false }: { inverted?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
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
      aria-label={t(dark ? "theme.enableLight" : "theme.enableDark")}
      title={t(dark ? "theme.light" : "theme.dark")}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
