'use client';

import { CalendarDays, Clock2 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Field, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

type DateTimePickerProps = {
  id: string;
  value?: Date;
  onChange: (value: Date | undefined) => void;
  placeholder?: string;
  required?: boolean;
  clearLabel?: string;
  className?: string;
};

function timeValue(value?: Date) {
  if (!value) return '';
  return `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
}

export function DateTimePicker({
  id,
  value,
  onChange,
  placeholder = 'Selecciona fecha y hora',
  required = false,
  clearLabel = 'Quitar fecha',
  className,
}: DateTimePickerProps) {
  const selectDate = (date?: Date) => {
    if (!date) return;
    const next = new Date(date);
    const source = value ?? new Date();
    next.setHours(source.getHours(), source.getMinutes(), 0, 0);
    onChange(next);
  };

  const selectTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return;
    const next = value ? new Date(value) : new Date();
    next.setHours(hours, minutes, 0, 0);
    onChange(next);
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-required={required}
            className={cn(
              'h-11 w-full justify-start bg-background px-3 font-normal',
              !value && 'text-muted-foreground',
              className,
            )}
          />
        }
      >
        <CalendarDays data-icon="inline-start" />
        {value ? format(value, "PPP 'a las' HH:mm", { locale: es }) : placeholder}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto gap-0 overflow-hidden p-0">
        <Calendar
          mode="single"
          selected={value}
          onSelect={selectDate}
          locale={es}
          captionLayout="dropdown"
          className="p-3"
        />
        <Separator />
        <div className="flex items-end gap-2 p-3">
          <Field className="min-w-0 flex-1 gap-2">
            <FieldLabel htmlFor={`${id}-time`}>Hora</FieldLabel>
            <InputGroup className="h-11 rounded-lg bg-input/65">
              <InputGroupInput
                id={`${id}-time`}
                type="time"
                value={timeValue(value)}
                onChange={(event) => selectTime(event.target.value)}
                className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
              />
              <InputGroupAddon>
                <Clock2 className="text-muted-foreground" />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          {!required && value && (
            <Button type="button" variant="ghost" onClick={() => onChange(undefined)}>
              {clearLabel}
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
