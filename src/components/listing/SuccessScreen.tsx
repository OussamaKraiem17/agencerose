import { motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Clock3, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SuccessScreenProps {
  propertyId: string;
  status?: string;
}

export function SuccessScreen({ propertyId, status }: SuccessScreenProps) {
  const autoVerified = status === "APPROVED" || status === "PUBLISHED";
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-sm sm:px-12">
      <div className="mb-8 flex h-36 w-36 items-center justify-center rounded-full bg-primary/10">
        <CheckCircle2 className="h-20 w-20 text-primary" strokeWidth={1.5} />
      </div>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{autoVerified ? "Annonce automatiquement verifiee" : "Annonce envoyee pour verification"}</h2>
      <p className="mt-3 max-w-md text-muted-foreground">{autoVerified ? "Votre agence partenaire est verifiee : l'annonce a ete publiee automatiquement." : "L'annonce reste privee pendant le controle de l'equipe AgenceRose."}</p>
      <span className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${autoVerified ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>
        {autoVerified ? <CheckCircle2 className="h-4 w-4" /> : <Clock3 className="h-4 w-4" />}
        {autoVerified ? "Annonce publiee" : "En attente de verification"}
      </span>
      <Button variant="secondary" className="mt-8 rounded-full px-6" asChild>
        <Link to="/apercu-annonce" search={{ propertyId }}>
          <Eye className="h-4 w-4" />
          Previsualiser
        </Link>
      </Button>
    </motion.div>
  );
}
