import type { ChangeEventHandler, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

interface InputCardProps {
  label: string;
  placeholder?: string;
  suffix?: string;
  type?: string;
  className?: string;
  defaultValue?: string;
  value?: string | number;
  required?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
}

export function InputCard({
  label,
  placeholder,
  suffix,
  type = "text",
  className,
  defaultValue,
  value,
  required,
  onChange,
}: InputCardProps) {
  const { t } = useI18n();
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id} className="text-sm font-medium text-foreground/80">
        {t(label)}
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            {" "}
            *
          </span>
        ) : null}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={type}
          placeholder={placeholder ? t(placeholder) : undefined}
          defaultValue={defaultValue}
          value={value}
          required={required}
          onChange={onChange}
          className="h-12 rounded-xl border-border bg-card pr-14 shadow-sm transition-shadow focus-visible:shadow-md"
        />
        {suffix && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

interface SwitchCardProps {
  label: string;
  description?: string;
  icon?: ReactNode;
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function SwitchCard({
  label,
  description,
  icon,
  defaultChecked,
  checked,
  onCheckedChange,
}: SwitchCardProps) {
  const { t } = useI18n();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md">
      <span className="flex items-center gap-3">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        <span>
          <span className="block text-sm font-medium">{t(label)}</span>
          {description && (
            <span className="block text-xs text-muted-foreground">{t(description)}</span>
          )}
        </span>
      </span>
      <Switch
        defaultChecked={checked === undefined ? (defaultChecked ?? false) : undefined}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
    </label>
  );
}
