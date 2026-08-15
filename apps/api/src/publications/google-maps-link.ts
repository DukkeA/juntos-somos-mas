const MAX_REDIRECTS = 4;
const REQUEST_TIMEOUT_MS = 5_000;

export type ResolvedGoogleMapsLink = {
  resolvedUrl: string;
  latitude: number | null;
  longitude: number | null;
};

function isAllowedGoogleMapsHost(hostname: string) {
  const host = hostname.toLowerCase();
  return (
    host === 'goo.gl' ||
    host === 'maps.app.goo.gl' ||
    host === 'google.com' ||
    host.endsWith('.google.com')
  );
}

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

export function coordinatesFromGoogleMapsUrl(url: URL) {
  const atCoordinates = url.pathname.match(
    /@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/,
  );
  const dataCoordinates = `${url.pathname}${url.search}`.match(
    /!3d(-?\d{1,2}(?:\.\d+))!4d(-?\d{1,3}(?:\.\d+))/,
  );
  const queryCoordinates = ['query', 'q', 'll']
    .map((parameter) => url.searchParams.get(parameter) ?? '')
    .map((value) =>
      value.match(/(-?\d{1,2}(?:\.\d+)?)[,\s]+(-?\d{1,3}(?:\.\d+)?)/),
    )
    .find(Boolean);
  const match = atCoordinates ?? dataCoordinates ?? queryCoordinates;
  if (!match) return null;

  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  return validCoordinates(latitude, longitude) ? { latitude, longitude } : null;
}

export async function resolveGoogleMapsLink(
  value: string,
  fetcher: typeof fetch = fetch,
): Promise<ResolvedGoogleMapsLink> {
  let current = new URL(value);

  for (let redirect = 0; redirect <= MAX_REDIRECTS; redirect += 1) {
    if (!isAllowedGoogleMapsHost(current.hostname)) {
      throw new Error('El enlace redirige fuera de Google Maps');
    }

    const coordinates = coordinatesFromGoogleMapsUrl(current);
    if (coordinates) {
      return { resolvedUrl: current.toString(), ...coordinates };
    }

    if (redirect === MAX_REDIRECTS) break;

    const response = await fetcher(current, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { 'user-agent': 'JuntosSomosMas/1.0 map-link-resolver' },
    });
    const location = response.headers.get('location');
    if (!location || response.status < 300 || response.status >= 400) break;
    current = new URL(location, current);
  }

  return {
    resolvedUrl: current.toString(),
    latitude: null,
    longitude: null,
  };
}
