import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { PageHeader, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { getAdminModerationHistory } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/historique")({ component: HistoryPage });
function HistoryPage() {
  const query = useQuery({
    queryKey: ["admin", "moderation-history"],
    queryFn: getAdminModerationHistory,
  });
  const items = query.data ?? [];
  return (
    <>
      <PageHeader
        titre="Historique de modération"
        description="Transitions de statut enregistrées dans la base."
        actions={
          <Pastille>
            <Lock className="size-3" /> Lecture seule
          </Pastille>
        }
      />
      <Tableau>
        <thead>
          <tr>
            <Th>Annonce</Th>
            <Th>Avant</Th>
            <Th>Après</Th>
            <Th>Motif</Th>
            <Th>Date</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((e) => (
            <tr key={e.id}>
              <Td>
                {e.property.reference} · {e.property.title}
              </Td>
              <Td>{e.fromStatus ?? "—"}</Td>
              <Td>
                <Pastille>{e.toStatus}</Pastille>
              </Td>
              <Td>{e.reason ?? "—"}</Td>
              <Td>{new Date(e.changedAt).toLocaleString("fr-FR")}</Td>
            </tr>
          ))}
        </tbody>
      </Tableau>
    </>
  );
}
