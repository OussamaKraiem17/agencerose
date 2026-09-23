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
import { submitAgencyRequest } from "@/lib/api";

export function AgencyRequestDialog({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const { user } = useApp();
  const { language, t } = useI18n();
  const text = (fr: string, en: string) => (language === "fr" ? fr : en);
  const [form, setForm] = useState({
    name: "",
    rccm: "",
    address: "",
    publicPhone: "",
    publicEmail: user?.email ?? "",
    websiteUrl: "",
    zones: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const zones = form.zones
      .split(",")
      .map((zone) => zone.trim())
      .filter(Boolean);
    if (
      !zones.length ||
      [
        form.name,
        form.rccm,
        form.address,
        form.publicPhone,
        form.publicEmail,
        form.description,
      ].some((value) => !value.trim())
    ) {
      toast.error(t("home.requiredFields"));
      return;
    }
    setIsSubmitting(true);
    try {
      await submitAgencyRequest({
        name: form.name.trim(),
        rccm: form.rccm.trim(),
        address: form.address.trim(),
        publicPhone: form.publicPhone.trim(),
        publicEmail: form.publicEmail.trim(),
        description: form.description.trim(),
        zones,
        ...(form.websiteUrl.trim() ? { websiteUrl: form.websiteUrl.trim() } : {}),
      });
      toast.success(
        text(
          "Votre demande de partenariat a bien été envoyée.",
          "Your partnership application has been sent.",
        ),
      );
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("home.requestFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const field = (
    label: string,
    key: Exclude<keyof typeof form, "description">,
    minLength: number,
    maxLength: number,
    type = "text",
    required = true,
  ) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`agency-request-${key}`}>
        {label} {required ? "*" : text("(facultatif)", "(optional)")}
      </Label>
      <Input
        id={`agency-request-${key}`}
        type={type}
        value={form[key]}
        onChange={(event) => updateField(key, event.target.value)}
        minLength={minLength}
        maxLength={maxLength}
        required={required}
      />
    </div>
  );

  return (
    <Dialog open onOpenChange={(open) => !isSubmitting && onOpenChange(open)}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{text("Devenir agence partenaire", "Become a partner agency")}</DialogTitle>
          <DialogDescription>
            {text(
              "Présentez votre agence. Notre équipe examinera votre demande et vous contactera.",
              "Tell us about your agency. Our team will review your application and contact you.",
            )}
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={submit}>
          <fieldset disabled={isSubmitting} className="grid gap-4 sm:grid-cols-2">
            {field(text("Nom de l’agence", "Agency name"), "name", 2, 160)}
            {field(text("RCCM / numéro d’immatriculation", "Registration number"), "rccm", 2, 40)}
            {field(text("Téléphone professionnel", "Business phone"), "publicPhone", 6, 40, "tel")}
            {field(text("E-mail professionnel", "Business email"), "publicEmail", 3, 255, "email")}
            {field(text("Adresse de l’agence", "Agency address"), "address", 4, 300)}
            {field(
              text(
                "Villes et zones couvertes (séparées par des virgules)",
                "Cities and areas covered (comma-separated)",
              ),
              "zones",
              2,
              1000,
            )}
            {field(text("Site web", "Website"), "websiteUrl", 0, 2048, "url", false)}
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="agency-request-description">
                {text(
                  "Présentez votre agence et ses activités *",
                  "Describe your agency and its activities *",
                )}
              </Label>
              <Textarea
                id="agency-request-description"
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                minLength={20}
                maxLength={5000}
                required
                className="min-h-28"
              />
            </div>
          </fieldset>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              {text("Annuler", "Cancel")}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
              {text("Envoyer ma demande", "Send my request")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
