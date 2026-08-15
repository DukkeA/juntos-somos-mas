export const COLOMBIA_MAP_CENTER = {
  latitude: 4.5709,
  longitude: -74.2973,
} as const;

export type MapCoordinates = {
  latitude: number;
  longitude: number;
};

function validCoordinates(latitude: number, longitude: number) {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

function coordinatesFromPair(value: string): MapCoordinates | null {
  const match = value.match(/(-?\d{1,2}(?:\.\d+)?)[,\s]+(-?\d{1,3}(?:\.\d+)?)/);
  if (!match) return null;

  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  return validCoordinates(latitude, longitude) ? { latitude, longitude } : null;
}

export function parseGoogleMapsCoordinates(value: string): MapCoordinates | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();
    const isGoogleHost =
      host === 'goo.gl' ||
      host === 'maps.app.goo.gl' ||
      host === 'google.com' ||
      host.endsWith('.google.com');
    if (!isGoogleHost) return null;

    const atCoordinates = url.pathname.match(/@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/);
    if (atCoordinates) {
      const latitude = Number(atCoordinates[1]);
      const longitude = Number(atCoordinates[2]);
      if (validCoordinates(latitude, longitude)) return { latitude, longitude };
    }

    const dataCoordinates = `${url.pathname}${url.search}`.match(
      /!3d(-?\d{1,2}(?:\.\d+))!4d(-?\d{1,3}(?:\.\d+))/,
    );
    if (dataCoordinates) {
      const latitude = Number(dataCoordinates[1]);
      const longitude = Number(dataCoordinates[2]);
      if (validCoordinates(latitude, longitude)) return { latitude, longitude };
    }

    for (const parameter of ['query', 'q', 'll']) {
      const coordinates = coordinatesFromPair(url.searchParams.get(parameter) ?? '');
      if (coordinates) return coordinates;
    }

    return null;
  } catch {
    return coordinatesFromPair(trimmed);
  }
}

export function googleMapsPlaceUrl({ latitude, longitude }: MapCoordinates) {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}

export function googleMapsDirectionsUrl({ latitude, longitude }: MapCoordinates) {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

export function roundMapCoordinate(value: number) {
  return Number(value.toFixed(6));
}
