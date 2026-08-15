import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Mail, Phone, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panneau, Pastille, StatCard, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getAdminAppointments,
  getAdminAppointmentAssignees,
  updateAdminAppointment,
  type AdminAppointment,
  type AppointmentStatus,
} from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/visites")({
  head: () => ({ meta: [{ title: "Demandes de visite - Administration Agence Rose" }] }),
  component: AdminVisitsPage,
});

const statusLabels: Record<AppointmentStatus, string> = {
  REQUESTED: "Demandée",
  CONFIRMED: "Confirmée",
  REFUSED: "Refusée",
  RESCHEDULED: "À reprogrammer",
  CANCELLED: "Annulée",
  COMPLETED: "Terminée",
};

const statusTones: Record<AppointmentStatus, "neutre" | "rouge" | "orange" | "vert" | "info"> = {
  REQUESTED: "orange",
  CONFIRMED: "vert",
  REFUSED: "rouge",
  RESCHEDULED: "orange",
  CANCELLED: "neutre",
  COMPLETED: "info",
};

const dateTime = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );

function AdminVisitsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"ALL" | AppointmentStatus>("ALL");
  const query = useQuery({
    queryKey: ["admin", "appointments", filter],
    queryFn: () => getAdminAppointments(filter === "ALL" ? undefined : filter),
    refetchInterval: 30_000,
  });
  const assignees = useQuery({
    queryKey: ["admin", "appointments", "assignees"],
    queryFn: getAdminAppointmentAssignees,
    staleTime: 60_000,
  });
  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { status: AppointmentStatus; assignedInternalUserId?: string | null };
    }) => updateAdminAppointment(id, payload),
    onSuccess: async () => {
      toast.success("Demande de visite mise à jour");
      await queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Mise à jour impossible"),
  });

  const items = query.data?.items ?? [];
  const requested =
    filter === "ALL"
      ? (query.data?.requested ?? 0)
      : items.filter((item) => item.status === "REQUESTED").length;
  const confirmed = items.filter((item) => item.status === "CONFIRMED").length;
  const upcoming = items.filter(
    (item) =>
      ["REQUESTED", "CONFIRMED", "RESCHEDULED"].includes(item.status) &&
      new Date(item.confirmedSlot ?? item.requestedSlot) >= new Date(),
  ).length;

  return (
    <>
      <PageHeader
        titre="Demandes de visite"
        code="ADM-006"
        description="Centralisez les demandes envoyées depuis les annonces du site."
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCw className={query.isFetching ? "size-3.5 animate-spin" : "size-3.5"} />
            Actualiser
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Demandes reçues"
          valeur={String(query.data?.total ?? 0)}
          detail="Selon le filtre actif"
          ton="rouge"
        />
        <StatCard
          label="À traiter"
          valeur={String(requested)}
          detail="Nouvelles demandes"
          ton="or"
        />
        <StatCard
          label="Confirmées"
          valeur={String(confirmed)}
          detail="Créneaux validés"
          ton="vert"
        />
        <StatCard label="À venir" valeur={String(upcoming)} detail="Demandes non terminées" />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-muted-foreground">Statut</span>
        <Select value={filter} onValueChange={(value) => setFilter(value as typeof filter)}>
          <SelectTrigger className="h-8 w-48 text-xs">
            <SelectValue />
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
      </div>

      {query.isLoading ? (
        <Panneau className="grid min-h-56 place-items-center text-sm text-muted-foreground">
          Chargement des demandes…
        </Panneau>
      ) : query.error ? (
        <Panneau className="p-8 text-center text-sm text-destructive">
          Impossible de charger les demandes de visite.
        </Panneau>
      ) : (
        <Tableau>
          <thead>
            <tr>
              <Th>Demandeur</Th>
              <Th>Annonce</Th>
              <Th>Créneau demandé</Th>
              <Th>Reçue le</Th>
              <Th>Statut</Th>
              <Th>Responsable CRM</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <VisitRow
                key={item.id}
                item={item}
                assignees={assignees.data ?? []}
                onUpdate={(status) => update.mutate({ id: item.id, payload: { status } })}
                onAssign={(assignedInternalUserId) =>
                  update.mutate({
                    id: item.id,
                    payload: { status: item.status, assignedInternalUserId },
                  })
                }
              />
            ))}
            {!items.length ? (
              <tr>
                <Td colSpan={7} className="py-12 text-center text-muted-foreground">
                  Aucune demande de visite.
                </Td>
              </tr>
            ) : null}
          </tbody>
        </Tableau>
      )}
    </>
  );
}

function VisitRow({
  item,
  assignees,
  onUpdate,
  onAssign,
}: {
  item: AdminAppointment;
  assignees: Array<{ id: string; firstName: string; lastName: string; email?: string | null }>;
  onUpdate: (status: AppointmentStatus) => void;
  onAssign: (id: string | null) => void;
}) {
  const clientName =
    [item.client?.firstName, item.client?.lastName].filter(Boolean).join(" ") ||
    "Visiteur non identifié";
  const slot = item.confirmedSlot ?? item.requestedSlot;
  return (
    <tr className="hover:bg-secondary/40">
      <Td>
        <span className="block font-semibold">{clientName}</span>
        {item.client?.email ? (
          <a
            className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
            href={`mailto:${item.client.email}`}
          >
            <Mail className="size-3" />
            {item.client.email}
          </a>
        ) : null}
        {item.client?.phone ? (
          <a
            className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
            href={`tel:${item.client.phone}`}
          >
            <Phone className="size-3" />
            {item.client.phone}
          </a>
        ) : null}
      </Td>
      <Td>
        <span className="block max-w-56 truncate font-semibold">{item.property.title}</span>
        <span className="text-[11px] text-muted-foreground">
          {item.property.reference} ·{" "}
          {item.property.commune ?? item.property.city ?? "Localisation inconnue"}
        </span>
      </Td>
      <Td>
        <span className="flex items-center gap-1.5 whitespace-nowrap font-medium">
          <CalendarClock className="size-3.5 text-primary" />
          {dateTime(slot)}
        </span>
        {item.confirmedSlot ? (
          <span className="text-[11px] text-success">Créneau confirmé</span>
        ) : null}
      </Td>
      <Td className="whitespace-nowrap text-xs text-muted-foreground">
        {dateTime(item.createdAt)}
      </Td>
      <Td>
        <Pastille ton={statusTones[item.status]}>{statusLabels[item.status]}</Pastille>
      </Td>
      <Td>
        <Select
          value={item.assignedInternalUser?.id ?? "UNASSIGNED"}
          onValueChange={(value) => onAssign(value === "UNASSIGNED" ? null : value)}
        >
          <SelectTrigger className="h-8 w-44 text-xs">
            <SelectValue placeholder="Non affectée" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="UNASSIGNED">Non affectée</SelectItem>
            {assignees.map((assignee) => (
              <SelectItem key={assignee.id} value={assignee.id}>
                {[assignee.firstName, assignee.lastName].filter(Boolean).join(" ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Td>
      <Td className="text-right">
        <Select value={item.status} onValueChange={(value) => onUpdate(value as AppointmentStatus)}>
          <SelectTrigger className="h-8 w-40 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(statusLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Td>
    </tr>
  );
}
