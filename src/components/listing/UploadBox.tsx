import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Star, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

interface UploadBoxProps {
  urls: string[];
  onUpload: (files: File[]) => Promise<void>;
  onRemove: (url: string) => Promise<void>;
}

export function UploadBox({ urls, onUpload, onRemove }: UploadBoxProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [removingUrl, setRemovingUrl] = useState<string | null>(null);

  const upload = async (files: FileList | File[]) => {
    const images = Array.from(files).filter((file) =>
      ["image/jpeg", "image/png", "image/webp"].includes(file.type),
    );
    if (!images.length) return;
    setIsUploading(true);
    try {
      await onUpload(images);
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = async (url: string) => {
    setRemovingUrl(url);
    try {
      await onRemove(url);
    } finally {
      setRemovingUrl(null);
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => event.target.files && void upload(event.target.files)}
      />
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void upload(event.dataTransfer.files);
        }}
        className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/40 px-6 py-12 text-center"
      >
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <UploadCloud className="h-7 w-7 text-primary" />
        </span>
        <p className="font-semibold">{t("Ajoutez les photos du bien")}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("JPEG, PNG ou WebP, 10 Mo maximum")}
        </p>
        <Button
          type="button"
          className="mt-5"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
        >
          {isUploading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          {isUploading ? t("Envoi en cours...") : t("Choisir des photos")}
        </Button>
      </div>

      {urls.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {urls.map((src, index) => (
            <div
              key={src}
              className="group relative aspect-4/3 overflow-hidden rounded-xl border border-border bg-muted shadow-sm"
            >
              <img
                src={src}
                alt={`Photo ${index + 1} du bien`}
                className="h-full w-full object-cover"
              />
              {index === 0 && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground shadow">
                  <Star className="h-3 w-3 fill-current" />
                  {t("Photo principale")}
                </span>
              )}
              <button
                type="button"
                aria-label={t("Retirer la photo")}
                disabled={removingUrl === src}
                onClick={() => void remove(src)}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-card/95 shadow disabled:opacity-60"
              >
                {removingUrl === src ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <X className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
