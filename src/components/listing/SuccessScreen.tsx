import { motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Clock3, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

interface SuccessScreenProps {
  propertyId: string;
  status?: string;
}

export function SuccessScreen({ propertyId, status }: SuccessScreenProps) {
  const { t } = useI18n();
  const autoVerified = status === "APPROVED" || status === "PUBLISHED";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-sm sm:px-12"
    >
      <div className="mb-8 flex h-36 w-36 items-center justify-center rounded-full bg-primary/10">
        <CheckCircle2 className="h-20 w-20 text-primary" strokeWidth={1.5} />
      </div>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {autoVerified
          ? t("Annonce automatiquement vérifiée")
          : t("Annonce envoyée pour vérification")}
      </h2>
      <p className="mt-3 max-w-md text-muted-foreground">
        {autoVerified
          ? t("Votre agence partenaire est vérifiée : l'annonce a été publiée automatiquement.")
          : t("L'annonce reste privée pendant le contrôle de l'équipe AgenceRose.")}
      </p>
      <span
        className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${autoVerified ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}
      >
        {autoVerified ? <CheckCircle2 className="h-4 w-4" /> : <Clock3 className="h-4 w-4" />}
        {autoVerified ? t("Annonce publiée") : t("En attente de vérification")}
      </span>
      <Button variant="secondary" className="mt-8 rounded-full px-6" asChild>
        <Link to="/apercu-annonce" search={{ propertyId }}>
          <Eye className="h-4 w-4" />
          {t("Prévisualiser")}
        </Link>
      </Button>
    </motion.div>
  );
}
