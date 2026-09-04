import { Fragment, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check, ChevronDown, ExternalLink, LoaderCircle, MessageSquare, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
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
  getAdminPromoterRequests,
  approveAdminPromoterRequest,
  rejectAdminPromoterRequest,
  sendAdminPromoterMessage,
  type AdminPromoterRequest,
} from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/promoteurs")({
  head: () => ({ meta: [{ title: "Demandes Promoteur - Administration Agence Rose" }] }),
  component: PromotersPage,
});

const filters = ["PENDING", "VERIFIED", "REJECTED", "Tous"] as const;

function PromotersPage() {
  const [status, setStatus] = useState<(typeof filters)[number]>("PENDING");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [messageTarget, setMessageTarget] = useState<AdminPromoterRequest | null>(null);
  const [messageDraft, setMessageDraft] = useState("");
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "promoter-requests", status],
    queryFn: () => getAdminPromoterRequests(status),
  });
  const approve = useMutation({
    mutationFn: approveAdminPromoterRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "promoter-requests"] });
      toast.success("Demande Promoteur validée.");
    },
    onError: (error: Error) => toast.error(error.message || "Validation impossible."),
  });
  const reject = useMutation({
    mutationFn: rejectAdminPromoterRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "promoter-requests"] });
      toast.success("Demande Promoteur refusée.");
    },
    onError: (error: Error) => toast.error(error.message || "Refus impossible."),
  });
  const message = useMutation({
    mutationFn: ({ userId, content }: { userId: string; content: string }) =>
      sendAdminPromoterMessage(userId, content),
    onSuccess: () => {
      toast.success("Message envoyé au Promoteur.");
      setMessageDraft("");
      setMessageTarget(null);
    },
    onError: (error: Error) => toast.error(error.message || "Envoi impossible."),
  });
  const items = query.data ?? [];
  const busy = approve.isPending || reject.isPending || message.isPending;

  return (
    <>
      <PageHeader
        titre="Demandes Promoteur"
        code="PRM-001"
        description="Examinez les informations des promoteurs avant d’attribuer le badge vérifié."
        actions={
          <Pastille>
            {items.length} dossier{items.length === 1 ? "" : "s"}
          </Pastille>
        }
      />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setStatus(filter)}
            className={`rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
              status === filter
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-secondary"
            }`}
          >
            {filter === "Tous"
              ? "Tous"
              : filter === "PENDING"
                ? "En attente"
                : filter === "VERIFIED"
                  ? "Validés"
                  : "Refusés"}
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">
          <LoaderCircle className="size-5 animate-spin" />
        </div>
      ) : query.error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          Impossible de charger les demandes Promoteur.
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Aucune demande pour ce statut.
        </div>
      ) : (
        <Tableau tableClassName="min-w-[980px]">
          <thead>
            <tr>
              <Th>Entreprise</Th>
              <Th>Représentant</Th>
              <Th>Contact</Th>
              <Th>Localisation</Th>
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
                  <tr key={item.id} className="transition-colors hover:bg-secondary/50">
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
                          <span className="block font-semibold">{item.companyName}</span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.registrationNumber || "RCCM non fourni"}
                          </span>
                        </span>
                      </button>
                    </Td>
                    <Td>
                      {item.legalRepresentative || `${item.user.firstName} ${item.user.lastName}`}
                    </Td>
                    <Td className="text-muted-foreground">
                      {item.email || item.user.email || item.phone || item.user.phone || "-"}
                    </Td>
                    <Td>{[item.city, item.address].filter(Boolean).join(" · ") || "-"}</Td>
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
                            <Button
                              size="sm"
                              onClick={() => approve.mutate(item.userId)}
                              disabled={busy}
                            >
                              {approve.isPending && (
                                <LoaderCircle className="size-3 animate-spin" />
                              )}{" "}
                              <Check className="size-3" /> Valider
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => reject.mutate(item.userId)}
                              disabled={busy}
                            >
                              <X className="size-3" /> Refuser
                            </Button>
                          </>
                        ) : (
                          <span className="mr-1 text-xs text-muted-foreground">Traité</span>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`Écrire à ${item.companyName}`}
                          onClick={() => setMessageTarget(item)}
                          disabled={busy}
                        >
                          <MessageSquare className="size-3" /> Message
                        </Button>
                      </span>
                    </Td>
                  </tr>
                  {isExpanded ? (
                    <tr key={`${item.id}-details`} className="bg-secondary/30">
                      <Td colSpan={7}>
                        <div className="grid gap-3 py-2 text-sm md:grid-cols-3">
                          <div>
                            <span className="text-xs text-muted-foreground">NIF</span>
                            <p>{item.taxNumber || "Non fourni"}</p>
                          </div>
                          <div>
                            <span className="text-xs text-muted-foreground">Site web</span>
                            <p>
                              {item.website ? (
                                <a
                                  className="inline-flex items-center gap-1 text-primary hover:underline"
                                  href={item.website}
                                  target="_blank"
                                  rel="noreferrer"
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
                            <span className="text-xs text-muted-foreground">
                              Activité et programmes
                            </span>
                            <p className="mt-1 whitespace-pre-wrap">
                              {item.activityDescription || "Non fourni"}
                            </p>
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
      )}

      <Dialog
        open={Boolean(messageTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setMessageTarget(null);
            setMessageDraft("");
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Écrire au Promoteur</DialogTitle>
            <DialogDescription>
              {messageTarget
                ? `Votre message sera envoyé à ${messageTarget.companyName}.`
                : "Envoyez un message concernant le dossier."}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={messageDraft}
            onChange={(event) => setMessageDraft(event.target.value)}
            placeholder="Votre message..."
            className="min-h-32"
            autoFocus
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setMessageTarget(null)}>
              Annuler
            </Button>
            <Button
              type="button"
              disabled={!messageDraft.trim() || message.isPending || !messageTarget}
              onClick={() => {
                if (messageTarget && messageDraft.trim()) {
                  message.mutate({ userId: messageTarget.userId, content: messageDraft.trim() });
                }
              }}
            >
              {message.isPending && <LoaderCircle className="size-4 animate-spin" />}
              Envoyer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
