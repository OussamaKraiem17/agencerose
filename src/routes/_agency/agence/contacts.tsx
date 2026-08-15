import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ContactRound, Home, Mail, Search, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { NewClientDialog, NewOwnerDialog } from "@/features/agency/components/NewClientDialog";
import { Pill, SectionCard } from "@/features/agency/components/ui";
import { deleteAgencyContact, getAgencyContacts, type AgencyContact } from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/contacts")({
  head: () => ({ meta: [{ title: "Contacts CRM - AgenceRose" }] }),
  component: AgencyContactsPage,
});

function AgencyContactsPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"ALL" | AgencyContact["type"]>("ALL");
  const contactsQuery = useQuery({
    queryKey: ["agency", "contacts", type, query],
    queryFn: () =>
      getAgencyContacts({
        type: type === "ALL" ? undefined : type,
        query: query.trim() || undefined,
        limit: 100,
      }),
  });
  const remove = useMutation({
    mutationFn: deleteAgencyContact,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["agency", "contacts"] });
      toast.success("Contact supprimé");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer le contact"),
  });
  const contacts = contactsQuery.data?.items ?? [];
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Metric
          icon={ContactRound}
          label="Tous les contacts"
          value={contactsQuery.data?.total ?? 0}
        />
        <Metric
          icon={Users}
          label="Clients affichés"
          value={contacts.filter((c) => c.type === "CLIENT").length}
        />
        <Metric
          icon={Home}
          label="Propriétaires affichés"
          value={contacts.filter((c) => c.type === "OWNER").length}
        />
      </div>
      <SectionCard
        titre="Contacts CRM"
        description="Clients et propriétaires gérés par votre agence"
        action={
          <div className="flex gap-2">
            <NewOwnerDialog />
            <NewClientDialog />
          </div>
        }
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par nom, email ou téléphone"
              className="pl-9"
            />
          </div>
          <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
            <SelectTrigger className="w-full sm:w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les contacts</SelectItem>
              <SelectItem value="CLIENT">Clients</SelectItem>
              <SelectItem value="OWNER">Propriétaires</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contact</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Coordonnées</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead>Ajouté le</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contactsQuery.isLoading ? (
                <TableRow>
                  <TableCell colSpan={6}>Chargement...</TableCell>
                </TableRow>
              ) : contacts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    Aucun contact trouvé.
                  </TableCell>
                </TableRow>
              ) : (
                contacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell className="font-semibold">{contact.fullName}</TableCell>
                    <TableCell>
                      <Pill tone={contact.type === "OWNER" ? "info" : "neutral"}>
                        {contact.type === "OWNER" ? "Propriétaire" : "Client"}
                      </Pill>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        {contact.email && (
                          <p className="flex items-center gap-1.5">
                            <Mail className="size-3.5" />
                            {contact.email}
                          </p>
                        )}
                        {contact.phone || "—"}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-64 truncate text-sm text-muted-foreground">
                      {contact.notes || "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {new Date(contact.createdAt).toLocaleDateString("fr-FR")}
                    </TableCell>
                    <TableCell className="text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label="Supprimer le contact">
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer ce contact ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Le contact sera retiré définitivement du CRM.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground"
                              onClick={() => remove.mutate(contact.id)}
                            >
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </SectionCard>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold">{value}</p>
    </div>
  );
}
