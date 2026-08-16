import { FormEvent, useState } from "react";
import { useDeferredValue } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, ChevronLeft, ChevronRight, LoaderCircle, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createAdminCrmFollowUp,
  getAdminCrmFollowUpOptions,
  getAdminCrmFollowUps,
  type AdminCrmFollowUp,
  type CreateAdminCrmFollowUpPayload,
  type InternalCrmFollowUpStatus,
  type InternalCrmFollowUpType,
} from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/follow-ups")({
  head: () => ({ meta: [{ title: "Relances CRM - Administration Agence Rose" }] }),
  component: AdminFollowUpsPage,
});

const typeLabels: Record<InternalCrmFollowUpType, string> = {
  CALL: "Appel",
  WHATSAPP: "WhatsApp",
  MEETING: "Réunion",
  VISIT: "Visite",
  OWNER_CONFIRMATION: "Confirmation propriétaire",
  PAYMENT_FOLLOW_UP: "Suivi paiement",
  GENERAL_REMINDER: "Rappel général",
};
const statusLabels: Record<InternalCrmFollowUpStatus, string> = {
  PENDING: "À faire",
  COMPLETED: "Fait",
  POSTPONED: "Reporté",
  CANCELLED: "Annulé",
};
const dateTime = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );
const localDateTime = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function statusFor(item: AdminCrmFollowUp): string {
  if (item.status === "PENDING" && new Date(item.dueAt) < new Date()) return "En retard";
  return statusLabels[item.status];
}

function AdminFollowUpsPage() {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [assigneeId, setAssigneeId] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const limit = 25;
  const query = useQuery({
    queryKey: ["admin", "crm-follow-ups", deferredSearch, assigneeId, status, type, page],
    queryFn: () =>
      getAdminCrmFollowUps({
        q: deferredSearch.trim(),
        assigneeId: assigneeId === "ALL" ? undefined : assigneeId,
        status: status === "ALL" ? undefined : (status as InternalCrmFollowUpStatus),
        type: type === "ALL" ? undefined : (type as InternalCrmFollowUpType),
        page,
        limit,
      }),
    placeholderData: (previous) => previous,
  });
  const data = query.data;
  const options = useQuery({
    queryKey: ["admin", "crm-follow-ups", "options"],
    queryFn: getAdminCrmFollowUpOptions,
  });
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / limit));

  return (
    <>
      <PageHeader
        titre="Relances et tâches CRM"
        description="Suivez les tâches de toute l'équipe et affectez de nouvelles actions aux membres CRM."
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="size-4" /> Nouvelle tâche
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Kpi label="Toutes" value={data?.counts.all ?? 0} />
        <Kpi label="À faire" value={data?.counts.pending ?? 0} tone="or" />
        <Kpi label="En retard" value={data?.counts.overdue ?? 0} tone="red" />
        <Kpi label="Faites" value={data?.counts.completed ?? 0} tone="green" />
        <Kpi label="Reportées" value={data?.counts.postponed ?? 0} />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-64 flex-1 sm:max-w-md">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Client, tâche ou membre..."
            className="h-8 pl-8 text-[13px]"
          />
        </div>
        <Select
          value={assigneeId}
          onValueChange={(value) => {
            setAssigneeId(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 w-52 text-xs">
            <SelectValue placeholder="Membre CRM" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les membres</SelectItem>
            {options.data?.members.map((member) => (
              <SelectItem key={member.id} value={member.id}>
                {[member.firstName, member.lastName].filter(Boolean).join(" ") || member.email}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les statuts</SelectItem>
            {Object.entries(statusLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={type}
          onValueChange={(value) => {
            setType(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 w-44 text-xs">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les types</SelectItem>
            {Object.entries(typeLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {query.isLoading ? (
        <div className="grid min-h-72 place-items-center text-muted-foreground">
          <LoaderCircle className="size-5 animate-spin" />
        </div>
      ) : (
        <Tableau>
          <thead>
            <tr>
              <Th>Client</Th>
              <Th>Membre responsable</Th>
              <Th>Action</Th>
              <Th>Échéance</Th>
              <Th>Statut</Th>
              <Th>Notes</Th>
            </tr>
          </thead>
          <tbody>
            {data?.items.length ? (
              data.items.map((item) => <FollowUpRow key={item.id} item={item} />)
            ) : (
              <tr>
                <td colSpan={6} className="py-12 text-center text-muted-foreground">
                  Aucune tâche trouvée.
                </td>
              </tr>
            )}
          </tbody>
        </Tableau>
      )}

      {data && data.total > 0 ? (
        <div className="mt-3 flex items-center justify-between text-[12px] text-muted-foreground">
          <span>
            {data.total} tâche{data.total === 1 ? "" : "s"} - page {page} sur {pages}
          </span>
          <div className="flex gap-1">
            <Button
              size="icon"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
              title="Page précédente"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              disabled={page >= pages}
              onClick={() => setPage((value) => value + 1)}
              title="Page suivante"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
      <CreateFollowUpDialog open={open} onOpenChange={setOpen} options={options.data} />
    </>
  );
}

function Kpi({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number;
  tone?: "neutral" | "or" | "red" | "green";
}) {
  const color =
    tone === "red"
      ? "text-primary"
      : tone === "green"
        ? "text-success"
        : tone === "or"
          ? "text-gold-foreground dark:text-gold"
          : "text-foreground";
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2">
      <p className="text-[10px] font-semibold uppercase text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function FollowUpRow({ item }: { item: AdminCrmFollowUp }) {
  const assignee =
    [item.assignee?.firstName, item.assignee?.lastName].filter(Boolean).join(" ") ||
    item.assignee?.email ||
    "Membre CRM";
  const currentStatus = statusFor(item);
  return (
    <tr
      className={`transition-colors hover:bg-secondary/60 ${currentStatus === "En retard" ? "bg-primary/5" : ""}`}
    >
      <Td>
        <span className="block font-semibold">{item.client.fullName}</span>
        <span className="text-[11px] text-muted-foreground">
          {item.client.phone || "Contact non renseigné"}
        </span>
      </Td>
      <Td>
        <span className="block font-medium">{assignee}</span>
        <span className="text-[11px] text-muted-foreground">
          {roleLabel(item.assignee?.internalRole)}
        </span>
      </Td>
      <Td>
        <Pastille ton="info">{typeLabels[item.type]}</Pastille>
        <p className="mt-1 max-w-64 truncate text-xs text-muted-foreground">{item.reason}</p>
      </Td>
      <Td className="whitespace-nowrap">{dateTime(item.dueAt)}</Td>
      <Td>
        <Pastille
          ton={
            currentStatus === "En retard"
              ? "rouge"
              : item.status === "COMPLETED"
                ? "vert"
                : item.status === "POSTPONED"
                  ? "orange"
                  : "neutre"
          }
        >
          {currentStatus}
        </Pastille>
      </Td>
      <Td className="max-w-56 truncate text-xs text-muted-foreground">{item.result || "-"}</Td>
    </tr>
  );
}

function roleLabel(role?: string | null) {
  return role === "MANAGER"
    ? "Responsable CRM"
    : role === "MODERATOR"
      ? "Modérateur"
      : role === "FINANCE"
        ? "Équipe financière"
        : "Membre CRM";
}

function CreateFollowUpDialog({
  open,
  onOpenChange,
  options,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options?: {
    members: Array<{
      id: string;
      firstName?: string | null;
      lastName?: string | null;
      email?: string | null;
    }>;
    clients: Array<{ id: string; fullName: string }>;
    properties: Array<{ id: string; reference: string; title: string }>;
  };
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    assigneeId: "",
    clientId: "",
    propertyId: "NONE",
    type: "CALL" as InternalCrmFollowUpType,
    reason: "",
    dueAt: localDateTime(),
  });
  const set = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const create = useMutation({
    mutationFn: (payload: CreateAdminCrmFollowUpPayload) => createAdminCrmFollowUp(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "crm-follow-ups"] });
      toast.success("Tâche affectée au membre CRM");
      onOpenChange(false);
      setForm({
        assigneeId: "",
        clientId: "",
        propertyId: "NONE",
        type: "CALL",
        reason: "",
        dueAt: localDateTime(),
      });
    },
    onError: (error: Error) => toast.error(error.message || "Impossible de créer la tâche"),
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.assigneeId || !form.clientId || !form.reason.trim())
      return toast.error("Choisissez un membre, un client et une action");
    create.mutate({
      assigneeId: form.assigneeId,
      clientId: form.clientId,
      propertyId: form.propertyId === "NONE" ? null : form.propertyId,
      type: form.type,
      reason: form.reason.trim(),
      dueAt: new Date(form.dueAt).toISOString(),
    });
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nouvelle tâche CRM</DialogTitle>
          <DialogDescription>Affectez une action à un membre de l'équipe CRM.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <Field label="Membre responsable">
            <Select value={form.assigneeId} onValueChange={(value) => set("assigneeId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir un membre" />
              </SelectTrigger>
              <SelectContent>
                {options?.members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {[member.firstName, member.lastName].filter(Boolean).join(" ") || member.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Client">
            <Select value={form.clientId} onValueChange={(value) => set("clientId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir un client" />
              </SelectTrigger>
              <SelectContent>
                {options?.clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Type d'action">
            <Select value={form.type} onValueChange={(value) => set("type", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(typeLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Date et heure">
            <Input
              type="datetime-local"
              required
              value={form.dueAt}
              onChange={(event) => set("dueAt", event.target.value)}
            />
          </Field>
          <Field label="Bien concerné" wide>
            <Select value={form.propertyId} onValueChange={(value) => set("propertyId", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NONE">Aucun bien</SelectItem>
                {options?.properties.map((property) => (
                  <SelectItem key={property.id} value={property.id}>
                    {property.reference} - {property.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Action à réaliser" wide>
            <Textarea
              required
              value={form.reason}
              onChange={(event) => set("reason", event.target.value)}
              placeholder="Ex. rappeler le client pour confirmer la visite"
            />
          </Field>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <CalendarClock className="size-4" />
              )}{" "}
              Affecter la tâche
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`grid gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
