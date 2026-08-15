import { describe, expect, it } from 'vitest';
import {
  googleMapsDirectionsUrl,
  googleMapsPlaceUrl,
  parseGoogleMapsCoordinates,
  roundMapCoordinate,
} from './map-location';

describe('map location utilities', () => {
  it.each([
    [
      'https://www.google.com/maps/place/Bogot%C3%A1/@4.6486259,-74.2478943,11z',
      4.6486259,
      -74.2478943,
    ],
    ['https://maps.google.com/?q=4.711,-74.0721', 4.711, -74.0721],
    ['https://www.google.com/maps/search/?api=1&query=6.2442%2C-75.5812', 6.2442, -75.5812],
    ['4.5709, -74.2973', 4.5709, -74.2973],
  ])('extracts coordinates from %s', (input, latitude, longitude) => {
    expect(parseGoogleMapsCoordinates(input)).toEqual({ latitude, longitude });
  });

  it('rejects links from non-Google hosts', () => {
    expect(parseGoogleMapsCoordinates('https://example.com/?q=4.7,-74.1')).toBeNull();
  });

  it('returns null for shortened links until the redirect is resolved', () => {
    expect(parseGoogleMapsCoordinates('https://maps.app.goo.gl/AbCdEf')).toBeNull();
  });

  it('builds no-key Google Maps action links', () => {
    const point = { latitude: 4.711, longitude: -74.0721 };
    expect(googleMapsPlaceUrl(point)).toContain('query=4.711,-74.0721');
    expect(googleMapsDirectionsUrl(point)).toContain('destination=4.711,-74.0721');
  });

  it('rounds stored coordinates to the database precision', () => {
    expect(roundMapCoordinate(4.71100049)).toBe(4.711);
  });
});
