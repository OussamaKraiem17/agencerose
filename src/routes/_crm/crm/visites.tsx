import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  CalendarCheck,
  CalendarClock,
  LoaderCircle,
  Mail,
  MessageSquare,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { Card, Kpi, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { Pill } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  confirmCrmAppointment,
  createConversation,
  getMyCrmAppointments,
  type AdminAppointment,
} from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/visites")({
  head: () => ({ meta: [{ title: "Visites à confirmer - Agence Rose CRM" }] }),
  component: CrmVisitsPage,
});

const dateTime = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );

function CrmVisitsPage() {
  const queryClient = useQueryClient();
  const [messageTarget, setMessageTarget] = useState<AdminAppointment | null>(null);
  const [message, setMessage] = useState("");
  const query = useQuery({
    queryKey: ["crm", "assigned-visits"],
    queryFn: getMyCrmAppointments,
    refetchInterval: 30_000,
  });
  const confirm = useMutation({
    mutationFn: confirmCrmAppointment,
    onSuccess: async () => {
      toast.success("Visite confirmée");
      await queryClient.invalidateQueries({ queryKey: ["crm", "assigned-visits"] });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Confirmation impossible"),
  });
  const send = useMutation({
    mutationFn: async () => {
      if (!messageTarget?.client?.id) throw new Error("Client indisponible");
      return createConversation({
        participantId: messageTarget.client.id,
        propertyId: messageTarget.property.id,
        message: message.trim(),
      });
    },
    onSuccess: () => {
      toast.success("Message envoyé au client");
      setMessageTarget(null);
      setMessage("");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Envoi impossible"),
  });

  const items = query.data ?? [];
  const today = items.filter(
    (item) => new Date(item.requestedSlot).toDateString() === new Date().toDateString(),
  ).length;
  const rescheduled = items.filter((item) => item.status === "RESCHEDULED").length;

  return (
    <Page>
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi
          label="À confirmer"
          value={String(items.length)}
          tone="or"
          icon={<CalendarClock className="size-4" />}
        />
        <Kpi
          label="Aujourd'hui"
          value={String(today)}
          tone="rouge"
          icon={<CalendarCheck className="size-4" />}
        />
        <Kpi
          label="À reprogrammer"
          value={String(rescheduled)}
          icon={<CalendarClock className="size-4" />}
        />
      </div>

      <Card
        titre="Visites qui me sont affectées"
        sousTitre="Demandes assignées par l'administration"
      >
        {query.isLoading ? (
          <div className="grid min-h-56 place-items-center text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" />
          </div>
        ) : query.error ? (
          <div className="px-4 py-12 text-center text-sm text-destructive">
            Impossible de charger les visites affectées.
          </div>
        ) : items.length ? (
          <Table>
            <thead>
              <tr>
                <Th>Client</Th>
                <Th>Annonce</Th>
                <Th>Créneau demandé</Th>
                <Th>Notes</Th>
                <Th>Statut</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <Tr key={item.id}>
                  <Td>
                    <div className="font-semibold">
                      {[item.client?.firstName, item.client?.lastName].filter(Boolean).join(" ") ||
                        "Client non identifié"}
                    </div>
                    {item.client?.email ? (
                      <a
                        href={`mailto:${item.client.email}`}
                        className="mt-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
                      >
                        <Mail className="size-3" /> {item.client.email}
                      </a>
                    ) : null}
                    {item.client?.phone ? (
                      <a
                        href={`tel:${item.client.phone}`}
                        className="mt-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
                      >
                        <Phone className="size-3" /> {item.client.phone}
                      </a>
                    ) : null}
                  </Td>
                  <Td>
                    <div className="max-w-56 truncate font-semibold">{item.property.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.property.reference} ·{" "}
                      {item.property.commune ?? item.property.city ?? "Localisation inconnue"}
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap">
                    <div className="flex items-center gap-1.5 font-medium">
                      <CalendarClock className="size-3.5 text-primary" />
                      {dateTime(item.requestedSlot)}
                    </div>
                  </Td>
                  <Td className="max-w-56 text-muted-foreground">{item.notes || "Aucune note"}</Td>
                  <Td>
                    <Pill tone={item.status === "RESCHEDULED" ? "rouge" : "or"}>
                      {item.status === "RESCHEDULED" ? "À reprogrammer" : "À confirmer"}
                    </Pill>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!item.client?.id}
                        onClick={() => {
                          setMessageTarget(item);
                          setMessage(
                            `Bonjour, concernant votre demande de visite pour « ${item.property.title} » : `,
                          );
                        }}
                      >
                        <MessageSquare className="size-3.5" /> Message
                      </Button>
                      <Button
                        size="sm"
                        disabled={confirm.isPending}
                        onClick={() => confirm.mutate(item.id)}
                      >
                        <CalendarCheck className="size-3.5" /> Confirmer
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <div className="px-4 py-14 text-center">
            <CalendarCheck className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-semibold">Aucune visite à confirmer</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Les nouvelles affectations apparaîtront ici.
            </p>
          </div>
        )}
      </Card>

      <Dialog
        open={Boolean(messageTarget)}
        onOpenChange={(open) => !open && setMessageTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Envoyer un message au client</DialogTitle>
            <DialogDescription>
              Le message sera associé à l'annonce {messageTarget?.property.reference}.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={6}
            maxLength={5000}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setMessageTarget(null)}>
              Annuler
            </Button>
            <Button disabled={!message.trim() || send.isPending} onClick={() => send.mutate()}>
              {send.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <MessageSquare className="size-4" />
              )}
              Envoyer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
