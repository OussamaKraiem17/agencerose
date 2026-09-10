import { useEffect, useState } from "react";
import {
  Bath,
  BedDouble,
  CalendarCheck,
  Check,
  Heart,
  LoaderCircle,
  MapPin,
  Maximize2,
  MessageSquare,
  Share2,
  Zap,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/app-context";
import { formatPrice, relativeDate } from "@/lib/format";
import { PropertyMap } from "@/components/map/property-map";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { createAppointment, createConversation, getPublicPropertyById, type Property } from "@/lib/api";
import { useI18n } from "@/i18n";

function defaultVisitSlot() {
  const slot = new Date();
  slot.setDate(slot.getDate() + 1);
  slot.setHours(10, 0, 0, 0);
  return new Date(slot.getTime() - slot.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function PropertyDrawer() {
  const { previewProperty, setPreviewProperty, isFavorite, toggleFavorite, requireAuth } = useApp();
  const { language, t } = useI18n();
  const [active, setActive] = useState(0);
  const [messageOpen, setMessageOpen] = useState(false);
  const [messageDraft, setMessageDraft] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [requestedSlot, setRequestedSlot] = useState(defaultVisitSlot);
  const [visitNotes, setVisitNotes] = useState("");
  const [isRequestingVisit, setIsRequestingVisit] = useState(false);
  const [localizedProperty, setLocalizedProperty] = useState<Property | null>(null);

  useEffect(() => {
    const propertyId = previewProperty?.id;
    if (!propertyId) {
      setLocalizedProperty(null);
      return;
    }

    let cancelled = false;
    setLocalizedProperty(previewProperty);
    void getPublicPropertyById(propertyId, language)
      .then((nextProperty) => {
        if (!cancelled) setLocalizedProperty(nextProperty);
      })
      .catch(() => {
        // Keep the listing object visible if the detail refresh is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, [language, previewProperty]);

  useEffect(() => {
    setActive(0);
  }, [previewProperty?.id]);

  const property = localizedProperty ?? previewProperty;

  if (!property) {
    return (
      <Sheet open={false} onOpenChange={() => setPreviewProperty(null)}>
        <SheetContent side="right" />
      </Sheet>
    );
  }

  const recipientId = property.agent?.userId;
  const fav = isFavorite(property.id);

  const sendAgencyMessage = async () => {
    const message = messageDraft.trim();
    if (!recipientId || !message || isSendingMessage) return;
    setIsSendingMessage(true);
    try {
      await createConversation({ participantId: recipientId, propertyId: property.id, message });
      setSentMessages((messages) => [...messages, message]);
      setMessageDraft("");
      toast.success(t("property.messageSent"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer le message");
    } finally {
      setIsSendingMessage(false);
    }
  };

  const requestVisit = async () => {
    if (!requestedSlot || isRequestingVisit) return;
    setIsRequestingVisit(true);
    try {
      await createAppointment({
        propertyId: property.id,
        requestedSlot: new Date(requestedSlot).toISOString(),
        notes: visitNotes.trim() || undefined,
      });
      setVisitOpen(false);
      setVisitNotes("");
      setRequestedSlot(defaultVisitSlot());
      toast.success(t("property.visitRequested"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer la demande");
    } finally {
      setIsRequestingVisit(false);
    }
  };

  return (
    <Sheet
      open={Boolean(property)}
      onOpenChange={(o) => {
        if (!o) {
          setPreviewProperty(null);
          setActive(0);
        }
      }}
    >
      <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-xl">
        <SheetTitle className="sr-only">{property.title}</SheetTitle>

        <div className="relative">
          <img
            src={property.images[active]}
            alt={property.title}
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 flex gap-2 overflow-x-auto p-3 no-scrollbar">
            {property.images.map((img, i) => (
              <button
                key={img}
                onClick={() => setActive(i)}
                aria-label={`${t("property.photo")} ${i + 1}`}
                className={cn(
                  "size-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                  i === active
                    ? "border-primary"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <img src={img} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-8 p-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-3xl font-extrabold">
                  {formatPrice(property.price, property.transaction, language)}
                </p>
                <h2 className="mt-1 text-lg font-bold">{property.title}</h2>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-4 shrink-0 text-primary" />
                  {property.address}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  variant="outline"
                  size="iconSm"
                  aria-label={t("property.share")}
                  onClick={() => toast.success(t("property.copyLink"))}
                >
                  <Share2 />
                </Button>
                <Button
                  variant="outline"
                  size="iconSm"
                  aria-label={fav ? t("property.removeFavorite") : t("property.save")}
                  onClick={() =>
                    requireAuth(() => {
                      toggleFavorite(property.id);
                      toast.success(
                        fav ? t("property.favoriteRemoved") : t("property.favoriteAdded"),
                      );
                    })
                  }
                >
                  <Heart className={cn(fav && "fill-primary text-primary")} />
                </Button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: Maximize2, label: `${property.surface} m²`, sub: t("search.surface") },
                { icon: BedDouble, label: `${property.bedrooms}`, sub: t("search.bedrooms") },
                { icon: Bath, label: `${property.bathrooms}`, sub: t("search.bathrooms") },
                { icon: Zap, label: property.energy, sub: t("property.energyRating") },
              ].map(({ icon: Icon, label, sub }) => (
                <div
                  key={sub}
                  className="rounded-2xl border border-border bg-muted/60 p-3 text-center"
                >
                  <Icon className="mx-auto size-4 text-primary" />
                  <p className="mt-1.5 text-sm font-bold">{label}</p>
                  <p className="text-[11px] text-muted-foreground">{sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-bold">{t("property.description")}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{property.description}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {t("property.published")} {relativeDate(property.publishedAt, language)} ·{" "}
              {t("property.reference")} {property.reference}
            </p>
          </div>

          {property.amenities.length > 0 ? (
            <div>
              <h3 className="mb-3 text-sm font-bold">{t("property.amenities")}</h3>
              <ul className="grid grid-cols-2 gap-2">
                {property.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft">
                      <Check className="size-3 text-primary" />
                    </span>
                    {t(a)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <h3 className="mb-3 text-sm font-bold">{t("property.location")}</h3>
            <PropertyMap properties={[property]} className="h-56" />
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-6">
            <Button
              size="sm"
              variant="outline"
              disabled={!recipientId}
              onClick={() => requireAuth(() => setMessageOpen(true))}
            >
              <MessageSquare /> {t("property.message")}
            </Button>
            <Button size="sm" variant="soft" onClick={() => requireAuth(() => setVisitOpen(true))}>
              <CalendarCheck /> {t("property.viewing")}
            </Button>
          </div>
        </div>
      </SheetContent>
      <Dialog open={messageOpen} onOpenChange={setMessageOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("property.sendMessage")}</DialogTitle>
            <DialogDescription>
              {t("property.messageAssociated")} {property.reference}.
            </DialogDescription>
          </DialogHeader>
          {sentMessages.length > 0 && (
            <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl bg-muted/40 p-3">
              {sentMessages.map((message, index) => (
                <div
                  key={`${message}-${index}`}
                  className="ml-auto max-w-[85%] rounded-2xl bg-primary px-3 py-2 text-sm text-primary-foreground"
                >
                  {message}
                </div>
              ))}
            </div>
          )}
          <Textarea
            value={messageDraft}
            onChange={(event) => setMessageDraft(event.target.value)}
            placeholder="Bonjour, je souhaite obtenir plus d'informations sur cette annonce."
            rows={6}
            maxLength={5000}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setMessageOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              disabled={!messageDraft.trim() || isSendingMessage}
              onClick={() => void sendAgencyMessage()}
            >
              {isSendingMessage ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <MessageSquare className="size-4" />
              )}
              {t("property.send")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={visitOpen} onOpenChange={setVisitOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("property.visitRequest")}</DialogTitle>
            <DialogDescription>
              {t("property.visitDescription")} {property.reference}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="visit-slot" className="text-sm font-medium">
                {t("property.desiredDateTime")}
              </label>
              <Input
                id="visit-slot"
                type="datetime-local"
                value={requestedSlot}
                min={new Date(Date.now() - new Date().getTimezoneOffset() * 60_000)
                  .toISOString()
                  .slice(0, 16)}
                onChange={(event) => setRequestedSlot(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="visit-notes" className="text-sm font-medium">
                {t("property.additionalMessage")}
              </label>
              <Textarea
                id="visit-notes"
                value={visitNotes}
                onChange={(event) => setVisitNotes(event.target.value)}
                placeholder="Précisez vos disponibilités ou toute information utile."
                rows={4}
                maxLength={1000}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVisitOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              disabled={!requestedSlot || isRequestingVisit}
              onClick={() => void requestVisit()}
            >
              {isRequestingVisit ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <CalendarCheck className="size-4" />
              )}
              {t("property.sendRequest")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Sheet>
  );
}
