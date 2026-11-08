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
  createAgencyDeal,
  getAgencyContacts,
  getAgencyDeals,
  getAgencyProperties,
  updateAgencyDeal,
} from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/deals")({ component: DealsPage });

function DealsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    propertyId: "",
    contactId: "",
    amount: "",
    currency: "USD",
    transactionType: "SALE",
  });
  const deals = useQuery({ queryKey: ["agency", "deals"], queryFn: getAgencyDeals });
  const properties = useQuery({
    queryKey: ["agency", "properties", "deal-form"],
    queryFn: () => getAgencyProperties({ limit: 100 }),
  });
  const contacts = useQuery({
    queryKey: ["agency", "contacts", "deal-form"],
    queryFn: () => getAgencyContacts({ type: "CLIENT", limit: 100 }),
  });
  const create = useMutation({
    mutationFn: () =>
      createAgencyDeal({ ...form, amount: form.amount ? Number(form.amount) : undefined }),
    onSuccess: async () => {
      setOpen(false);
      setForm({
        title: "",
        propertyId: "",
        contactId: "",
        amount: "",
        currency: "USD",
        transactionType: "SALE",
      });
      await qc.invalidateQueries({ queryKey: ["agency", "deals"] });
      toast.success("Deal ajouté");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erreur"),
  });
  const stage = useMutation({
    mutationFn: ({ id, value }: { id: string; value: string }) =>
      updateAgencyDeal(id, { stage: value }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agency", "deals"] }),
  });
  return (
    <SectionCard
      titre="Pipeline des deals"
      description={`${deals.data?.total ?? 0} opportunité(s)`}
      action={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Nouveau deal</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer un deal</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4">
              <div>
                <Label>Titre</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Montant</Label>
                  <Input
                    type="number"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Devise</Label>
                  <Select
                    value={form.currency}
                    onValueChange={(v) => setForm({ ...form, currency: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="CDF">CDF</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                disabled={!form.propertyId || create.isPending}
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
            <TableHead>Deal</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Bien</TableHead>
            <TableHead>Montant</TableHead>
            <TableHead>Étape</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.data?.items.map((d) => (
            <TableRow key={d.id}>
              <TableCell className="font-medium">{d.title || "Sans titre"}</TableCell>
              <TableCell>{d.contact?.fullName || "—"}</TableCell>
              <TableCell>{d.property.reference}</TableCell>
              <TableCell>{d.amount ? `${Number(d.amount).toLocaleString("en-US")} ${d.currency || ""}` : "—"}</TableCell>
              <TableCell>
                <Select value={d.stage} onValueChange={(v) => stage.mutate({ id: d.id, value: v })}>
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["NEW", "QUALIFIED", "NEGOTIATION", "WON", "LOST"].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
          {!deals.data?.items.length && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Aucun deal
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </SectionCard>
  );
}
