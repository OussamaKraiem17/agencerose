import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Star, UploadCloud, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { toast } from "sonner";

interface UploadBoxProps {
  media: Array<{ url: string; type: "PHOTO" | "VIDEO" }>;
  onUpload: (files: File[]) => Promise<void>;
  onRemove: (url: string) => Promise<void>;
  allowVideos?: boolean;
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

export function UploadBox({ media, onUpload, onRemove, allowVideos = false }: UploadBoxProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [removingUrl, setRemovingUrl] = useState<string | null>(null);

  const upload = async (files: FileList | File[]) => {
    const selected = Array.from(files);
    const accepted = selected.filter(
      (file) =>
        (IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_SIZE) ||
        (allowVideos && VIDEO_TYPES.includes(file.type) && file.size <= MAX_VIDEO_SIZE),
    );
    if (accepted.length !== selected.length) {
      toast.error(
        t("Certains fichiers ne sont pas pris en charge ou dépassent la taille maximale."),
      );
    }
    if (!accepted.length) return;
    setIsUploading(true);
    try {
      await onUpload(accepted);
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

  let photoIndex = 0;

  return (
    <div className="space-y-6">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={[...IMAGE_TYPES, ...(allowVideos ? VIDEO_TYPES : [])].join(",")}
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
          {t(
            allowVideos
              ? "Photos JPEG, PNG ou WebP (10 Mo max) ; vidéos MP4, WebM ou MOV (50 Mo max)."
              : "JPEG, PNG ou WebP, 10 Mo maximum",
          )}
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
          {isUploading
            ? t("Envoi en cours...")
            : t(allowVideos ? "Choisir des photos ou vidéos" : "Choisir des photos")}
        </Button>
      </div>

      {media.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {media.map((item) => {
            const currentPhotoIndex = item.type === "PHOTO" ? ++photoIndex : undefined;
            return (
              <div
                key={item.url}
                className="group relative aspect-4/3 overflow-hidden rounded-xl border border-border bg-muted shadow-sm"
              >
                {item.type === "VIDEO" ? (
                  <video
                    src={item.url}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={t("Vidéo du bien")}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={`${t("Photo")} ${currentPhotoIndex} ${t("du bien")}`}
                    className="h-full w-full object-cover"
                  />
                )}
                {currentPhotoIndex === 1 && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground shadow">
                    <Star className="h-3 w-3 fill-current" />
                    {t("Photo principale")}
                  </span>
                )}
                {item.type === "VIDEO" ? (
                  <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-card/95 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow">
                    <Video className="size-3" />
                    {t("Vidéo")}
                  </span>
                ) : null}
                <button
                  type="button"
                  aria-label={`${t("Retirer")} ${item.type === "VIDEO" ? t("la vidéo") : t("la photo")}`}
                  disabled={removingUrl === item.url}
                  onClick={() => void remove(item.url)}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-card/95 shadow disabled:opacity-60"
                >
                  {removingUrl === item.url ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
