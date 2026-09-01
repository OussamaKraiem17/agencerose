import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, Field, Page } from "@/components/crm/blocks";
import { CrmChoiceSelect } from "@/components/crm/choice-select";
import { StatusBadge, dateFr } from "@/components/crm/primitives";
import { Badge } from "@/components/ui/badge";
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
import { CRM_SALES_STAGES } from "@/data/crm-options";
import {
  createInternalCrmNote,
  deleteInternalCrmNote,
  getInternalCrmNotes,
  getMatchingOptions,
  updateInternalCrmNote,
  type InternalCrmNote,
  type InternalCrmNotePayload,
  type InternalCrmNoteResult,
  type InternalCrmNoteType,
} from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/notes")({
  head: () => ({ meta: [{ title: "Notes et journal d’appels — Agence Rose CRM" }] }),
  component: NotesPage,
});

const typeLabels: Record<InternalCrmNoteType, string> = {
  NOTE: "Note",
  OUTBOUND_CALL: "Appel sortant",
  INBOUND_CALL: "Appel entrant",
  WHATSAPP: "WhatsApp",
  MEETING: "Réunion",
  VISIT: "Visite",
  EMAIL: "Email",
};

const resultLabels: Record<InternalCrmNoteResult, string> = {
  ANSWERED: "Répondu",
  NO_ANSWER: "Sans réponse",
  CALL_BACK: "À rappeler",
  INVALID_NUMBER: "Numéro invalide",
  COMPLETED: "Terminé",
  OTHER: "Autre",
};

type FormState = {
  clientId: string;
  propertyId: string;
  type: InternalCrmNoteType;
  result: InternalCrmNoteResult | "NONE";
  summary: string;
  nextAction: string;
  importantReminder: string;
  followUpAt: string;
  updatedStatus: string;
  occurredAt: string;
};

function localDateTime(value = new Date()) {
  const offset = value.getTimezoneOffset() * 60_000;
  return new Date(value.getTime() - offset).toISOString().slice(0, 16);
}

function emptyForm(clientId = ""): FormState {
  return {
    clientId,
    propertyId: "NONE",
    type: "NOTE",
    result: "NONE",
    summary: "",
    nextAction: "",
    importantReminder: "",
    followUpAt: "",
    updatedStatus: "",
    occurredAt: localDateTime(),
  };
}

function formFromNote(note: InternalCrmNote): FormState {
  return {
    clientId: note.clientId,
    propertyId: note.propertyId ?? "NONE",
    type: note.type,
    result: note.result ?? "NONE",
    summary: note.summary,
    nextAction: note.nextAction ?? "",
    importantReminder: note.importantReminder ?? "",
    followUpAt: note.followUpAt ? localDateTime(new Date(note.followUpAt)) : "",
    updatedStatus: note.updatedStatus ?? "",
    occurredAt: localDateTime(new Date(note.occurredAt)),
  };
}

function optional(value: string) {
  return value.trim() || null;
}

function FormField({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid gap-1.5 ${className}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function NoteForm({
  open,
  onOpenChange,
  note,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  note?: InternalCrmNote | null;
}) {
  const queryClient = useQueryClient();
  const options = useQuery({
    queryKey: ["internal-crm", "matching", "options"],
    queryFn: getMatchingOptions,
    enabled: open,
  });
  const [form, setForm] = useState<FormState>(emptyForm());
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  useEffect(() => {
    if (!open) return;
    setForm(note ? formFromNote(note) : emptyForm(options.data?.clients[0]?.id));
  }, [note, open, options.data]);
  const save = useMutation({
    mutationFn: (payload: InternalCrmNotePayload) =>
      note ? updateInternalCrmNote(note.id, payload) : createInternalCrmNote(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["internal-crm", "notes"] });
      toast.success(note ? "Note modifiée" : "Note enregistrée");
      onOpenChange(false);
    },
    onError: (error: Error) => toast.error(error.message || "Impossible d’enregistrer la note"),
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.clientId) return toast.error("Sélectionnez un client");
    if (!form.summary.trim()) return toast.error("Ajoutez un résumé");
    save.mutate({
      clientId: form.clientId,
      propertyId: form.propertyId === "NONE" ? null : form.propertyId,
      type: form.type,
      result: form.result === "NONE" ? null : form.result,
      summary: form.summary.trim(),
      nextAction: optional(form.nextAction),
      importantReminder: optional(form.importantReminder),
      followUpAt: form.followUpAt ? new Date(form.followUpAt).toISOString() : null,
      updatedStatus: optional(form.updatedStatus),
      occurredAt: new Date(form.occurredAt).toISOString(),
    });
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{note ? "Modifier la note" : "Nouvelle note ou interaction"}</DialogTitle>
          <DialogDescription>
            Journal CRM associé au client et, si nécessaire, à un bien.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <FormField label="Client">
            <Select value={form.clientId} onValueChange={(value) => set("clientId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir un client" />
              </SelectTrigger>
              <SelectContent>
                {options.data?.clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Bien concerné">
            <Select value={form.propertyId} onValueChange={(value) => set("propertyId", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NONE">Aucun bien</SelectItem>
                {options.data?.properties.map((property) => (
                  <SelectItem key={property.id} value={property.id}>
                    {property.reference} · {property.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Type">
            <Select
              value={form.type}
              onValueChange={(value) => set("type", value as InternalCrmNoteType)}
            >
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
          </FormField>
          <FormField label="Résultat">
            <Select
              value={form.result}
              onValueChange={(value) => set("result", value as FormState["result"])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NONE">Non applicable</SelectItem>
                {Object.entries(resultLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Date et heure">
            <Input
              type="datetime-local"
              required
              value={form.occurredAt}
              onChange={(event) => set("occurredAt", event.target.value)}
            />
          </FormField>
          <FormField label="Statut mis à jour">
            <CrmChoiceSelect
              value={form.updatedStatus}
              onValueChange={(value) => set("updatedStatus", value)}
              options={CRM_SALES_STAGES}
              allowEmpty
              emptyLabel="Aucun changement"
            />
          </FormField>
          <FormField label="Résumé" className="sm:col-span-2">
            <Textarea
              className="min-h-28"
              required
              value={form.summary}
              onChange={(event) => set("summary", event.target.value)}
            />
          </FormField>
          <FormField label="Prochaine action">
            <Textarea
              value={form.nextAction}
              onChange={(event) => set("nextAction", event.target.value)}
            />
          </FormField>
          <FormField label="Rappel important">
            <Textarea
              value={form.importantReminder}
              onChange={(event) => set("importantReminder", event.target.value)}
            />
          </FormField>
          <FormField label="Prochain suivi">
            <Input
              type="datetime-local"
              value={form.followUpAt}
              onChange={(event) => set("followUpAt", event.target.value)}
            />
          </FormField>
          <DialogFooter className="self-end sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={save.isPending || options.isLoading}>
              {save.isPending && <LoaderCircle className="animate-spin" />}
              {note ? "Enregistrer" : "Créer la note"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function NotesPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<InternalCrmNote | null>(null);
  const [clientFilter, setClientFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const options = useQuery({
    queryKey: ["internal-crm", "matching", "options"],
    queryFn: getMatchingOptions,
  });
  const notes = useQuery({
    queryKey: ["internal-crm", "notes", clientFilter, typeFilter],
    queryFn: () =>
      getInternalCrmNotes({
        clientId: clientFilter === "ALL" ? undefined : clientFilter,
        type: typeFilter === "ALL" ? undefined : (typeFilter as InternalCrmNoteType),
        limit: 100,
      }),
  });
  const remove = useMutation({
    mutationFn: deleteInternalCrmNote,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["internal-crm", "notes"] });
      toast.success("Note supprimée");
    },
    onError: (error: Error) => toast.error(error.message || "Suppression impossible"),
  });
  const items = notes.data?.items ?? [];
  return (
    <Page>
      <Card
        titre="Journal chronologique"
        sousTitre={`${notes.data?.total ?? 0} entrée${notes.data?.total === 1 ? "" : "s"}`}
        action={
          <Btn
            variant="primary"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-3.5" /> Nouvelle note
          </Btn>
        }
      >
        <div className="grid gap-3 border-b bg-muted/20 p-4 sm:grid-cols-2">
          <Select value={clientFilter} onValueChange={setClientFilter}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les clients</SelectItem>
              {options.data?.clients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  {client.fullName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger>
              <SelectValue />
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
        {notes.isLoading ? (
          <div className="grid min-h-56 place-items-center">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : notes.isError ? (
          <div className="px-4 py-12 text-center text-sm text-destructive">
            Impossible de charger le journal.
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-muted-foreground">
            Aucune note enregistrée.
          </div>
        ) : (
          <ul className="divide-y divide-border/70">
            {items.map((note) => (
              <li
                key={note.id}
                className="grid gap-3 px-4 py-4 lg:grid-cols-[130px_1fr_280px_auto]"
              >
                <div className="text-xs text-muted-foreground">
                  <div className="font-semibold text-foreground">{dateFr(note.occurredAt)}</div>
                  <div>
                    {new Date(note.occurredAt).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <Badge variant="secondary" className="mt-2">
                    {typeLabels[note.type]}
                  </Badge>
                  {note.result && (
                    <div className="mt-1">
                      <StatusBadge value={resultLabels[note.result]} />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{note.summary}</div>
                  {note.nextAction && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Prochaine action : {note.nextAction}
                    </p>
                  )}
                  {note.importantReminder && (
                    <div className="mt-2 rounded-md border border-warning/40 bg-warning/10 px-2.5 py-2 text-xs text-warning-foreground dark:text-warning">
                      Rappel important : {note.importantReminder}
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                  <Field label="Client" value={note.client.fullName} />
                  <Field label="Bien" value={note.property?.title ?? "—"} />
                  <Field
                    label="Prochain suivi"
                    value={note.followUpAt ? dateFr(note.followUpAt) : "—"}
                  />
                  <Field
                    label="Statut"
                    value={note.updatedStatus ? <StatusBadge value={note.updatedStatus} /> : "—"}
                  />
                </div>
                <div className="flex items-start gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    title="Modifier"
                    onClick={() => {
                      setEditing(note);
                      setFormOpen(true);
                    }}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    title="Supprimer"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm("Supprimer cette note ?")) remove.mutate(note.id);
                    }}
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <NoteForm
        open={formOpen}
        note={editing}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
      />
    </Page>
  );
}
