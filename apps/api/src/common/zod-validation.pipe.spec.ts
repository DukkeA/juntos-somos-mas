import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  const pipe = new ZodValidationPipe(z.object({ name: z.string().min(2) }));

  it('returns validated values', () => {
    expect(pipe.transform({ name: 'Ana' })).toEqual({ name: 'Ana' });
  });

  it('returns a structured validation error', () => {
    expect(() => pipe.transform({ name: '' })).toThrow(BadRequestException);
  });
});
