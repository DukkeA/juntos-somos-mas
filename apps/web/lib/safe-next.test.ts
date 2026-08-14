import { describe, expect, it } from 'vitest';
import { safeNextPath } from './safe-next';

describe('safeNextPath', () => {
  it('permite rutas locales', () => expect(safeNextPath('/publicar')).toBe('/publicar'));
  it('rechaza URLs con dos barras', () =>
    expect(safeNextPath('//evil.example', '/inicio')).toBe('/inicio'));
  it('rechaza barras inversas', () =>
    expect(safeNextPath('/\\evil.example', '/inicio')).toBe('/inicio'));
});
