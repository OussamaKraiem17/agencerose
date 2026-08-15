import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SectionCard } from "@/features/agency/components/ui";
import {
  createAgencyViewing,
  getAgencyContacts,
  getAgencyProperties,
  getAgencyViewings,
  updateAgencyViewing,
} from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/agenda")({ component: ViewingsPage });
function ViewingsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ propertyId: "", contactId: "", requestedSlot: "", notes: "" });
  const q = useQuery({ queryKey: ["agency", "viewings"], queryFn: getAgencyViewings });
  const properties = useQuery({
    queryKey: ["agency", "properties", "viewing-form"],
    queryFn: () => getAgencyProperties({ limit: 100 }),
  });
  const contacts = useQuery({
    queryKey: ["agency", "contacts", "viewing-form"],
    queryFn: () => getAgencyContacts({ type: "CLIENT", limit: 100 }),
  });
  const create = useMutation({
    mutationFn: () =>
      createAgencyViewing({ ...form, requestedSlot: new Date(form.requestedSlot).toISOString() }),
    onSuccess: async () => {
      setOpen(false);
      setForm({ propertyId: "", contactId: "", requestedSlot: "", notes: "" });
      await qc.invalidateQueries({ queryKey: ["agency", "viewings"] });
      toast.success("Visite programmée");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erreur"),
  });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateAgencyViewing(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agency", "viewings"] }),
  });
  return (
    <SectionCard
      titre="Visites"
      description={`${q.data?.total ?? 0} rendez-vous`}
      action={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Programmer une visite</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouvelle visite</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4">
              <div>
                <Label>Bien</Label>
                <Select
                  value={form.propertyId}
                  onValueChange={(v) => setForm({ ...form, propertyId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.data?.items.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.reference} — {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Client</Label>
                <Select
                  value={form.contactId}
                  onValueChange={(v) => setForm({ ...form, contactId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {contacts.data?.items.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Date et heure</Label>
                <Input
                  type="datetime-local"
                  value={form.requestedSlot}
                  onChange={(e) => setForm({ ...form, requestedSlot: e.target.value })}
                />
              </div>
              <div>
                <Label>Notes</Label>
                <Input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                disabled={
                  !form.propertyId || !form.contactId || !form.requestedSlot || create.isPending
                }
                onClick={() => create.mutate()}
              >
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      }
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Bien</TableHead>
            <TableHead>Notes</TableHead>
            <TableHead>Statut</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {q.data?.items.map((v) => (
            <TableRow key={v.id}>
              <TableCell>{new Date(v.requestedSlot).toLocaleString("fr-FR")}</TableCell>
              <TableCell>
                {v.clientContact?.fullName ||
                  `${v.client?.firstName || ""} ${v.client?.lastName || ""}`.trim() ||
                  "—"}
              </TableCell>
              <TableCell>
                {v.property.reference} — {v.property.title}
              </TableCell>
              <TableCell>{v.notes || "—"}</TableCell>
              <TableCell>
                <Select
                  value={v.status}
                  onValueChange={(status) => update.mutate({ id: v.id, status })}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "REQUESTED",
                      "CONFIRMED",
                      "RESCHEDULED",
                      "COMPLETED",
                      "CANCELLED",
                      "NO_SHOW",
                    ].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
          {!q.data?.items.length && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Aucune visite
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </SectionCard>
  );
}
