import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { getAdminAgencies } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/partenariats")({ component: PartnershipsPage });
function PartnershipsPage() {
  const query = useQuery({ queryKey: ["admin", "partnerships"], queryFn: getAdminAgencies });
  const items = (query.data ?? []).filter((a) => a.partnershipStatus !== "ACCEPTED");
  return (
    <>
      <PageHeader
        titre="Demandes de partenariat"
        description="Agences en attente ou refusées dans la base de données."
        actions={<Pastille>{items.length} dossiers</Pastille>}
      />
      <Tableau>
        <thead>
          <tr>
            <Th>Agence</Th>
            <Th>Partenariat</Th>
            <Th>Vérification</Th>
            <Th>Membres</Th>
            <Th>Date</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((a) => (
            <tr key={a.id}>
              <Td>{a.name}</Td>
              <Td>
                <Pastille>{a.partnershipStatus}</Pastille>
              </Td>
              <Td>{a.verificationStatus}</Td>
              <Td>{a._count.members}</Td>
              <Td>{new Date(a.createdAt).toLocaleDateString("fr-FR")}</Td>
            </tr>
          ))}
        </tbody>
      </Tableau>
    </>
  );
}
