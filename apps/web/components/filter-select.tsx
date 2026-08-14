'use client';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function FilterSelect({
  value,
  onChange,
  label,
  options,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  options: Array<{ value: string; label: string }>;
  id?: string;
}) {
  const selectedLabel = options.find((option) => option.value === value)?.label;
  return (
    <Select value={value || null} onValueChange={(next) => onChange(next ?? '')}>
      <SelectTrigger id={id} className="w-full bg-background">
        <SelectValue placeholder={label}>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
