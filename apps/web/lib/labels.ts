export const labels = {
  CASE: 'Persona o mascota',
  AID: 'Ayuda',
  RESOURCE: 'Lugar de apoyo',
  PERSON: 'Persona',
  PET: 'Mascota',
  MISSING: 'Desaparecida',
  FOUND: 'Encontrada',
  OFFER: 'Ofrece',
  REQUEST: 'Necesita',
  WATER: 'Agua',
  FOOD: 'Alimentos',
  TRANSPORT: 'Transporte',
  SHELTER: 'Alojamiento',
  MEDICAL: 'Atención médica',
  SUPPLIES: 'Insumos',
  VOLUNTEERING: 'Voluntariado',
  ANIMAL_RESCUE: 'Rescate animal',
  OTHER: 'Otro',
  COLLECTION_CENTER: 'Centro de acopio',
  COMMUNITY_KITCHEN: 'Restaurante comunitario',
  MEDICAL_POINT: 'Punto médico',
  VETERINARY_POINT: 'Punto veterinario',
  SUPPLY_DISTRIBUTION: 'Distribución de ayudas',
} as const;

export function labelFor(value?: string | null) {
  return value ? (labels[value as keyof typeof labels] ?? value) : '';
}

export function relativeDate(value: string) {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat('es-CO', { numeric: 'auto' });
  if (Math.abs(seconds) < 60) return formatter.format(seconds, 'second');
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, 'hour');
  return formatter.format(Math.round(hours / 24), 'day');
}
