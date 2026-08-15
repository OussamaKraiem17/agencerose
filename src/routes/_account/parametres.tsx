import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import {
  changePassword,
  deleteCurrentUser,
  exportPersonalData,
  getNotificationPreferences,
  updateNotificationPreferences,
  type NotificationPreferences,
} from "@/lib/api";
import { useApp } from "@/context/app-context";

export const Route = createFileRoute("/_account/parametres")({
  head: () => ({ meta: [{ title: "Paramètres du compte | AgenceRose" }] }),
  component: ParametresPage,
});

function ParametresPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { signOut } = useApp();
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const { data: preferences } = useQuery({
    queryKey: ["account", "notification-preferences"],
    queryFn: getNotificationPreferences,
  });
  const updatePreferences = useMutation({
    mutationFn: (payload: Partial<NotificationPreferences>) =>
      updateNotificationPreferences(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["account", "notification-preferences"] });
      toast.success("Préférences enregistrées");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Impossible d’enregistrer les préférences",
      ),
  });
  const passwordMutation = useMutation({
    mutationFn: () => changePassword(passwords.current, passwords.next),
    onSuccess: () => {
      setPasswords({ current: "", next: "", confirm: "" });
      toast.success("Mot de passe mis à jour. Reconnectez-vous lors de la prochaine session.");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Impossible de modifier le mot de passe",
      ),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteCurrentUser,
    onSuccess: async () => {
      await signOut();
      toast.success("Votre compte a été supprimé");
      navigate({ to: "/" });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer le compte"),
  });

  const submitPassword = (): void => {
    if (passwords.next !== passwords.confirm) {
      toast.error("Les nouveaux mots de passe ne correspondent pas");
      return;
    }
    if (passwords.next.length < 8) {
      toast.error("Le nouveau mot de passe doit contenir au moins 8 caractères");
      return;
    }
    passwordMutation.mutate();
  };
  const downloadData = async () => {
    try {
      const data = await exportPersonalData();
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `agence-rose-donnees-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Vos données ont été téléchargées");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Export impossible");
    }
  };

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Paramètres</h1>
      <form
        className="space-y-4 rounded-2xl bg-card p-6 shadow-[var(--shadow-soft)]"
        onSubmit={(event) => {
          event.preventDefault();
          submitPassword();
        }}
      >
        <h2 className="text-lg font-bold">Sécurité</h2>
        <div className="space-y-2">
          <Label htmlFor="current">Mot de passe actuel</Label>
          <Input
            id="current"
            type="password"
            value={passwords.current}
            onChange={(event) => setPasswords({ ...passwords, current: event.target.value })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="new">Nouveau mot de passe</Label>
            <Input
              id="new"
              type="password"
              value={passwords.next}
              onChange={(event) => setPasswords({ ...passwords, next: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">Confirmation</Label>
            <Input
              id="confirm"
              type="password"
              value={passwords.confirm}
              onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })}
            />
          </div>
        </div>
        <Button
          type="submit"
          disabled={passwordMutation.isPending}
          className="rounded-full px-6 font-bold"
        >
          Mettre à jour
        </Button>
      </form>
      <section className="space-y-5 rounded-2xl bg-card p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg font-bold">Notifications</h2>
        {preferences && (
          <>
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Canaux
              </p>
              <PreferenceRow
                label="Email"
                checked={preferences.emailEnabled}
                onChange={(emailEnabled) => updatePreferences.mutate({ emailEnabled })}
              />
              <PreferenceRow
                label="SMS"
                checked={preferences.smsEnabled}
                onChange={(smsEnabled) => updatePreferences.mutate({ smsEnabled })}
              />
              <PreferenceRow
                label="WhatsApp"
                checked={preferences.whatsappEnabled}
                onChange={(whatsappEnabled) => updatePreferences.mutate({ whatsappEnabled })}
              />
            </div>
            <div className="space-y-4 border-t border-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Types d’événement
              </p>
              <PreferenceRow
                label="Nouveau message"
                checked={preferences.newMessageEnabled}
                onChange={(newMessageEnabled) => updatePreferences.mutate({ newMessageEnabled })}
              />
              <PreferenceRow
                label="Changement de statut d’une annonce"
                checked={preferences.listingStatusEnabled}
                onChange={(listingStatusEnabled) =>
                  updatePreferences.mutate({ listingStatusEnabled })
                }
              />
              <PreferenceRow
                label="Rappel de rendez-vous"
                checked={preferences.appointmentReminderEnabled}
                onChange={(appointmentReminderEnabled) =>
                  updatePreferences.mutate({ appointmentReminderEnabled })
                }
              />
            </div>
          </>
        )}
      </section>
      <section className="space-y-4 rounded-2xl bg-card p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg font-bold">Confidentialité</h2>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            className="rounded-full font-semibold"
            onClick={() => void downloadData()}
          >
            Télécharger mes données
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="rounded-full font-semibold">
                Supprimer mon compte
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer votre compte ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Cette action désactive définitivement votre compte et anonymise vos coordonnées.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-full">Annuler</AlertDialogCancel>
                <AlertDialogAction className="rounded-full" onClick={() => deleteMutation.mutate()}>
                  Confirmer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>
    </main>
  );
}

function PreferenceRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm font-medium">{label}</p>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
