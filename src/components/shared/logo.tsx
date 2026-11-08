import logoRed from "@/assets/brand/logo-red.png";
import logoWhite from "@/assets/brand/logo-white.png";
import logoRedV2 from "../../../LOGO_AGENCE_ROSE_ROUGE_v2.png";
import logoWhiteV2 from "../../../LOGO_AGENCE_ROSE_BLANC_v2.png";
import { cn } from "@/lib/utils";

export function Logo({
  inverted = false,
  compact = false,
  version = "current",
  className,
}: {
  inverted?: boolean;
  compact?: boolean;
  version?: "current" | "v2";
  className?: string;
}) {
  const useV2 = version === "v2";
  const size = compact
    ? useV2
      ? "h-12 w-[152px] object-cover object-center"
      : "w-[72px]"
    : "w-[96px]";
  const width = compact ? (useV2 ? 152 : 72) : 96;
  const height = compact ? (useV2 ? 52 : 52) : 69;
  const redLogo = useV2 ? logoRedV2 : logoRed;
  const whiteLogo = useV2 ? logoWhiteV2 : logoWhite;

  return (
    <span className="flex items-center gap-3">
      {inverted ? (
        <img
          src={whiteLogo}
          alt="Logo AgenceRose"
          width={width}
          height={height}
          className={cn(useV2 && compact ? size : `h-auto ${size} object-contain`, className)}
        />
      ) : (
        <>
          <img
            src={redLogo}
            alt="Logo AgenceRose"
            width={width}
            height={height}
            className={cn(
              useV2 && compact ? size : `h-auto ${size} object-contain`,
              "dark:hidden",
              className,
            )}
          />
          <img
            src={whiteLogo}
            alt=""
            aria-hidden="true"
            width={width}
            height={height}
            className={cn(
              "hidden",
              useV2 && compact ? size : `h-auto ${size} object-contain`,
              "dark:block",
              className,
            )}
          />
        </>
      )}
    </span>
  );
}
