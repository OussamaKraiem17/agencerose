import { type FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, LoaderCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAdminAgency, getAdminAgencies, type CreateAdminAgencyPayload } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/agences")({
  head: () => ({
    meta: [
      { title: "Agences actives — Administration Agence Rose" },
      {
        name: "description",
        content: "Suivi des agences partenaires : contrats, agents, annonces et abonnements.",
      },
      { property: "og:title", content: "Agences actives — Agence Rose" },
      {
        property: "og:description",
        content: "Gestion des partenariats agences de la plateforme Agence Rose.",
      },
    ],
  }),
  component: AgencesPage,
});

function AgencesPage() {
  const [formOpen, setFormOpen] = useState(false);
  const query = useQuery({ queryKey: ["admin", "agencies"], queryFn: getAdminAgencies });
  const agences = query.data ?? [];

  return (
    <>
      <PageHeader
        titre="Agences actives"
        code="AGY-005"
        description="Agences partenaires disposant d'un compte sur la plateforme."
        actions={<><Pastille>{agences.length} agences</Pastille><Button size="sm" onClick={() => setFormOpen(true)}><Plus className="size-4" /> Nouvelle agence</Button></>}
      />

      <Tableau>
        <thead>
          <tr>
            <Th>Agence</Th>
            <Th>Statut du contrat</Th>
            <Th>Vérification</Th>
            <Th>Agents</Th>
            <Th>Annonces actives</Th>
            <Th>Plan</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {agences.map((a) => (
            <tr key={a.id} className="transition-colors duration-200 hover:bg-secondary/60">
              <Td>
                <span className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-secondary">
                    <Building2 className="size-4 text-muted-foreground" />
                  </span>
                  <span>
                    <span className="block font-semibold">{a.name}</span>
                    <span className="text-[11px] text-muted-foreground">{a.id}</span>
                  </span>
                </span>
              </Td>
              <Td>
                <Pastille
                  ton={
                    a.partnershipStatus === "ACCEPTED"
                      ? "vert"
                      : a.partnershipStatus === "PENDING"
                        ? "or"
                        : "rouge"
                  }
                >
                  {a.partnershipStatus}
                </Pastille>
              </Td>
              <Td>{a.verificationStatus}</Td>
              <Td className="tabular-nums">{a._count.agents}</Td>
              <Td className="tabular-nums">{a._count.properties}</Td>
              <Td>
                <Pastille>{a.subscription?.plan?.name ?? "Aucun plan"}</Pastille>
              </Td>
              <Td className="text-right text-muted-foreground">
                {new Date(a.createdAt).toLocaleDateString("fr-FR")}
              </Td>
            </tr>
          ))}
        </tbody>
      </Tableau>
      <AgencyForm open={formOpen} onOpenChange={setFormOpen} />
    </>
  );
}

const emptyForm: CreateAdminAgencyPayload = { agencyName: "", firstName: "", lastName: "", email: "", phone: "", password: "", rccm: "", address: "", publicPhone: "", publicEmail: "" };

function AgencyForm({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const cache = useQueryClient();
  const [form, setForm] = useState<CreateAdminAgencyPayload>(emptyForm);
  const set = (field: keyof CreateAdminAgencyPayload, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const save = useMutation({
    mutationFn: createAdminAgency,
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: ["admin", "agencies"] });
      toast.success("Agence creee et verifiee automatiquement");
      setForm(emptyForm);
      onOpenChange(false);
    },
    onError: (error: Error) => toast.error(error.message || "Creation impossible"),
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.agencyName.trim() || !form.firstName.trim() || !form.lastName.trim()) return toast.error("Le nom de l'agence et le responsable sont obligatoires");
    if (!form.email?.trim() && !form.phone?.trim()) return toast.error("Ajoutez un email ou un telephone");
    if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/\d/.test(form.password)) return toast.error("Le mot de passe doit contenir 8 caracteres, une majuscule et un chiffre");
    save.mutate(Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === "string" ? value.trim() || undefined : value])) as CreateAdminAgencyPayload);
  };
  const field = (label: string, key: keyof CreateAdminAgencyPayload, type = "text") => <div className="grid gap-1.5"><Label>{label}</Label><Input type={type} value={form[key] ?? ""} onChange={(event) => set(key, event.target.value)} /></div>;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto"><DialogHeader><DialogTitle>Creer une agence</DialogTitle><DialogDescription>Le compte agence, son administrateur et son profil agent seront verifies automatiquement.</DialogDescription></DialogHeader><form className="grid gap-5" onSubmit={submit}><section className="grid gap-4"><h3 className="border-b pb-2 text-sm font-semibold">Agence</h3><div className="grid gap-4 sm:grid-cols-2">{field("Nom de l'agence *", "agencyName")}{field("RCCM", "rccm")}{field("Adresse", "address")}{field("Telephone public", "publicPhone", "tel")}{field("Email public", "publicEmail", "email")}</div></section><section className="grid gap-4"><h3 className="border-b pb-2 text-sm font-semibold">Administrateur de l'agence</h3><div className="grid gap-4 sm:grid-cols-2">{field("Prenom *", "firstName")}{field("Nom *", "lastName")}{field("Email", "email", "email")}{field("Telephone", "phone", "tel")}{field("Mot de passe *", "password", "password")}</div></section><DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button><Button type="submit" disabled={save.isPending}>{save.isPending && <LoaderCircle className="size-4 animate-spin" />} Creer et verifier</Button></DialogFooter></form></DialogContent></Dialog>;
}
