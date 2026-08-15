import { SectionCard } from "@/components/listing/SectionCard";
import { UploadBox } from "@/components/listing/UploadBox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface StepPhotosProps {
  photoUrls: string[];
  documentUrls: string[];
  onChange: (next: { photoUrls?: string[]; documentUrls?: string[] }) => void;
  onUploadPhotos: (files: File[]) => Promise<void>;
  onRemovePhoto: (url: string) => Promise<void>;
}

export function StepPhotos({ photoUrls, documentUrls, onChange, onUploadPhotos, onRemovePhoto }: StepPhotosProps) {
  return (
    <div>
      <SectionCard title="Galerie de l'annonce" hint="La premiere photo servira de visuel principal.">
        <UploadBox urls={photoUrls} onUpload={onUploadPhotos} onRemove={onRemovePhoto} />
      </SectionCard>
      <SectionCard title="Documents">
        <div className="space-y-2">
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
