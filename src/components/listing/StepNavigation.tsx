import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

interface StepNavigationProps {
  onBack: () => void;
  onNext: () => void;
  onSaveDraft: () => void;
  isFirst: boolean;
  isLast: boolean;
  isSaving?: boolean;
}

export function StepNavigation({
  onBack,
  onNext,
  onSaveDraft,
  isFirst,
  isLast,
  isSaving = false,
}: StepNavigationProps) {
  const { t } = useI18n();
  return (
    <div className="mt-10 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
      <Button
        variant="ghost"
        onClick={onBack}
        disabled={isFirst}
        className="rounded-full sm:w-auto"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("Retour")}
      </Button>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          variant="outline"
          onClick={onSaveDraft}
          disabled={isSaving}
          className="rounded-full"
        >
          <Save className="h-4 w-4" />
          {isSaving ? t("Enregistrement...") : t("Enregistrer le brouillon")}
        </Button>
        <Button onClick={onNext} disabled={isSaving} className="rounded-full px-6">
          {isLast ? t("Envoyer l’annonce") : t("Continuer")}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
