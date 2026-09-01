import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const EMPTY_VALUE = "__crm_empty__";

export type CrmChoiceOption = string | { value: string; label: string };

type CrmChoiceSelectProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly CrmChoiceOption[];
  placeholder?: string;
  allowEmpty?: boolean;
  emptyLabel?: string;
};

export function CrmChoiceSelect({
  value,
  onValueChange,
  options,
  placeholder = "Sélectionner",
  allowEmpty = false,
  emptyLabel = "Non renseigné",
}: CrmChoiceSelectProps) {
  const normalizedOptions = options.map((option) =>
    typeof option === "string" ? { value: option, label: option } : option,
  );
  const hasLegacyValue = Boolean(
    value && !normalizedOptions.some((option) => option.value === value),
  );

  return (
    <Select
      value={value || (allowEmpty ? EMPTY_VALUE : undefined)}
      onValueChange={(nextValue) => onValueChange(nextValue === EMPTY_VALUE ? "" : nextValue)}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {allowEmpty ? <SelectItem value={EMPTY_VALUE}>{emptyLabel}</SelectItem> : null}
        {hasLegacyValue ? <SelectItem value={value}>{value}</SelectItem> : null}
        {normalizedOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
