import { motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimelineStepProps {
  label: string;
  index: number;
  status: "done" | "current" | "todo";
  isLast?: boolean;
  onClick: () => void;
}

export function TimelineStep({ label, status, isLast, onClick }: TimelineStepProps) {
  return (
    <button type="button" onClick={onClick} className="group flex w-full items-start gap-4 text-left">
      <div className="flex flex-col items-center self-stretch">
        <motion.span
          layout
          className={cn(
            "flex items-center justify-center rounded-full border-2 transition-colors",
            status === "current" && "h-7 w-7 border-foreground",
            status === "done" && "h-6 w-6 border-primary bg-primary",
            status === "todo" && "h-6 w-6 border-transparent bg-muted",
          )}
        >
          {status === "current" && (
            <motion.span
              layoutId="timeline-dot"
              className="h-3.5 w-3.5 rounded-full bg-foreground"
            />
          )}
          {status === "done" && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
        </motion.span>
        {!isLast && <span className="mt-1 w-px flex-1 bg-border" />}
      </div>

      <span
        className={cn(
          "pb-8 text-sm transition-colors",
          status === "current" && "font-semibold text-foreground",
          status === "done" && "font-medium text-foreground/80 group-hover:text-primary",
          status === "todo" && "text-muted-foreground group-hover:text-foreground",
        )}
      >
        {label}
      </span>
    </button>
  );
}
