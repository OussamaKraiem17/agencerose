import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { acceptInternalStaffInvitation, getInternalStaffInvitation } from "@/lib/api";
import { useApp } from "@/context/app-context";
import { Header } from "@/components/layout/header";
import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";

export const Route = createFileRoute("/invitation-staff")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search["token"] === "string" ? search["token"] : "",
  }),
  component: InvitationStaffPage,
});

function InvitationStaffPage() {
  const { token } = Route.useSearch();
  const navigate = useNavigate();
  const { openAuth } = useApp();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const invitation = useQuery({
    queryKey: ["staff-invitation", token],
    queryFn: () => getInternalStaffInvitation(token),
    enabled: Boolean(token),
    retry: false,
  });
  const accept = useMutation({
    mutationFn: () => acceptInternalStaffInvitation(token, { firstName, lastName, password }),
    onSuccess: () => {
      // The invitation creates the account but does not authenticate the user.
      // Return to the main page, where the shared login modal is mounted.
      void navigate({ to: "/", replace: true }).then(() => openAuth("login"));
    },
  });
  return (
    <>
      <Header solid />
      <main className="mx-auto grid min-h-screen max-w-xl place-items-center px-4 pb-12 pt-28">
        <div className="w-full rounded-2xl border bg-card p-6 shadow-card">
          {invitation.isLoading ? (
            <LoaderCircle className="mx-auto size-5 animate-spin" />
          ) : invitation.isError || !token ? (
            <div className="text-center">
              <h1 className="font-display text-xl font-bold">Invitation invalide</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Ce lien a expiré ou a déjà été utilisé.
              </p>
            </div>
          ) : accept.isSuccess ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto size-10 text-success" />
              <h1 className="mt-3 font-display text-xl font-bold">Compte créé</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Vous pouvez maintenant vous connecter.
              </p>
            </div>
          ) : (
            <>
              <h1 className="font-display text-xl font-bold">Rejoindre l'équipe Agence Rose</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Invitation pour {invitation.data?.email}
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label>Prénom</Label>
                  <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label>Nom</Label>
                  <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
                <div className="grid gap-1.5 sm:col-span-2">
                  <Label>Mot de passe</Label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    8 caractères, une majuscule et un chiffre minimum.
                  </p>
                </div>
              </div>
              {accept.isError && (
                <p className="mt-3 text-sm text-destructive">{accept.error.message}</p>
              )}
              <Button
                className="mt-5 w-full"
                disabled={accept.isPending || !firstName || !lastName || !password}
                onClick={() => accept.mutate()}
              >
                {accept.isPending && <LoaderCircle className="size-4 animate-spin" />} Créer mon
                compte
              </Button>
            </>
          )}
        </div>
      </main>
      <LazyAuthModal />
    </>
  );
}
