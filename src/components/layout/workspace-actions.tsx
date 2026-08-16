import { Link } from "@tanstack/react-router";
import { House } from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

export function WorkspaceActions() {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button variant="ghost" size="iconSm" asChild>
        <Link to="/" aria-label="Retour a l'accueil" title="Retour a l'accueil">
          <House className="size-4" />
        </Link>
      </Button>
      <ThemeToggle />
    </div>
  );
}
