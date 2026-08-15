import type { ChangeEventHandler, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface InputCardProps {
  label: string;
  placeholder?: string;
  suffix?: string;
  type?: string;
  className?: string;
  defaultValue?: string;
  value?: string | number;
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
  onChange,
}: InputCardProps) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id} className="text-sm font-medium text-foreground/80">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={type}
          placeholder={placeholder}
          defaultValue={defaultValue}
          value={value}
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

export function SwitchCard({ label, description, icon, defaultChecked, checked, onCheckedChange }: SwitchCardProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md">
      <span className="flex items-center gap-3">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        <span>
          <span className="block text-sm font-medium">{label}</span>
          {description && (
            <span className="block text-xs text-muted-foreground">{description}</span>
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
