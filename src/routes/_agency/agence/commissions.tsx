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
import { getAgencyCommissions } from "@/lib/api";
export const Route = createFileRoute("/_agency/agence/commissions")({ component: CommissionsPage });
function CommissionsPage() {
  const q = useQuery({ queryKey: ["agency", "commissions"], queryFn: getAgencyCommissions });
  return (
    <SectionCard titre="Commissions" description="Suivi des commissions et paiements">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Bien</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Montant</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Paiements</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {q.data?.items.map((c) => (
            <TableRow key={c.id}>
              <TableCell>
                {c.deal.property.reference} — {c.deal.property.title}
              </TableCell>
              <TableCell>{c.deal.contact?.fullName || "—"}</TableCell>
              <TableCell>
                {Number(c.amount).toLocaleString("en-US")} {c.currency}
              </TableCell>
              <TableCell>{c.status}</TableCell>
              <TableCell>{c.payments.length}</TableCell>
            </TableRow>
          ))}
          {!q.data?.items.length && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Aucune commission
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </SectionCard>
  );
}
