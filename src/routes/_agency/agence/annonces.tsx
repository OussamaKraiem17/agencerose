import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, Copy, Archive, CalendarClock, Eye, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Pill, SectionCard, StatutAnnonceBadge } from "@/features/agency/components/ui";
import {
  archiveAgencyProperty,
  deleteAgencyProperty,
  duplicateAgencyProperty,
  getAgencyModerationHistory,
  getAgencyProperties,
  getAgencyPropertyDuplicates,
  scheduleAgencyProperty,
  type AgencyProperty,
} from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/annonces")({ component: AnnoncesPage });
const statusLabels: Record<string, string> = {
  DRAFT: "Brouillon",
  PENDING_VERIFICATION: "En attente de validation",
  PENDING_DOCUMENTS: "En attente de validation",
  PENDING_MANDATE: "En attente de validation",
  UNDER_REVIEW: "En attente de validation",
  CORRECTION_REQUESTED: "Correction demandée",
  REJECTED: "Rejeté",
  APPROVED: "Approuvé",
  PUBLISHED: "Publié",
  OPTIONED: "Optionné",
  SOLD_RENTED: "Vendu / Loué",
  SUSPENDED: "Suspendu",
  ARCHIVED: "Archivé",
};
const money = (property: AgencyProperty) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: property.currency,
    maximumFractionDigits: 0,
  }).format(Number(property.price));

function AnnoncesPage() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const [scheduleTarget, setScheduleTarget] = useState<AgencyProperty | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AgencyProperty | null>(null);
  const [publishAt, setPublishAt] = useState("");
  const properties = useQuery({
    queryKey: ["agency", "properties"],
    queryFn: () => getAgencyProperties({ limit: 100 }),
  });
  const duplicates = useQuery({
    queryKey: ["agency", "property-duplicates"],
    queryFn: getAgencyPropertyDuplicates,
  });
  const moderation = useQuery({
    queryKey: ["agency", "moderation-history"],
    queryFn: getAgencyModerationHistory,
  });
  const refresh = () => {
    void client.invalidateQueries({ queryKey: ["agency", "properties"] });
    void client.invalidateQueries({ queryKey: ["agency", "property-duplicates"] });
    void client.invalidateQueries({ queryKey: ["agency", "moderation-history"] });
    void client.invalidateQueries({ queryKey: ["agency", "dashboard"] });
    void client.invalidateQueries({ queryKey: ["agency", "context"] });
  };
  const mutate = useMutation({
    mutationFn: async ({
      action,
      property,
    }: {
      action: "duplicate" | "archive";
      property: AgencyProperty;
    }) =>
      action === "duplicate"
        ? duplicateAgencyProperty(property.id)
        : archiveAgencyProperty(property.id, "Archivée depuis l'espace agence"),
    onSuccess: (_, variables) => {
      toast.success(variables.action === "duplicate" ? "Annonce dupliquée" : "Annonce archivée");
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const schedule = useMutation({
    mutationFn: () => scheduleAgencyProperty(scheduleTarget!.id, new Date(publishAt).toISOString()),
    onSuccess: () => {
      toast.success("Publication programmée");
      setScheduleTarget(null);
      setPublishAt("");
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: () => deleteAgencyProperty(deleteTarget!.id),
    onSuccess: () => {
      toast.success("Annonce supprimée");
      setDeleteTarget(null);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  if (properties.isLoading || duplicates.isLoading || moderation.isLoading)
    return <div className="p-6 text-sm text-muted-foreground">Chargement des annonces…</div>;
  if (properties.error || duplicates.error || moderation.error)
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Impossible de charger les annonces de l'agence.
      </div>
    );
  const items = (properties.data?.items ?? []).filter((item) => item.status !== "ARCHIVED");
  const active = items.filter((item) => item.status === "PUBLISHED").length;
  const viewProperty = (propertyId: string) => {
    void navigate({ to: "/apercu-annonce", search: { propertyId } });
  };
  return (
    <>
      <Tabs defaultValue="annonces" className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <TabsList>
            <TabsTrigger value="annonces">Annonces ({properties.data?.total ?? 0})</TabsTrigger>
            <TabsTrigger value="moderation">Historique de modération</TabsTrigger>
          </TabsList>
          <Button asChild size="sm" className="ml-auto">
            <Link to="/agence/nouvelle-annonce">
              <Plus className="size-4" /> Nouvelle annonce
            </Link>
          </Button>
        </div>
        <TabsContent value="annonces" className="space-y-4">
          {(duplicates.data?.length ?? 0) > 0 && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-warning/40 bg-warning/10 px-4 py-3">
              <AlertTriangle className="size-4 text-warning" />
              <p className="text-sm">
                <span className="font-semibold">
                  {duplicates.data?.length} doublon(s) potentiel(s)
                </span>{" "}
                — vérifiez ces fiches avant publication.
              </p>
            </div>
          )}
          <SectionCard titre="Portefeuille d'annonces" description={`${active} annonces publiées`}>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[320px]">Annonce</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Favoris</TableHead>
                    <TableHead>Agent</TableHead>
                    <TableHead>Modifiée le</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((property) => (
                    <TableRow
                      key={property.id}
                      tabIndex={0}
                      className="cursor-pointer"
                      onClick={() => viewProperty(property.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          viewProperty(property.id);
                        }
                      }}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={property.media?.[0]?.url ?? "/favicon.svg"}
                            alt={property.title}
                            className="size-11 rounded-lg border object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{property.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {property.reference} · {property.commune ?? property.city ?? "—"} ·{" "}
                              {money(property)}
                              {property.duplicateOfId && (
                                <Pill tone="warning" className="ml-2">
                                  Doublon ?
                                </Pill>
                              )}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatutAnnonceBadge
                          statut={statusLabels[property.status] ?? property.status}
                        />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {property._count?.favorites ?? 0}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {property.agent
                          ? `${property.agent.user.firstName} ${property.agent.user.lastName}`
                          : "Non assignée"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {new Date(property.updatedAt).toLocaleDateString("fr-FR")}
                      </TableCell>
                      <TableCell
                        className="text-right"
                        onClick={(event) => event.stopPropagation()}
                        onKeyDown={(event) => event.stopPropagation()}
                      >
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              Actions
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link to="/apercu-annonce" search={{ propertyId: property.id }}>
                                <Eye className="size-4" /> Voir
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => mutate.mutate({ action: "duplicate", property })}
                            >
                              <Copy className="size-4" /> Dupliquer
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={
                                property.status !== "APPROVED" && property.status !== "PUBLISHED"
                              }
                              onClick={() => setScheduleTarget(property)}
                            >
                              <CalendarClock className="size-4" /> Programmer
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={property.status === "ARCHIVED"}
                              onClick={() => mutate.mutate({ action: "archive", property })}
                            >
                              <Archive className="size-4" /> Archiver
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => setDeleteTarget(property)}
                            >
                              <Trash2 className="size-4" /> Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </SectionCard>
        </TabsContent>
        <TabsContent value="moderation">
          <SectionCard
            titre="Historique de modération"
            description="Toutes les transitions de statut enregistrées pour les annonces de l'agence."
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Annonce</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {moderation.data?.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="text-sm font-medium">
                      {entry.property.reference} — {entry.property.title}
                    </TableCell>
                    <TableCell>
                      <Pill
                        tone={
                          entry.toStatus === "PUBLISHED" || entry.toStatus === "APPROVED"
                            ? "success"
                            : entry.toStatus === "REJECTED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {statusLabels[entry.toStatus] ?? entry.toStatus}
                      </Pill>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {entry.reason ?? "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right text-sm text-muted-foreground">
                      {new Date(entry.changedAt).toLocaleString("fr-FR")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>
      </Tabs>
      <Dialog
        open={Boolean(scheduleTarget)}
        onOpenChange={(open) => !open && setScheduleTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Programmer la publication</DialogTitle>
            <DialogDescription>{scheduleTarget?.title}</DialogDescription>
          </DialogHeader>
          <Input
            type="datetime-local"
            value={publishAt}
            onChange={(event) => setPublishAt(event.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleTarget(null)}>
              Annuler
            </Button>
            <Button disabled={!publishAt || schedule.isPending} onClick={() => schedule.mutate()}>
              Programmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer cette annonce ?</DialogTitle>
            <DialogDescription>
              « {deleteTarget?.title} » sera retirée du portefeuille de l'agence. Son historique
              restera conservé pour le suivi et la modération.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              {remove.isPending ? "Suppression…" : "Supprimer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
