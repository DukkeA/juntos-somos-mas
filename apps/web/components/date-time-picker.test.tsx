import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTimePicker } from '@/components/date-time-picker';

describe('DateTimePicker', () => {
  it('combines the shadcn calendar with a controlled time field', () => {
    const onChange = vi.fn();
    const value = new Date(2026, 7, 14, 16, 30);

    render(<DateTimePicker id="incident-date" value={value} onChange={onChange} required />);

    fireEvent.click(screen.getByRole('button', { name: /14 de agosto de 2026/i }));

    expect(screen.getByRole('grid')).toBeInTheDocument();
    const time = screen.getByLabelText('Hora');
    expect(time).toHaveValue('16:30');

    fireEvent.change(time, { target: { value: '08:45' } });

    const next = onChange.mock.calls.at(-1)?.[0] as Date;
    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth()).toBe(7);
    expect(next.getDate()).toBe(14);
    expect(next.getHours()).toBe(8);
    expect(next.getMinutes()).toBe(45);
  });
});
