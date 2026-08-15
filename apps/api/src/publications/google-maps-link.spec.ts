import {
  coordinatesFromGoogleMapsUrl,
  resolveGoogleMapsLink,
} from './google-maps-link';

describe('Google Maps link resolver', () => {
  it('extracts coordinates without making a network request', async () => {
    const fetcher = jest.fn();
    await expect(
      resolveGoogleMapsLink(
        'https://www.google.com/maps/place/Bogota/@4.711,-74.0721,15z',
        fetcher,
      ),
    ).resolves.toMatchObject({ latitude: 4.711, longitude: -74.0721 });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('follows a Google short-link redirect and extracts its coordinates', async () => {
    const fetcher = jest.fn().mockResolvedValue({
      status: 302,
      headers: new Headers({
        location:
          'https://www.google.com/maps/place/Bogota/@4.711,-74.0721,15z',
      }),
    });
    await expect(
      resolveGoogleMapsLink('https://maps.app.goo.gl/abc', fetcher),
    ).resolves.toMatchObject({ latitude: 4.711, longitude: -74.0721 });
  });

  it('rejects redirects outside the Google allowlist', async () => {
    const fetcher = jest.fn().mockResolvedValue({
      status: 302,
      headers: new Headers({ location: 'https://example.com/private' }),
    });
    await expect(
      resolveGoogleMapsLink('https://maps.app.goo.gl/abc', fetcher),
    ).rejects.toThrow('fuera de Google Maps');
  });

  it('recognizes coordinates in a query parameter', () => {
    expect(
      coordinatesFromGoogleMapsUrl(
        new URL('https://maps.google.com/?q=6.2442,-75.5812'),
      ),
    ).toEqual({ latitude: 6.2442, longitude: -75.5812 });
  });
});
