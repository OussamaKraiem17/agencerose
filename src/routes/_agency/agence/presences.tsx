import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SectionCard } from "@/features/agency/components/ui";
import { getAgencyAttendance } from "@/lib/api";
export const Route = createFileRoute("/_agency/agence/presences")({ component: AttendancePage });
function AttendancePage() {
  const q = useQuery({ queryKey: ["agency", "attendance"], queryFn: getAgencyAttendance });
  return (
    <SectionCard titre="Présences de l'équipe" description="Historique de présence et activité">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Agent</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Horaires</TableHead>
            <TableHead>Tâches réalisées</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {q.data?.items.map((a) => (
            <TableRow key={a.id}>
              <TableCell>
                {a.agent.user.firstName} {a.agent.user.lastName}
              </TableCell>
              <TableCell>{new Date(a.date).toLocaleDateString("fr-FR")}</TableCell>
              <TableCell>{a.status}</TableCell>
              <TableCell>
                {a.clockIn
                  ? new Date(a.clockIn).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "—"}{" "}
                –{" "}
                {a.clockOut
                  ? new Date(a.clockOut).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "—"}
              </TableCell>
              <TableCell>{a.tasksDone}</TableCell>
            </TableRow>
          ))}
          {!q.data?.items.length && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Aucune présence
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </SectionCard>
  );
}
