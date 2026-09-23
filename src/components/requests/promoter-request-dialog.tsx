import { type FormEvent, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/app-context";
import { useI18n } from "@/i18n";
import { submitPromoterRequest, type PromoterRequestPayload } from "@/lib/api";

const EMPTY_FORM: PromoterRequestPayload = {
  companyName: "",
  legalRepresentative: "",
  registrationNumber: "",
  taxNumber: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  website: "",
  activityDescription: "",
};

export function PromoterRequestDialog({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const { user } = useApp();
  const { language, t } = useI18n();
  const text = (fr: string, en: string) => (language === "fr" ? fr : en);
  const [form, setForm] = useState<PromoterRequestPayload>(() => ({
    ...EMPTY_FORM,
    legalRepresentative: user?.name ?? "",
    email: user?.email ?? "",
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof PromoterRequestPayload, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const required: Array<keyof PromoterRequestPayload> = [
      "companyName",
      "legalRepresentative",
      "registrationNumber",
      "phone",
      "email",
      "address",
      "city",
      "activityDescription",
    ];
    if (required.some((field) => !String(form[field] ?? "").trim())) {
      toast.error(t("home.requiredFields"));
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, value.trim() || undefined]),
      ) as PromoterRequestPayload;
      await submitPromoterRequest(payload);
      toast.success(t("home.promoterRequestSent"));
      setForm(EMPTY_FORM);
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("home.requestFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const field = (
    label: string,
    key: keyof PromoterRequestPayload,
    type = "text",
    required = true,
  ) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`promoter-${key}`}>
        {label} {required ? "*" : text("(facultatif)", "(optional)")}
      </Label>
      <Input
        id={`promoter-${key}`}
        type={type}
        value={form[key] ?? ""}
        onChange={(event) => updateField(key, event.target.value)}
        required={required}
      />
    </div>
  );

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("home.promoterBadge")}</DialogTitle>
          <DialogDescription>{t("home.promoterDescription")}</DialogDescription>
        </DialogHeader>
        <form className="grid gap-6" onSubmit={submit}>
          <section className="grid gap-4">
            <h3 className="border-b pb-2 text-sm font-semibold">{text("Entreprise", "Company")}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {field(text("Nom de l’entreprise", "Company name"), "companyName")}
              {field(text("Représentant légal", "Legal representative"), "legalRepresentative")}
              {field(
                text("RCCM / numéro d’immatriculation", "Registration number"),
                "registrationNumber",
              )}
              {field(
                text("NIF / identifiant fiscal", "Tax identification number"),
                "taxNumber",
                "text",
                false,
              )}
              {field(text("Téléphone professionnel", "Business phone"), "phone", "tel")}
              {field(text("E-mail professionnel", "Business email"), "email", "email")}
              {field(text("Adresse du siège", "Registered office address"), "address")}
              {field(text("Ville", "City"), "city")}
              {field(text("Site web", "Website"), "website", "url", false)}
            </div>
          </section>
          <section className="grid gap-2">
            <Label htmlFor="promoter-activityDescription">
              {text(
                "Présentez votre activité et vos programmes *",
                "Describe your business and developments *",
              )}
            </Label>
            <Textarea
              id="promoter-activityDescription"
              value={form.activityDescription}
              onChange={(event) => updateField("activityDescription", event.target.value)}
              placeholder={text(
                "Types de programmes, zones d’intervention, références...",
                "Development types, areas of operation, references...",
              )}
              minLength={20}
              required
              className="min-h-28"
            />
          </section>
          <p className="text-xs text-muted-foreground">
            {text(
              "Les justificatifs (RCCM, identification fiscale et pièce du représentant) pourront être demandés par notre équipe lors de la vérification.",
              "Supporting documents (registration, tax identification and representative ID) may be requested by our team during verification.",
            )}
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {text("Annuler", "Cancel")}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}{" "}
              {text("Envoyer ma demande", "Send my request")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
