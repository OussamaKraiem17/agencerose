import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { AlertTriangle, KeyRound, LogOut, Settings } from "lucide-react";
import { toast } from "sonner";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WorkspaceActions } from "@/components/layout/workspace-actions";
import { useApp } from "@/context/app-context";
import { changePassword, type AgencyContext } from "@/lib/api";

const titres: Record<string, { titre: string; groupe: string }> = {
  "/agence": { titre: "Tableau de bord", groupe: "Aperçu" },
  "/agence/profil": { titre: "Profil public", groupe: "Mon agence" },
  "/agence/equipe": { titre: "Équipe", groupe: "Mon agence" },
  "/agence/annonces": { titre: "Mes annonces", groupe: "Annonces" },
  "/agence/leads": { titre: "Leads", groupe: "Commercial" },
  "/agence/deals": { titre: "Deals", groupe: "Commercial" },
  "/agence/contacts": { titre: "Contacts", groupe: "Commercial" },
  "/agence/messages": { titre: "Messages", groupe: "Commercial" },
  "/agence/nouvelle-annonce": { titre: "Nouvelle annonce", groupe: "Annonces" },
  "/agence/agenda": { titre: "Agenda", groupe: "Commercial" },
  "/agence/taches": { titre: "Tâches", groupe: "Commercial" },
  "/agence/presences": { titre: "Présences", groupe: "Mon agence" },
  "/agence/commissions": { titre: "Commissions", groupe: "Finances" },
  "/agence/abonnement": { titre: "Abonnement", groupe: "Mon agence" },
  "/agence/statistiques": { titre: "Statistiques", groupe: "Aperçu" },
  "/agence/visibilite": { titre: "Visibilité", groupe: "Mon agence" },
  "/agence/import-export": { titre: "Import / Export", groupe: "Annonces" },
};

export function Topbar({
  member,
  quotas,
}: {
  member?: AgencyContext["member"];
  quotas?: AgencyContext["quotas"];
}) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const { signOut } = useApp();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const meta = titres[pathname] ?? { titre: "Espace Professionnel", groupe: "Aperçu" };
  const passwordMutation = useMutation({
    mutationFn: () => changePassword(passwords.current, passwords.next),
    onSuccess: () => {
      setPasswords({ current: "", next: "", confirm: "" });
      setPasswordOpen(false);
      toast.success("Mot de passe mis à jour");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Impossible de modifier le mot de passe",
      ),
  });

  const submitPassword = () => {
    if (!passwords.current) {
      toast.error("Saisissez votre mot de passe actuel");
      return;
    }
    if (passwords.next.length < 8) {
      toast.error("Le nouveau mot de passe doit contenir au moins 8 caractères");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      toast.error("Les nouveaux mots de passe ne correspondent pas");
      return;
    }
    passwordMutation.mutate();
  };

  const closePasswordDialog = () => {
    setPasswordOpen(false);
    setPasswords({ current: "", next: "", confirm: "" });
  };

  const logout = () => {
    void signOut().then(() => {
      toast.success("Vous êtes déconnecté");
      void navigate({ to: "/" });
    });
  };

  return (
    <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <SidebarTrigger className="-ml-1" />
        <div className="order-last w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
          <p className="hidden truncate text-xs text-muted-foreground md:block">
            Espace Professionnel <span className="mx-1">/</span> {meta.groupe}{" "}
            <span className="mx-1">/</span> <span className="text-foreground">{meta.titre}</span>
          </p>
          <h1 className="truncate font-display text-lg font-bold leading-tight">{meta.titre}</h1>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <WorkspaceActions />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Paramètres" title="Paramètres">
                <Settings className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => setPasswordOpen(true)}>
                <KeyRound className="size-4" />
                Changer le mot de passe
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={logout}
              >
                <LogOut className="size-4" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="flex items-center gap-2 rounded-xl border bg-card px-2 py-1.5 shadow-soft">
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                {(member?.name ?? "Utilisateur")
                  .split(/\s+/)
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="hidden leading-tight sm:block">
              <p className="max-w-32 truncate text-xs font-semibold">
                {member?.name ?? "Utilisateur"}
              </p>
              <p className="text-[0.68rem] text-muted-foreground">
                {member?.role ?? "Membre de l'agence"}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 border-t bg-warning/10 px-4 py-1.5 text-xs text-foreground/80">
        <AlertTriangle className="size-3.5 text-warning" />
        Quota d'annonces : {quotas?.listings.used ?? 0} / {quotas?.listings.limit ?? 0} utilisées —
        pensez à archiver les annonces inactives ou à passer au plan Premium.
      </div>

      <Dialog
        open={passwordOpen}
        onOpenChange={(open) => (open ? setPasswordOpen(true) : closePasswordDialog())}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Changer le mot de passe</DialogTitle>
            <DialogDescription>
              Saisissez votre mot de passe actuel puis choisissez un nouveau mot de passe.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              submitPassword();
            }}
          >
            <div className="grid gap-1.5">
              <Label htmlFor="agency-current-password">Mot de passe actuel</Label>
              <Input
                id="agency-current-password"
                type="password"
                autoComplete="current-password"
                value={passwords.current}
                onChange={(event) =>
                  setPasswords((current) => ({ ...current, current: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="agency-new-password">Nouveau mot de passe</Label>
              <Input
                id="agency-new-password"
                type="password"
                autoComplete="new-password"
                value={passwords.next}
                onChange={(event) =>
                  setPasswords((current) => ({ ...current, next: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="agency-confirm-password">Confirmer le mot de passe</Label>
              <Input
                id="agency-confirm-password"
                type="password"
                autoComplete="new-password"
                value={passwords.confirm}
                onChange={(event) =>
                  setPasswords((current) => ({ ...current, confirm: event.target.value }))
                }
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closePasswordDialog}>
                Annuler
              </Button>
              <Button type="submit" disabled={passwordMutation.isPending}>
                {passwordMutation.isPending ? "Modification..." : "Modifier le mot de passe"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </header>
  );
}
