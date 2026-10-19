import { SectionCard } from "@/components/listing/SectionCard";
import { UploadBox } from "@/components/listing/UploadBox";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import { FileText, FileUp, LoaderCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ListingDocument } from "@/data/listing";
import { useI18n } from "@/i18n";

interface StepPhotosProps {
  photoUrls: string[];
  videoUrls?: string[];
  allowVideos?: boolean;
  documents: ListingDocument[];
  onUploadPhotos: (files: File[]) => Promise<void>;
  onRemovePhoto: (url: string) => Promise<void>;
  onUploadDocuments: (files: File[]) => Promise<void>;
  onRemoveDocument: (document: ListingDocument) => Promise<void>;
}

export function StepPhotos({
  photoUrls,
  videoUrls = [],
  allowVideos = false,
  documents,
  onUploadPhotos,
  onRemovePhoto,
  onUploadDocuments,
  onRemoveDocument,
}: StepPhotosProps) {
  const { t } = useI18n();
  const documentInput = useRef<HTMLInputElement>(null);
  const [uploadingDocuments, setUploadingDocuments] = useState(false);
  const [removingDocument, setRemovingDocument] = useState<string | null>(null);
  const uploadDocuments = async (files: FileList | File[]) => {
    const selected = Array.from(files);
    const accepted = selected.filter(
      (file) =>
        file.size <= 20 * 1024 * 1024 &&
        [
          "application/pdf",
          "image/jpeg",
          "image/png",
          "image/webp",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ].includes(file.type),
    );
    if (accepted.length !== selected.length) {
      toast.error(t("Certains fichiers sont invalides ou depassent 20 Mo."));
    }
    if (!accepted.length) return;
    setUploadingDocuments(true);
    try {
      await onUploadDocuments(accepted);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Impossible d'envoyer les documents"));
    } finally {
      setUploadingDocuments(false);
      if (documentInput.current) documentInput.current.value = "";
    }
  };
  return (
    <div>
      <SectionCard
        title="Galerie de l'annonce"
        hint="Les photos et vidéos qui serviront à la commercialisation."
      >
        <UploadBox
          media={[
            ...photoUrls.map((url) => ({ url, type: "PHOTO" as const })),
            ...videoUrls.map((url) => ({ url, type: "VIDEO" as const })),
          ]}
          onUpload={onUploadPhotos}
          onRemove={onRemovePhoto}
          allowVideos={allowVideos}
        />
      </SectionCard>
      <SectionCard title="Documents">
        <div className="space-y-4">
          <input
            ref={documentInput}
            type="file"
            multiple
            accept="application/pdf,image/jpeg,image/png,image/webp,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={(event) => event.target.files && void uploadDocuments(event.target.files)}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => documentInput.current?.click()}
            disabled={uploadingDocuments}
          >
            {uploadingDocuments ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <FileUp className="size-4" />
            )}
            {uploadingDocuments ? t("Envoi en cours...") : t("Televerser un document")}
          </Button>
          {documents.length > 0 ? (
            <div className="divide-y rounded-lg border">
              {documents.map((document, index) => {
                const key = document.id ?? document.url;
                const removing = removingDocument === key;
                return (
                  <div key={key} className="flex min-w-0 items-center gap-3 px-3 py-2.5">
                    <FileText className="size-4 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {document.name || `Document ${index + 1}`}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`${t("Supprimer")} ${document.name || `${t("document")} ${index + 1}`}`}
                      title={t("Supprimer le document")}
                      disabled={removing}
                      onClick={() => {
                        setRemovingDocument(key);
                        void onRemoveDocument(document).finally(() => setRemovingDocument(null));
                      }}
                    >
                      {removing ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
