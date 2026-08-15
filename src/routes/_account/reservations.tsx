import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PropertyMiniCard } from "@/features/account/components/property-card";
import { cancelAppointment, getMyAppointments, type Appointment } from "@/lib/api";

export const Route = createFileRoute("/_account/reservations")({
  head: () => ({ meta: [{ title: "Mes réservations | AgenceRose" }] }),
  component: ReservationsPage,
});

function statusLabel(status: Appointment["status"]) {
  return {
    REQUESTED: "Demandé",
    CONFIRMED: "Confirmé",
    REFUSED: "Refusé",
    RESCHEDULED: "À reprogrammer",
    CANCELLED: "Annulé",
    COMPLETED: "Terminé",
  }[status];
}

function ReservationsPage() {
  const queryClient = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["account", "appointments"],
    queryFn: getMyAppointments,
  });
  const cancel = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: async () => {
      toast.success("Rendez-vous annulé");
      await queryClient.invalidateQueries({ queryKey: ["account", "appointments"] });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible d’annuler ce rendez-vous"),
  });

  const upcoming = items.filter(
    (item) =>
      new Date(item.confirmedSlot ?? item.requestedSlot) >= new Date() &&
      item.status !== "CANCELLED",
  );
  const past = items.filter((item) => !upcoming.includes(item));

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Mes réservations</h1>
      {isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">Chargement…</p>
      ) : (
        <>
          <ReservationSection
            title="À venir"
            items={upcoming}
            onCancel={(id) => cancel.mutate(id)}
          />
          <ReservationSection title="Passées" items={past} onCancel={(id) => cancel.mutate(id)} />
        </>
      )}
    </main>
  );
}

function ReservationSection({
  title,
  items,
  onCancel,
}: {
  title: string;
  items: Appointment[];
  onCancel: (id: string) => void;
}) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold">{title}</h2>
      {items.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-card p-10 text-center shadow-[var(--shadow-soft)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary-soft">
            <CalendarClock className="h-6 w-6 text-primary" />
          </span>
          <p className="mt-3 text-sm text-muted-foreground">
            Aucun rendez-vous dans cette section.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {items.map((appointment) => {
            const date = new Date(appointment.confirmedSlot ?? appointment.requestedSlot);
            const canCancel = ["REQUESTED", "CONFIRMED", "RESCHEDULED"].includes(
              appointment.status,
            );
            return (
              <article
                key={appointment.id}
                className="flex flex-col gap-4 rounded-2xl bg-card p-5 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center sm:justify-between"
              >
                <PropertyMiniCard property={appointment.property} />
                <div className="flex flex-wrap items-center gap-4">
                  <div className="text-sm">
                    <p className="font-semibold">
                      {date.toLocaleDateString("fr-FR", { dateStyle: "full" })}
                    </p>
                    <p className="text-muted-foreground">
                      {date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                    {statusLabel(appointment.status)}
                  </span>
                  {canCancel && (
                    <Button
                      variant="outline"
                      className="rounded-full border-primary/40 font-semibold text-primary"
                      onClick={() => onCancel(appointment.id)}
                    >
                      Annuler
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
