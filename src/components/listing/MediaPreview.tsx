import { useI18n } from "@/i18n";

interface MediaPreviewProps {
  type?: string | undefined;
  url: string;
  alt?: string;
  className?: string;
}

export function MediaPreview({ type, url, alt = "", className }: MediaPreviewProps) {
  const { t } = useI18n();

  if (type === "VIDEO") {
    return (
      <video
        src={url}
        controls
        playsInline
        preload="metadata"
        aria-label={alt || t("Vidéo du bien")}
        className={className}
      />
    );
  }

  return <img src={url} alt={alt} className={className} />;
}
