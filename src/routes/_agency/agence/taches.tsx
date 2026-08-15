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
import { createAgencyTask, getAgencyTasks, updateAgencyTask } from "@/lib/api";
export const Route = createFileRoute("/_agency/agence/taches")({ component: TasksPage });
function TasksPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", priority: "MEDIUM", dueAt: "" });
  const q = useQuery({ queryKey: ["agency", "tasks"], queryFn: getAgencyTasks });
  const create = useMutation({
    mutationFn: () =>
      createAgencyTask({
        ...form,
        dueAt: form.dueAt ? new Date(form.dueAt).toISOString() : undefined,
      }),
    onSuccess: async () => {
      setOpen(false);
      setForm({ title: "", priority: "MEDIUM", dueAt: "" });
      await qc.invalidateQueries({ queryKey: ["agency", "tasks"] });
      toast.success("Tâche ajoutée");
    },
  });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateAgencyTask(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agency", "tasks"] }),
  });
  return (
    <SectionCard
      titre="Tâches et relances"
      description={`${q.data?.total ?? 0} tâche(s)`}
      action={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Nouvelle tâche</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajouter une tâche</DialogTitle>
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
                <Label>Priorité</Label>
                <Select
                  value={form.priority}
                  onValueChange={(v) => setForm({ ...form, priority: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["URGENT", "HIGH", "MEDIUM", "LOW"].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Échéance</Label>
                <Input
                  type="datetime-local"
                  value={form.dueAt}
                  onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button disabled={!form.title || create.isPending} onClick={() => create.mutate()}>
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
            <TableHead>Tâche</TableHead>
            <TableHead>Priorité</TableHead>
            <TableHead>Échéance</TableHead>
            <TableHead>Statut</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {q.data?.items.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">{t.title}</TableCell>
              <TableCell>{t.priority}</TableCell>
              <TableCell>{t.dueAt ? new Date(t.dueAt).toLocaleString("fr-FR") : "—"}</TableCell>
              <TableCell>
                <Select
                  value={t.status}
                  onValueChange={(v) => update.mutate({ id: t.id, status: v })}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
          {!q.data?.items.length && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                Aucune tâche
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </SectionCard>
  );
}
