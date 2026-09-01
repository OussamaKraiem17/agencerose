import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { deleteAgentPhoto, getCurrentUser, updateCurrentUser, uploadAgentPhoto } from "@/lib/api";

export const Route = createFileRoute("/_account/profil")({
  head: () => ({ meta: [{ title: "Mon profil | AgenceRose" }] }),
  component: ProfilPage,
});

const languages = [
  { label: "Français", value: "fr", disabled: false },
  { label: "English", value: "en", disabled: true },
  { label: "Lingala", value: "ln", disabled: true },
];

function ProfilPage() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery({
    queryKey: ["account", "me"],
    queryFn: getCurrentUser,
  });
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    language: "fr",
    currency: "USD" as "USD" | "CDF",
    marketing: false,
    whatsapp: false,
  });
  const photoInput = useRef<HTMLInputElement>(null);
  const photoMutation = useMutation({
    mutationFn: (file: File) => uploadAgentPhoto(file),
    onSuccess: () => {
      toast.success("Photo de profil mise a jour");
      void queryClient.invalidateQueries({ queryKey: ["account", "me"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const removePhotoMutation = useMutation({
    mutationFn: deleteAgentPhoto,
    onSuccess: () => {
      toast.success("Photo de profil supprimee");
      void queryClient.invalidateQueries({ queryKey: ["account", "me"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  useEffect(() => {
    if (!user) return;
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? "",
      language: user.preferredLanguage,
      currency: user.preferredCurrency,
      marketing: user.consentMarketing,
      whatsapp: user.consentWhatsapp,
    });
  }, [user]);

  const update = useMutation({
    mutationFn: () =>
      updateCurrentUser({
        firstName: form.firstName,
        lastName: form.lastName,
        ...(form.phone ? { phone: form.phone } : {}),
        preferredLanguage: form.language,
        preferredCurrency: form.currency,
        consentMarketing: form.marketing,
        consentWhatsapp: form.whatsapp,
      }),
    onSuccess: async () => {
      toast.success("Modifications enregistrées");
      await queryClient.invalidateQueries({ queryKey: ["account", "me"] });
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Impossible d’enregistrer les modifications",
      ),
  });
  if (isLoading || !user)
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-sm text-muted-foreground">
        Chargement…
      </main>
    );
  const roles = user.roles.map((role) =>
    role === "CLIENT"
      ? "Client"
      : role === "OWNER"
        ? "Propriétaire"
        : role === "AGENT"
          ? "Agent"
          : "Promoteur",
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 lg:px-8">
      <section className="rounded-2xl bg-card p-6 shadow-[var(--shadow-soft)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex shrink-0 flex-col items-center gap-2">
            <span className="grid h-16 w-16 overflow-hidden place-items-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
              {user.agentProfile?.photoUrl ? (
                <img src={user.agentProfile.photoUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()
              )}
            </span>
            {user.agentProfile ? (
              <>
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) photoMutation.mutate(file);
                    event.target.value = "";
                  }}
                />
                <Button type="button" variant="outline" size="sm" onClick={() => photoInput.current?.click()} disabled={photoMutation.isPending}>
                  {photoMutation.isPending ? "Envoi..." : "Changer"}
                </Button>
                {user.agentProfile.photoUrl ? (
                  <Button type="button" variant="ghost" size="sm" onClick={() => removePhotoMutation.mutate()} disabled={removePhotoMutation.isPending}>
                    Supprimer
                  </Button>
                ) : null}
              </>
            ) : null}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {roles.map((role) => (
                <span
                  key={role}
                  className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-accent-foreground"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
      <form
        className="mt-6 space-y-6 rounded-2xl bg-card p-6 shadow-[var(--shadow-soft)]"
        onSubmit={(event) => {
          event.preventDefault();
          update.mutate();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName">Prénom</Label>
            <Input
              id="firstName"
              value={form.firstName}
              onChange={(event) => setForm({ ...form, firstName: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Nom</Label>
            <Input
              id="lastName"
              value={form.lastName}
              onChange={(event) => setForm({ ...form, lastName: event.target.value })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Langue préférée</Label>
          <div className="flex flex-wrap gap-2">
            {languages.map((language) => (
              <button
                key={language.value}
                type="button"
                disabled={language.disabled}
                onClick={() => setForm({ ...form, language: language.value })}
                className={
                  language.value === form.language
                    ? "rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
                    : "rounded-full border border-border px-4 py-2 text-sm font-medium"
                }
              >
                {language.label}
                {language.disabled && <span className="ml-2 text-[11px]">bientôt disponible</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Devise préférée</Label>
          <div className="flex gap-2">
            {(["USD", "CDF"] as const).map((currency) => (
              <button
                key={currency}
                type="button"
                onClick={() => setForm({ ...form, currency })}
                className={
                  currency === form.currency
                    ? "rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground"
                    : "rounded-full border border-border px-5 py-2 text-sm font-medium"
                }
              >
                {currency}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-4 border-t border-border pt-6">
          <ConsentRow
            label="Communications marketing"
            hint="Recevoir les nouveautés et offres d’AgenceRose"
            checked={form.marketing}
            onChange={(marketing) => setForm({ ...form, marketing })}
          />
          <ConsentRow
            label="Notifications WhatsApp"
            hint="Être contacté par WhatsApp au sujet de mes demandes"
            checked={form.whatsapp}
            onChange={(whatsapp) => setForm({ ...form, whatsapp })}
          />
        </div>
        <Button type="submit" disabled={update.isPending} className="rounded-full px-8 font-bold">
          Enregistrer
        </Button>
      </form>
    </main>
  );
}

function ConsentRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
