import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle, RotateCcw, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { dateFr } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteInternalCrmClient, getArchivedInternalCrmClients, restoreInternalCrmClient, type InternalCrmClient } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/clients-archives")({
  head: () => ({ meta: [{ title: "Clients archives - Agence Rose CRM" }] }),
  component: ArchivedClientsPage,
});

function ArchivedClientsPage() {
  const [search, setSearch] = useState("");
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ["internal-crm", "clients", "archived"], queryFn: () => getArchivedInternalCrmClients() });
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data?.items ?? []).filter((client) => !term || [client.fullName, client.company, client.phone, client.email, client.salesStage].some((value) => value?.toLowerCase().includes(term)));
  }, [query.data?.items, search]);
  const action = useMutation({
    mutationFn: ({ client, mode }: { client: InternalCrmClient; mode: "restore" | "delete" }) => mode === "restore" ? restoreInternalCrmClient(client.id) : deleteInternalCrmClient(client.id),
    onSuccess: async (_, variables) => {
      await Promise.all([cache.invalidateQueries({ queryKey: ["internal-crm", "clients"] }), cache.invalidateQueries({ queryKey: ["internal-crm", "clients", "archived"] })]);
      toast.success(variables.mode === "restore" ? "Client restaure" : "Client supprime definitivement");
    },
    onError: (error: Error) => toast.error(error.message || "Action impossible"),
  });
  const remove = (client: InternalCrmClient) => {
    if (window.confirm(`Supprimer definitivement ${client.fullName} ? Cette action est irreversible.`)) action.mutate({ client, mode: "delete" });
  };
  return <Page><Card titre={`${query.data?.total ?? 0} clients archives`} sousTitre="Restaurez un dossier ou supprimez-le definitivement"><div className="border-b px-4 py-3"><div className="relative max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Rechercher un client archive..." value={search} onChange={(event) => setSearch(event.target.value)} /></div></div>{query.isLoading ? <div className="grid min-h-48 place-items-center"><LoaderCircle className="size-5 animate-spin text-muted-foreground" /></div> : query.isError ? <div className="px-4 py-10 text-center text-sm text-destructive">Impossible de charger les clients archives.</div> : rows.length ? <Table><thead><tr><Th>Client</Th><Th>Contact</Th><Th>Societe</Th><Th>Etape</Th><Th>Archive le</Th><Th className="text-right">Actions</Th></tr></thead><tbody>{rows.map((client) => <Tr key={client.id}><Td><div className="font-semibold">{client.fullName}</div><div className="text-[11px] text-muted-foreground">{client.clientType ?? "Client"}</div></Td><Td><div>{client.phone ?? "-"}</div><div className="text-[11px] text-muted-foreground">{client.email ?? "-"}</div></Td><Td>{client.company ?? "-"}</Td><Td>{client.salesStage ?? "-"}</Td><Td className="num whitespace-nowrap">{client.archivedAt ? dateFr(client.archivedAt) : "-"}</Td><Td><div className="flex justify-end gap-2"><Button size="sm" variant="outline" disabled={action.isPending} onClick={() => action.mutate({ client, mode: "restore" })}><RotateCcw className="size-3.5" /> Restaurer</Button><Button size="icon" variant="destructive" title="Supprimer definitivement" disabled={action.isPending} onClick={() => remove(client)}><Trash2 className="size-4" /></Button></div></Td></Tr>)}</tbody></Table> : <div className="px-4 py-12 text-center text-sm text-muted-foreground">Aucun client archive.</div>}</Card></Page>;
}
