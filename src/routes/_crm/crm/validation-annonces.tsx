import { formatPropertyPrice } from "@/lib/format";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check, FileWarning, RefreshCw, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Card, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { MediaPreview } from "@/components/listing/MediaPreview";
import {
  getCrmModerationProperties,
  moderateCrmProperty,
  type AdminPropertySubmission,
} from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/validation-annonces")({
  head: () => ({ meta: [{ title: "Validation des annonces — Agence Rose CRM" }] }),
  component: ValidationAnnoncesPage,
});

function ValidationAnnoncesPage() {
  const [selected, setSelected] = useState<AdminPropertySubmission | null>(null);
  const query = useQuery({
    queryKey: ["crm", "moderation", "properties"],
    queryFn: () => getCrmModerationProperties(),
    refetchInterval: 30_000,
  });
  return (
    <Page>
      <Card
        titre="Annonces affectées à valider"
        sousTitre="Seules les annonces qui vous sont affectées apparaissent dans cette file."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCw className={query.isFetching ? "size-3.5 animate-spin" : "size-3.5"} />{" "}
            Actualiser
          </Button>
        }
      >
        {query.isLoading ? (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">
            Chargement de la file…
          </div>
        ) : query.isError ? (
          <div className="px-4 py-10 text-center text-sm text-destructive">
            Impossible de charger les annonces affectées.
          </div>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Annonce</Th>
                <Th>Annonceur</Th>
                <Th>Soumise le</Th>
                <Th>Statut</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {(query.data?.items ?? []).map((property) => (
                <Tr
                  key={property.id}
                  className="cursor-pointer"
                  onClick={() => setSelected(property)}
                >
                  <Td>
                    <div className="font-semibold">{property.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {property.reference} ·{" "}
                      {property.commune ??
                        property.city ??
                        property.province ??
                        "Localisation inconnue"}
                    </div>
                  </Td>
                  <Td>{advertiser(property)}</Td>
                  <Td>{new Date(property.createdAt).toLocaleString("fr-FR")}</Td>
                  <Td>
                    <span className="inline-flex items-center gap-1 rounded-md bg-warning/15 px-2 py-1 text-xs font-semibold text-warning">
                      <ShieldCheck className="size-3" /> À valider
                    </span>
                  </Td>
                  <Td className="text-right font-semibold text-primary">Examiner</Td>
                </Tr>
              ))}
              {!query.data?.items.length ? (
                <tr>
                  <Td colSpan={5} className="py-12 text-center text-muted-foreground">
                    Aucune annonce affectée en attente.
                  </Td>
                </tr>
              ) : null}
            </tbody>
          </Table>
        )}
      </Card>
      <ValidationPanel property={selected} onClose={() => setSelected(null)} />
    </Page>
  );
}

function advertiser(property: AdminPropertySubmission) {
  if (property.agency?.name) return property.agency.name;
  const user = property.owner?.user ?? property.agent?.user;
  return user ? `${user.firstName} ${user.lastName}` : "Annonceur";
}

function ValidationPanel({
  property,
  onClose,
}: {
  property: AdminPropertySubmission | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [decision, setDecision] = useState<"CORRECTION_REQUESTED" | "REJECTED" | null>(null);
  const mutation = useMutation({
    mutationFn: (status: "PUBLISHED" | "CORRECTION_REQUESTED" | "REJECTED") =>
      moderateCrmProperty(property!.id, { status, reason: reason.trim() || undefined }),
    onSuccess: async (_, status) => {
      toast.success(
        status === "PUBLISHED"
          ? "Annonce publiée"
          : status === "REJECTED"
            ? "Annonce rejetée"
            : "Correction demandée",
      );
      await queryClient.invalidateQueries({ queryKey: ["crm", "moderation", "properties"] });
      setReason("");
      setDecision(null);
      onClose();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Décision impossible"),
  });
  if (!property) return null;
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) {
          setDecision(null);
          setReason("");
          onClose();
        }
      }}
    >
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{property.title}</SheetTitle>
          <p className="text-xs text-muted-foreground">
            {property.reference} · {property.agency?.name ?? "Annonceur"}
          </p>
        </SheetHeader>
        <div className="space-y-4 px-1 py-4">
          <div className="grid grid-cols-2 gap-2">
            {property.media.map((media) => (
              <MediaPreview
                key={media.id}
                type={media.type}
                url={media.url}
                alt=""
                className="aspect-[4/3] w-full rounded-md border object-cover"
              />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 rounded-md border p-3 text-sm">
            <div>
              <span className="text-muted-foreground">Type</span>
              <p className="font-semibold">{property.type}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Transaction</span>
              <p className="font-semibold">{property.transactionType}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Prix</span>
              <p className="font-semibold">
                {formatPropertyPrice(property, "fr", true)}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Localisation</span>
              <p className="font-semibold">
                {[property.commune, property.city, property.province].filter(Boolean).join(", ") ||
                  "Non renseignée"}
              </p>
            </div>
          </div>
          <div>
            <h3 className="mb-1 text-xs font-bold uppercase text-muted-foreground">Description</h3>
            <p className="whitespace-pre-wrap text-sm">
              {property.description || "Aucune description"}
            </p>
          </div>
          {decision ? (
            <div className="space-y-2 rounded-md border p-3">
              <p className="text-sm font-semibold">Motif obligatoire</p>
              <Textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Décrivez la correction ou le motif du rejet…"
              />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setDecision(null)}>
                  Annuler
                </Button>
                <Button
                  variant={decision === "REJECTED" ? "destructive" : "default"}
                  disabled={!reason.trim() || mutation.isPending}
                  onClick={() => mutation.mutate(decision)}
                >
                  Confirmer
                </Button>
              </div>
            </div>
          ) : null}
        </div>
        <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-card py-3">
          <Button
            className="bg-success text-success-foreground hover:bg-success/90"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate("PUBLISHED")}
          >
            <Check className="size-4" /> Approuver et publier
          </Button>
          <Button
            className="bg-warning text-warning-foreground hover:bg-warning/90"
            disabled={mutation.isPending}
            onClick={() => setDecision("CORRECTION_REQUESTED")}
          >
            <FileWarning className="size-4" /> Demander correction
          </Button>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => setDecision("REJECTED")}
          >
            <X className="size-4" /> Rejeter
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
