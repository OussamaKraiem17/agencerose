import { Link } from "@tanstack/react-router";
import { House } from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

export function WorkspaceActions() {
  const { t } = useI18n();
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button variant="ghost" size="iconSm" asChild>
        <Link to="/" aria-label={t("error.goHome")} title={t("error.goHome")}>
          <House className="size-4" />
        </Link>
      </Button>
      <ThemeToggle />
    </div>
  );
}
