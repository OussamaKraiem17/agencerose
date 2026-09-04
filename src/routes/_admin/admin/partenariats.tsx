import { Fragment, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check, ChevronDown, ExternalLink, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import {
  approveAdminCommissionnaireRequest,
  getAdminAgencies,
  getAdminCommissionnaireRequests,
  rejectAdminCommissionnaireRequest,
} from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/partenariats")({
  head: () => ({ meta: [{ title: "Demandes de partenariat - Administration Agence Rose" }] }),
  component: PartnershipsPage,
});

const views = ["TOUS", "AGENCES", "COMMISSIONNAIRES"] as const;
const statuses = ["PENDING", "VERIFIED", "REJECTED", "Tous"] as const;

function statusLabel(status: (typeof statuses)[number]) {
  return status === "PENDING"
    ? "En attente"
    : status === "VERIFIED"
      ? "Validés"
      : status === "REJECTED"
        ? "Refusés"
        : "Tous";
}

function PartnershipsPage() {
  const [view, setView] = useState<(typeof views)[number]>("TOUS");
  const [status, setStatus] = useState<(typeof statuses)[number]>("PENDING");
  const [expanded, setExpanded] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const agencies = useQuery({
    queryKey: ["admin", "partnerships", "agencies"],
    queryFn: getAdminAgencies,
  });
  const commissionnaires = useQuery({
    queryKey: ["admin", "partnerships", "commissionnaires"],
    queryFn: () => getAdminCommissionnaireRequests("Tous"),
  });
  const approve = useMutation({
    mutationFn: approveAdminCommissionnaireRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin", "partnerships", "commissionnaires"],
      });
      toast.success("Demande de partenariat validée.");
    },
    onError: (error: Error) => toast.error(error.message || "Validation impossible."),
  });
  const reject = useMutation({
    mutationFn: rejectAdminCommissionnaireRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin", "partnerships", "commissionnaires"],
      });
      toast.success("Demande de partenariat refusée.");
    },
    onError: (error: Error) => toast.error(error.message || "Refus impossible."),
  });

  const agencyItems = (agencies.data ?? []).filter((agency) => {
    if (status === "PENDING") return agency.partnershipStatus === "PENDING";
    if (status === "VERIFIED") return agency.partnershipStatus === "ACCEPTED";
    if (status === "REJECTED") return agency.partnershipStatus === "REJECTED";
    return agency.partnershipStatus !== "ACCEPTED";
  });
  const commissionnaireItems = (commissionnaires.data ?? []).filter((item) => {
    if (status === "Tous") return true;
    if (status === "VERIFIED") return item.verificationStatus === "VERIFIED";
    return item.verificationStatus === status;
  });
  const showAgencies = view === "TOUS" || view === "AGENCES";
  const showCommissionnaires = view === "TOUS" || view === "COMMISSIONNAIRES";
  const loading = agencies.isLoading || commissionnaires.isLoading;
  const error = agencies.error || commissionnaires.error;
  const total =
    (showAgencies ? agencyItems.length : 0) +
    (showCommissionnaires ? commissionnaireItems.length : 0);
  const busy = approve.isPending || reject.isPending;

  return (
    <>
      <PageHeader
        titre="Demandes de partenariat"
        code="PAR-001"
        description="Centralisez les demandes des agences et des commissionnaires partenaires."
        actions={
          <Pastille>
            {total} dossier{total === 1 ? "" : "s"}
          </Pastille>
        }
      />
      <div className="mb-3 flex flex-wrap gap-2">
        {views.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setView(item)}
            className={`rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${view === item ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:bg-secondary"}`}
          >
            {item === "TOUS" ? "Toutes" : item === "AGENCES" ? "Agences" : "Commissionnaires"}
          </button>
        ))}
        <span className="mx-1 hidden h-7 w-px bg-border sm:block" />
        {statuses.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setStatus(item)}
            className={`rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${status === item ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:bg-secondary"}`}
          >
            {statusLabel(item)}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">
          <LoaderCircle className="size-5 animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          Impossible de charger les demandes de partenariat.
        </div>
      ) : total === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Aucune demande pour ces filtres.
        </div>
      ) : (
        <div className="grid gap-5">
          {showAgencies ? <AgencyRequests items={agencyItems} /> : null}
          {showCommissionnaires ? (
            <CommissionnaireRequests
              items={commissionnaireItems}
              expanded={expanded}
              setExpanded={setExpanded}
              onApprove={(userId) => approve.mutate(userId)}
              onReject={(userId) => reject.mutate(userId)}
              busy={busy}
              approvePending={approve.isPending}
            />
          ) : null}
        </div>
      )}
    </>
  );
}

function AgencyRequests({ items }: { items: Awaited<ReturnType<typeof getAdminAgencies>> }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold">
        Demandes agences <span className="text-muted-foreground">({items.length})</span>
      </h2>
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
          {items.map((agency) => (
            <tr key={agency.id} className="transition-colors hover:bg-secondary/50">
              <Td className="font-semibold">{agency.name}</Td>
              <Td>
                <Pastille>{agency.partnershipStatus}</Pastille>
              </Td>
              <Td>{agency.verificationStatus}</Td>
              <Td>{agency._count.members}</Td>
              <Td className="tabular-nums">
                {new Date(agency.createdAt).toLocaleDateString("fr-FR")}
              </Td>
            </tr>
          ))}
        </tbody>
      </Tableau>
    </section>
  );
}

function CommissionnaireRequests({
  items,
  expanded,
  setExpanded,
  onApprove,
  onReject,
  busy,
  approvePending,
}: {
  items: Awaited<ReturnType<typeof getAdminCommissionnaireRequests>>;
  expanded: string | null;
  setExpanded: (id: string | null) => void;
  onApprove: (userId: string) => void;
  onReject: (userId: string) => void;
  busy: boolean;
  approvePending: boolean;
}) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold">
        Demandes commissionnaires <span className="text-muted-foreground">({items.length})</span>
      </h2>
      <Tableau tableClassName="min-w-[980px]">
        <thead>
          <tr>
            <Th>Partenaire</Th>
            <Th>Contact</Th>
            <Th>Ville / zones</Th>
            <Th>Expérience</Th>
            <Th>Statut</Th>
            <Th>Date</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isExpanded = expanded === item.id;
            return (
              <Fragment key={item.id}>
                <tr className="transition-colors hover:bg-secondary/50">
                  <Td>
                    <button
                      type="button"
                      className="flex items-center gap-2 text-left"
                      onClick={() => setExpanded(isExpanded ? null : item.id)}
                    >
                      <ChevronDown
                        className={`size-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                      />
                      <span>
                        <span className="block font-semibold">
                          {item.user.firstName} {item.user.lastName}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {item.organizationName || "Indépendant"}
                        </span>
                      </span>
                    </button>
                  </Td>
                  <Td className="text-muted-foreground">
                    {item.email || item.user.email || item.phone || item.user.phone || "-"}
                  </Td>
                  <Td>
                    {item.city}
                    <span className="block text-xs text-muted-foreground">{item.zones}</span>
                  </Td>
                  <Td className="max-w-[190px] truncate">{item.experience}</Td>
                  <Td>
                    <Pastille
                      ton={
                        item.verificationStatus === "VERIFIED"
                          ? "vert"
                          : item.verificationStatus === "REJECTED"
                            ? "rouge"
                            : "or"
                      }
                    >
                      {item.verificationStatus}
                    </Pastille>
                  </Td>
                  <Td className="tabular-nums">
                    {new Date(item.createdAt).toLocaleDateString("fr-FR")}
                  </Td>
                  <Td className="text-right">
                    <span className="flex justify-end gap-1">
                      {item.verificationStatus === "PENDING" ? (
                        <>
                          <Button size="sm" onClick={() => onApprove(item.userId)} disabled={busy}>
                            {approvePending ? (
                              <LoaderCircle className="size-3 animate-spin" />
                            ) : (
                              <Check className="size-3" />
                            )}{" "}
                            Valider
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onReject(item.userId)}
                            disabled={busy}
                          >
                            <X className="size-3" /> Refuser
                          </Button>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">Traité</span>
                      )}
                    </span>
                  </Td>
                </tr>
                {isExpanded ? (
                  <tr className="bg-secondary/30">
                    <Td colSpan={7}>
                      <div className="grid gap-3 py-2 text-sm md:grid-cols-3">
                        <div>
                          <span className="text-xs text-muted-foreground">Téléphone</span>
                          <p>{item.phone}</p>
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground">Portfolio</span>
                          <p>
                            {item.website ? (
                              <a
                                href={item.website}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-primary hover:underline"
                              >
                                {item.website}
                                <ExternalLink className="size-3" />
                              </a>
                            ) : (
                              "Non fourni"
                            )}
                          </p>
                        </div>
                        <div className="md:col-span-3">
                          <span className="text-xs text-muted-foreground">Motivation</span>
                          <p className="mt-1 whitespace-pre-wrap">{item.motivation}</p>
                        </div>
                      </div>
                    </Td>
                  </tr>
                ) : null}
              </Fragment>
            );
          })}
        </tbody>
      </Tableau>
    </section>
  );
}
