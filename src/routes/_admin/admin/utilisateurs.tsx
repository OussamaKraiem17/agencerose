import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { PageHeader, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdminUsers, type AdminUserRecord } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/utilisateurs")({
  head: () => ({
    meta: [
      { title: "Utilisateurs de la plateforme — Administration Agence Rose" },
      {
        name: "description",
        content: "Comptes publics de la plateforme : clients, propriétaires et agents.",
      },
      { property: "og:title", content: "Utilisateurs de la plateforme — Agence Rose" },
      {
        property: "og:description",
        content: "Recherche, consultation et suspension des comptes publics.",
      },
    ],
  }),
  component: UtilisateursPage,
});

const roles = ["Tous", "CLIENT", "OWNER", "AGENT"] as const;

function UtilisateursPage() {
  const [q, setQ] = useState("");
  const [role, setRole] = useState<string>("Tous");
  const query = useQuery({
    queryKey: ["admin", "users", q, role],
    queryFn: () => getAdminUsers(q, role),
  });
  const utilisateurs = query.data ?? [];

  const liste = useMemo(() => utilisateurs, [utilisateurs]);

  return (
    <>
      <PageHeader
        titre="Utilisateurs de la plateforme"
        description="Comptes publics : clients, propriétaires et agents."
        actions={<Pastille>{liste.length} comptes affichés</Pastille>}
      />

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un nom, un email, un téléphone…"
            className="h-8 w-72 pl-8 text-[13px]"
          />
        </div>
        <div className="flex gap-1">
          {roles.map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={
                "rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors duration-200 " +
                (role === r
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary")
              }
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <Tableau>
        <thead>
          <tr>
            <Th>Nom</Th>
            <Th>Email / Téléphone</Th>
            <Th>Rôles</Th>
            <Th>Inscrit le</Th>
            <Th>Statut</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {liste.map((u: AdminUserRecord) => (
            <tr key={u.id} className="transition-colors duration-200 hover:bg-secondary/60">
              <Td>
                <span className="block font-semibold">
                  {u.firstName} {u.lastName}
                </span>
                <span className="text-[11px] text-muted-foreground">{u.id}</span>
              </Td>
              <Td className="text-muted-foreground">{u.email ?? u.phone ?? "—"}</Td>
              <Td>
                <span className="flex flex-wrap gap-1">
                  {u.roles.map(({ role: r }) => (
                    <Pastille
                      key={r}
                      ton={r === "AGENT" ? "info" : r === "OWNER" ? "or" : "neutre"}
                    >
                      {r}
                    </Pastille>
                  ))}
                </span>
              </Td>
              <Td className="tabular-nums">{new Date(u.createdAt).toLocaleDateString("fr-FR")}</Td>
              <Td>
                <Pastille ton={u.status === "ACTIVE" ? "vert" : "rouge"}>{u.status}</Pastille>
              </Td>
              <Td className="text-right">
                <span className="flex justify-end gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast(`Profil de ${u.firstName} ${u.lastName}`)}
                  >
                    Voir le profil
                  </Button>
                </span>
              </Td>
            </tr>
          ))}
        </tbody>
      </Tableau>
    </>
  );
}
