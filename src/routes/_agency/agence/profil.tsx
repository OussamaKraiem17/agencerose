import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, Mail, Pencil, Phone } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/features/agency/components/ui";
import { deleteAgencyLogo, getAgencyContext, getMyAgency, updateMyAgency, uploadAgencyLogo } from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/profil")({ component: ProfilPage });

type ProfileForm = {
  name: string;
  description: string;
  phone: string;
  email: string;
};

const EMPTY_FORM: ProfileForm = {
  name: "",
  description: "",
  phone: "",
  email: "",
};

function ProfilPage() {
  const queryClient = useQueryClient();
  const agency = useQuery({ queryKey: ["agency", "profile"], queryFn: getMyAgency });
  const context = useQuery({ queryKey: ["agency", "context"], queryFn: getAgencyContext });
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const logoInput = useRef<HTMLInputElement>(null);
  const logoMutation = useMutation({
    mutationFn: (file: File) => uploadAgencyLogo(file),
    onSuccess: () => {
      toast.success("Logo mis a jour");
      void queryClient.invalidateQueries({ queryKey: ["agency", "profile"] });
      void queryClient.invalidateQueries({ queryKey: ["agency", "context"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const removeLogoMutation = useMutation({
    mutationFn: deleteAgencyLogo,
    onSuccess: () => {
      toast.success("Logo supprime");
      void queryClient.invalidateQueries({ queryKey: ["agency", "profile"] });
      void queryClient.invalidateQueries({ queryKey: ["agency", "context"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const fillForm = () => {
    if (!agency.data) return;
    setForm({
      name: agency.data.name ?? "",
      description: agency.data.description ?? "",
      phone: agency.data.publicPhone ?? "",
      email: agency.data.publicEmail ?? "",
    });
  };

  useEffect(fillForm, [agency.data]);

  const role = context.data?.member.role;
  const canEdit = role === "ADMIN" || role === "MANAGER";

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const cancel = () => {
    fillForm();
    setEditing(false);
  };

  const save = async () => {
    const name = form.name.trim();
    const description = form.description.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();

    if (name.length < 2) {
      toast.error("Le nom de l'agence doit contenir au moins 2 caractères");
      return;
    }
    if (description.length < 10) {
      toast.error("La description doit contenir au moins 10 caractères");
      return;
    }
    if (phone && phone.length < 3) {
      toast.error("Le numéro de téléphone est trop court");
      return;
    }

    setSaving(true);
    try {
      await updateMyAgency({
        name,
        description,
        publicPhone: phone || null,
        publicEmail: email || null,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["agency", "profile"] }),
        queryClient.invalidateQueries({ queryKey: ["agency", "context"] }),
      ]);
      setEditing(false);
      toast.success("Informations de l'agence mises à jour");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de modifier l'agence");
    } finally {
      setSaving(false);
    }
  };

  if (agency.isLoading || context.isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Chargement du profil agence...</div>;
  }

  if (agency.isError || context.isError || !agency.data) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Impossible de charger les informations de l'agence.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <SectionCard
        titre="Profil de l'agence"
        description="Informations présentées aux clients et aux visiteurs."
        action={
          canEdit && !editing ? (
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              <Pencil className="size-4" />
              Modifier
            </Button>
          ) : undefined
        }
      >
        <div className="mb-5 flex flex-wrap items-center gap-4 border-b pb-5">
          <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border bg-muted">
            {agency.data.logoUrl ? <img src={agency.data.logoUrl} alt="" className="h-full w-full object-contain" /> : <Building2 className="size-6 text-muted-foreground" />}
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={logoInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) logoMutation.mutate(file);
                event.target.value = "";
              }}
            />
            <Button type="button" size="sm" variant="outline" onClick={() => logoInput.current?.click()} disabled={logoMutation.isPending}>
              {logoMutation.isPending ? "Envoi..." : "Changer le logo"}
            </Button>
            {agency.data.logoUrl ? <Button type="button" size="sm" variant="ghost" onClick={() => removeLogoMutation.mutate()} disabled={removeLogoMutation.isPending}>Supprimer</Button> : null}
          </div>
        </div>
        {editing ? (
          <div className="space-y-5">
            <div className="grid gap-1.5">
              <Label htmlFor="agency-name">Nom de l'agence</Label>
              <Input
                id="agency-name"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                maxLength={160}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="agency-description">Description</Label>
              <Textarea
                id="agency-description"
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                rows={7}
                maxLength={800}
              />
              <p className="text-right text-xs text-muted-foreground">
                {form.description.length} / 800 caractères
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="agency-phone">Téléphone</Label>
                <Input
                  id="agency-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="+243 ..."
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="agency-email">Email</Label>
                <Input
                  id="agency-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="contact@agence.com"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <Button variant="outline" disabled={saving} onClick={cancel}>
                Annuler
              </Button>
              <Button disabled={saving} onClick={() => void save()}>
                {saving ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y">
            <div className="grid gap-3 py-5 first:pt-1 sm:grid-cols-[180px_1fr]">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Building2 className="size-4" />
                Nom
              </div>
              <p className="font-display text-lg font-bold">{agency.data.name}</p>
            </div>

            <div className="grid gap-3 py-5 sm:grid-cols-[180px_1fr]">
              <div className="text-sm font-medium text-muted-foreground">Description</div>
              <p className="whitespace-pre-wrap text-sm leading-6">
                {agency.data.description || "Aucune description renseignée."}
              </p>
            </div>

            <div className="grid gap-3 py-5 sm:grid-cols-[180px_1fr]">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Phone className="size-4" />
                Téléphone
              </div>
              <p className="text-sm font-medium">{agency.data.publicPhone || "Non renseigné"}</p>
            </div>

            <div className="grid gap-3 py-5 pb-1 sm:grid-cols-[180px_1fr]">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Mail className="size-4" />
                Email
              </div>
              <p className="break-all text-sm font-medium">
                {agency.data.publicEmail || "Non renseigné"}
              </p>
            </div>
          </div>
        )}

        {!canEdit ? (
          <p className="mt-5 border-t pt-4 text-xs text-muted-foreground">
            Seuls les administrateurs et managers de l'agence peuvent modifier ces informations.
          </p>
        ) : null}
      </SectionCard>
    </div>
  );
}
