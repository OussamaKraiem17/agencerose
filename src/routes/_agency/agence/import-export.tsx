import { createFileRoute } from "@tanstack/react-router";
import { Download, FileSpreadsheet, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/features/agency/components/ui";

export const Route = createFileRoute("/_agency/agence/import-export")({ component: ImportExportPage });
function ImportExportPage() {
  return <div className="grid gap-4 lg:grid-cols-2">
    <SectionCard titre="Importer des annonces" description="CSV ou XLSX, jusqu'à 500 lignes"><div className="grid place-items-center rounded-xl border-2 border-dashed p-10 text-center"><UploadCloud className="size-8 text-muted-foreground" /><p className="mt-3 text-sm font-semibold">Déposez votre fichier ici</p><Button className="mt-3" size="sm" onClick={() => toast("Sélecteur de fichier à connecter au service d'import")}>Sélectionner un fichier</Button></div></SectionCard>
    <SectionCard titre="Exporter le portefeuille" description="Téléchargez les annonces et leurs statistiques"><div className="space-y-3"><Button variant="outline" className="w-full justify-start" onClick={() => toast("Export CSV préparé")}><FileSpreadsheet className="size-4" /> Export CSV</Button><Button variant="outline" className="w-full justify-start" onClick={() => toast("Export Excel préparé")}><Download className="size-4" /> Export Excel</Button></div></SectionCard>
  </div>;
}
