import { describe, expect, it } from 'vitest';
import {
  resolvedPublicationLabel,
  resolvePublicationActionLabel,
  supportsCommunitySignals,
} from '@/lib/publication-status';

describe('publication status presentation', () => {
  it('limits community signals to aids and resources', () => {
    expect(supportsCommunitySignals('CASE')).toBe(false);
    expect(supportsCommunitySignals('AID')).toBe(true);
    expect(supportsCommunitySignals('RESOURCE')).toBe(true);
  });

  it('uses found language when a missing case is resolved', () => {
    const publication = {
      kind: 'CASE' as const,
      case: { caseType: 'MISSING' as const },
    };

    expect(resolvedPublicationLabel(publication)).toBe('Encontrada');
    expect(resolvePublicationActionLabel(publication)).toBe('Marcar como encontrada');
  });

  it('uses finalization language for aids and resources', () => {
    const publication = { kind: 'RESOURCE' as const, case: null };

    expect(resolvedPublicationLabel(publication)).toBe('Finalizada');
    expect(resolvePublicationActionLabel(publication)).toBe('Marcar como finalizada');
  });
});
