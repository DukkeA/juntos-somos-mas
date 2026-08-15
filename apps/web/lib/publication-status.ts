import type { PublicationSummary } from '@juntos/shared';

type PublicationStatusSource = {
  kind: PublicationSummary['kind'];
  case?: { caseType: 'MISSING' | 'FOUND' } | null;
};

export function supportsCommunitySignals(kind: PublicationSummary['kind']) {
  return kind === 'AID' || kind === 'RESOURCE';
}

export function resolvedPublicationLabel(publication: PublicationStatusSource) {
  if (publication.kind !== 'CASE') return 'Finalizada';

  return publication.case?.caseType === 'MISSING' ? 'Encontrada' : 'Caso resuelto';
}

export function resolvePublicationActionLabel(publication: PublicationStatusSource) {
  if (publication.kind !== 'CASE') return 'Marcar como finalizada';

  return publication.case?.caseType === 'MISSING'
    ? 'Marcar como encontrada'
    : 'Marcar caso resuelto';
}
