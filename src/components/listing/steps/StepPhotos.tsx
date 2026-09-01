import { SectionCard } from "@/components/listing/SectionCard";
import { UploadBox } from "@/components/listing/UploadBox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import { FileUp, LoaderCircle } from "lucide-react";

interface StepPhotosProps {
  photoUrls: string[];
  documentUrls: string[];
  onChange: (next: { photoUrls?: string[]; documentUrls?: string[] }) => void;
  onUploadPhotos: (files: File[]) => Promise<void>;
  onRemovePhoto: (url: string) => Promise<void>;
  onUploadDocuments: (files: File[]) => Promise<void>;
}

export function StepPhotos({ photoUrls, documentUrls, onChange, onUploadPhotos, onRemovePhoto, onUploadDocuments }: StepPhotosProps) {
  const documentInput = useRef<HTMLInputElement>(null);
  const [uploadingDocuments, setUploadingDocuments] = useState(false);
  const uploadDocuments = async (files: FileList | File[]) => {
    const accepted = Array.from(files).filter((file) => [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ].includes(file.type));
    if (!accepted.length) return;
    setUploadingDocuments(true);
    try {
      await onUploadDocuments(accepted);
    } finally {
      setUploadingDocuments(false);
      if (documentInput.current) documentInput.current.value = "";
    }
  };
  return (
    <div>
      <SectionCard title="Galerie de l'annonce" hint="La premiere photo servira de visuel principal.">
        <UploadBox urls={photoUrls} onUpload={onUploadPhotos} onRemove={onRemovePhoto} />
      </SectionCard>
      <SectionCard title="Documents">
        <div className="space-y-2">
          <input ref={documentInput} type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={(event) => event.target.files && void uploadDocuments(event.target.files)} />
          <Button type="button" variant="outline" onClick={() => documentInput.current?.click()} disabled={uploadingDocuments}>
            {uploadingDocuments ? <LoaderCircle className="size-4 animate-spin" /> : <FileUp className="size-4" />}
            {uploadingDocuments ? "Envoi en cours..." : "Televerser un document"}
          </Button>
          {documentUrls.length > 0 ? <p className="text-xs text-muted-foreground">{documentUrls.length} document(s) ajoute(s)</p> : null}
          <Label htmlFor="document-urls">URLs des documents, une par ligne</Label>
          <Textarea
            id="document-urls"
            value={documentUrls.join("\n")}
            onChange={(event) => onChange({ documentUrls: event.target.value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean) })}
            placeholder="https://exemple.com/titre-de-propriete.pdf"
            rows={5}
          />
        </div>
      </SectionCard>
    </div>
  );
}
