import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, LogOut, Save, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHeader, Panneau } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { changePassword, getCurrentUser, updateCurrentUser } from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useApp } from "@/context/app-context";

export const Route = createFileRoute("/_admin/admin/parametrage")({
  component: SettingsPage,
});

type ProfileForm = {
  firstName: string;
  lastName: string;
  phone: string;
};

const emptyProfile: ProfileForm = {
  firstName: "",
  lastName: "",
  phone: "",
};

export function SettingsPage() {
  const navigate = useNavigate();
  const { signOut } = useApp();
  const queryClient = useQueryClient();
  const currentUser = useQuery({
    queryKey: ["auth", "current-user"],
    queryFn: getCurrentUser,
    staleTime: 30_000,
  });
  const [profile, setProfile] = useState<ProfileForm>(emptyProfile);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });

  useEffect(() => {
    if (!currentUser.data) return;
    setProfile({
      firstName: currentUser.data.firstName ?? "",
      lastName: currentUser.data.lastName ?? "",
      phone: currentUser.data.phone ?? "",
    });
  }, [currentUser.data]);

  const saveProfile = useMutation({
    mutationFn: () =>
      updateCurrentUser({
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        phone: profile.phone.trim(),
      }),
    onSuccess: async (user) => {
      queryClient.setQueryData(["auth", "current-user"], user);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["auth", "admin-access"] }),
        queryClient.invalidateQueries({ queryKey: ["auth", "current-user"] }),
      ]);
      toast.success("Profil mis à jour");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de modifier le profil"),
  });

  const savePassword = useMutation({
    mutationFn: () => changePassword(passwords.current, passwords.next),
    onSuccess: () => {
      setPasswords({ current: "", next: "", confirm: "" });
      toast.success("Mot de passe modifié");
    },
    onError: (error) =>
      toast.error(
        friendlyPasswordError(
          error instanceof Error ? error.message : "Impossible de modifier le mot de passe",
        ),
      ),
  });

  const submitProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (profile.firstName.trim().length < 2 || profile.lastName.trim().length < 2) {
      toast.error("Renseignez un prénom et un nom valides");
      return;
    }
    if (profile.phone.trim() && profile.phone.trim().length < 6) {
      toast.error("Le numéro de téléphone est trop court");
      return;
    }
    saveProfile.mutate();
  };

  const submitPassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
    if (passwords.current === passwords.next) {
      toast.error("Choisissez un nouveau mot de passe différent de l'ancien");
      return;
    }
    savePassword.mutate();
  };

  return (
    <>
      <PageHeader
        titre="Paramètres"
        description="Gérez vos informations personnelles et la sécurité de votre compte."
      />

      <Tabs defaultValue="profile" className="max-w-3xl">
        <TabsList>
          <TabsTrigger value="profile">
            <UserRound className="size-4" />
            Mon profil
          </TabsTrigger>
          <TabsTrigger value="security">
            <LockKeyhole className="size-4" />
            Mot de passe
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <Panneau className="p-5 sm:p-6">
            <form className="space-y-5" onSubmit={submitProfile}>
              <div>
                <h2 className="font-display text-base font-bold">Informations personnelles</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Ces informations apparaissent dans votre espace d'administration.
                </p>
              </div>

              {currentUser.isLoading ? (
                <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
                  <LoaderCircle className="size-4 animate-spin" />
                  Chargement du profil...
                </div>
              ) : currentUser.isError ? (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-3 text-sm text-destructive">
                  Impossible de charger votre profil.
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      id="admin-first-name"
                      label="Prénom"
                      value={profile.firstName}
                      onChange={(firstName) => setProfile((value) => ({ ...value, firstName }))}
                      autoComplete="given-name"
                    />
                    <Field
                      id="admin-last-name"
                      label="Nom"
                      value={profile.lastName}
                      onChange={(lastName) => setProfile((value) => ({ ...value, lastName }))}
                      autoComplete="family-name"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      id="admin-phone"
                      label="Téléphone"
                      value={profile.phone}
                      onChange={(phone) => setProfile((value) => ({ ...value, phone }))}
                      type="tel"
                      autoComplete="tel"
                      placeholder="Ex. +243 000 000 000"
                    />
                    <div className="grid gap-1.5">
                      <Label htmlFor="admin-email">Adresse email</Label>
                      <Input
                        id="admin-email"
                        type="email"
                        value={currentUser.data?.email ?? ""}
                        disabled
                      />
                      <p className="text-xs text-muted-foreground">
                        Adresse utilisée pour vous connecter
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end border-t pt-4">
                    <Button type="submit" disabled={saveProfile.isPending}>
                      {saveProfile.isPending ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Save className="size-4" />
                      )}
                      Enregistrer
                    </Button>
                  </div>
                </>
              )}
            </form>
          </Panneau>
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <Panneau className="p-5 sm:p-6">
            <form className="space-y-5" onSubmit={submitPassword}>
              <div>
                <h2 className="font-display text-base font-bold">Modifier le mot de passe</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Utilisez au moins 8 caractères pour votre nouveau mot de passe.
                </p>
              </div>

              <PasswordField
                id="admin-current-password"
                label="Mot de passe actuel"
                value={passwords.current}
                onChange={(current) => setPasswords((value) => ({ ...value, current }))}
                autoComplete="current-password"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <PasswordField
                  id="admin-new-password"
                  label="Nouveau mot de passe"
                  value={passwords.next}
                  onChange={(next) => setPasswords((value) => ({ ...value, next }))}
                  autoComplete="new-password"
                />
                <PasswordField
                  id="admin-confirm-password"
                  label="Confirmer le mot de passe"
                  value={passwords.confirm}
                  onChange={(confirm) => setPasswords((value) => ({ ...value, confirm }))}
                  autoComplete="new-password"
                />
              </div>

              <div className="flex justify-end border-t pt-4">
                <Button type="submit" disabled={savePassword.isPending}>
                  {savePassword.isPending ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <LockKeyhole className="size-4" />
                  )}
                  Modifier le mot de passe
                </Button>
              </div>
            </form>
          </Panneau>
        </TabsContent>
      </Tabs>

      <Panneau className="mt-5 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-destructive/25 p-5">
        <div>
          <h2 className="font-display text-base font-bold">Déconnexion</h2>
          <p className="mt-1 text-sm text-muted-foreground">Fermer la session sur cet appareil.</p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="destructive">
              <LogOut className="size-4" />
              Se déconnecter
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Se déconnecter maintenant ?</AlertDialogTitle>
              <AlertDialogDescription>
                Vous devrez vous reconnecter pour accéder à l'administration.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  void signOut().then(() => navigate({ to: "/", replace: true }));
                }}
              >
                <LogOut className="size-4" />
                Confirmer la déconnexion
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Panneau>
    </>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "tel";
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
      />
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          className="pr-10"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0"
          onClick={() => setVisible((value) => !value)}
          title={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </Button>
      </div>
    </div>
  );
}

function friendlyPasswordError(message: string) {
  if (message.toLowerCase().includes("current password is incorrect")) {
    return "Le mot de passe actuel est incorrect";
  }
  return message;
}
