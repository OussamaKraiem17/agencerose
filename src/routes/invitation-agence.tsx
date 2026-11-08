import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, CheckCircle2, Loader2, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/app-context";
import { acceptAgencyInvitation, getAgencyInvitation } from "@/lib/api";

const roleLabels = {
  ADMIN: "Administrateur agence",
  MANAGER: "Manager",
  AGENT: "Agent",
} as const;

export const Route = createFileRoute("/invitation-agence")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search["token"] === "string" ? search["token"] : "",
  }),
  head: () => ({ meta: [{ title: "Invitation agence | AgenceRose" }] }),
  component: AgencyInvitationPage,
});

function AgencyInvitationPage() {
  const { token } = Route.useSearch();
  const { user, isAuthLoading, openAuth } = useApp();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const invitation = useQuery({
    queryKey: ["agency-invitation", token],
    queryFn: () => getAgencyInvitation(token),
    enabled: Boolean(token),
    retry: false,
  });
  const accept = useMutation({
    mutationFn: () => acceptAgencyInvitation(token),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["agency"] });
      toast.success(`Vous avez rejoint ${result.agency.name}`);
      await navigate({ to: "/agence", replace: true });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible d'accepter l'invitation"),
  });

  return (
    <div className="flex min-h-dvh flex-col bg-muted/30">
      <Header solid />
      <main className="grid flex-1 place-items-center px-4 pb-12 pt-28">
        <div className="w-full max-w-lg rounded-3xl border bg-card p-6 shadow-xl sm:p-8">
          {invitation.isLoading || isAuthLoading ? (
            <div className="grid min-h-64 place-items-center text-muted-foreground">
              <Loader2 className="size-7 animate-spin" />
            </div>
          ) : !token || invitation.error || !invitation.data ? (
            <div className="py-10 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-destructive/10 text-destructive">
                <ShieldCheck className="size-6" />
              </span>
              <h1 className="mt-4 text-xl font-bold">Invitation indisponible</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Cette invitation est invalide, expirée ou a déjà été utilisée.
              </p>
            </div>
          ) : (
            <>
              <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Building2 className="size-7" />
              </span>
              <p className="mt-6 text-xs font-bold uppercase tracking-wider text-primary">
                Invitation d'équipe
              </p>
              <h1 className="mt-2 text-2xl font-extrabold">
                Rejoignez {invitation.data.agency.name}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                L'agence vous invite à rejoindre son espace AgenceRose avec le rôle de{" "}
                <strong className="text-foreground">{roleLabels[invitation.data.role]}</strong>.
              </p>
              <div className="mt-6 space-y-3 rounded-2xl bg-muted/60 p-4 text-sm">
                <p className="flex items-center gap-2">
                  <Mail className="size-4 text-primary" /> {invitation.data.email}
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="size-4 text-primary" /> Valable jusqu'au{" "}
                  {new Date(invitation.data.expiresAt).toLocaleDateString("fr-FR")}
                </p>
              </div>
              {!user ? (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <Button variant="outline" onClick={() => openAuth("register")}>
                    Créer un compte
                  </Button>
                  <Button onClick={() => openAuth("login")}>Se connecter</Button>
                </div>
              ) : (
                <div className="mt-6">
                  {user.email.toLowerCase() !== invitation.data.email.toLowerCase() && (
                    <p className="mb-3 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                      Connectez-vous avec {invitation.data.email} pour accepter cette invitation.
                    </p>
                  )}
                  <Button
                    className="w-full"
                    disabled={
                      accept.isPending ||
                      user.email.toLowerCase() !== invitation.data.email.toLowerCase()
                    }
                    onClick={() => accept.mutate()}
                  >
                    {accept.isPending && <Loader2 className="size-4 animate-spin" />}
                    Accepter l'invitation
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
      <LazyAuthModal />
    </div>
  );
}
