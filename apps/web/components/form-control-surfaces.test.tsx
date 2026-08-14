import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTimePicker } from '@/components/date-time-picker';
import { FilterSelect } from '@/components/filter-select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

describe('form control surfaces', () => {
  it('uses the shared input surface across text, select, textarea, and date controls', () => {
    render(
      <>
        <Input aria-label="Texto" />
        <Textarea aria-label="Descripción" />
        <label htmlFor="test-select">Selección</label>
        <FilterSelect
          id="test-select"
          value=""
          onChange={vi.fn()}
          label="Selecciona"
          options={[{ value: 'ONE', label: 'Uno' }]}
        />
        <DateTimePicker id="test-date" onChange={vi.fn()} />
      </>,
    );

    expect(screen.getByLabelText('Texto')).toHaveClass('bg-input/65');
    expect(screen.getByLabelText('Descripción')).toHaveClass('bg-input/65');
    expect(screen.getByRole('combobox', { name: 'Selección' })).toHaveClass('bg-input/65');

    const dateTrigger = screen.getByRole('button', { name: /selecciona fecha y hora/i });
    expect(dateTrigger).toHaveClass('bg-input/65');

    fireEvent.click(dateTrigger);
    expect(screen.getByLabelText('Hora').closest('[data-slot="input-group"]')).toHaveClass(
      'bg-input/65',
    );
  });
});
