import { CITIES_LIST } from '../data/cities';
import type { CityLocation } from '../types';

export const KAABA_LAT = 21.4225;
export const KAABA_LNG = 39.8262;

export const LAHORE_DEFAULT = {
  city: 'Lahore',
  country: 'Pakistan',
  lat: 31.5204,
  lng: 74.3587,
} as const;

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

/**
 * Great-circle initial bearing (forward azimuth) from user coordinates
 * to the Kaaba (21.4225, 39.8262). Returns degrees in [0, 360).
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const dLambda = toRad(KAABA_LNG - lng);

  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);

  const raw = toDeg(Math.atan2(y, x));
  return (raw + 360) % 360;
}

/**
 * Haversine great-circle distance in kilometers from user coordinates
 * to the Kaaba (21.4225, 39.8262).
 */
export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dPhi = toRad(KAABA_LAT - lat);
  const dLambda = toRad(KAABA_LNG - lng);
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);

  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Converts a compass bearing [0, 360) into a clear direction label.
 * For Pakistan (approx 255°–269°), returns "West" or "West / South-West".
 */
export function getDirectionName(bearing: number): string {
  const b = ((bearing % 360) + 360) % 360;
  if (b >= 337.5 || b < 22.5) return 'North';
  if (b < 67.5) return 'North-East';
  if (b < 112.5) return 'East';
  if (b < 157.5) return 'South-East';
  if (b < 202.5) return 'South';
  if (b < 236.25) return 'South-West';
  if (b < 258.75) return 'West / South-West';
  if (b < 281.25) return 'West';
  return 'North-West';
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

/**
 * Shortest signed angular difference from `fromDeg` to `toDeg` in [-180, 180].
 */
export function normalizeAngleDelta(fromDeg: number, toDegVal: number): number {
  let diff = ((toDegVal - fromDeg) % 360 + 540) % 360 - 180;
  if (diff === -180) diff = 180;
  return diff;
}

/**
 * Offline nearest-city helper using Haversine distance against bundled cities.
 */
export function findNearestCity(lat: number, lng: number): {
  city: CityLocation;
  distanceKm: number;
} {
  let best = CITIES_LIST[0];
  let bestDist = Number.POSITIVE_INFINITY;

  for (const c of CITIES_LIST) {
    const R = 6371;
    const dPhi = toRad(c.lat - lat);
    const dLambda = toRad(c.lng - lng);
    const a =
      Math.sin(dPhi / 2) ** 2 +
      Math.cos(toRad(lat)) * Math.cos(toRad(c.lat)) * Math.sin(dLambda / 2) ** 2;
    const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }

  return { city: best, distanceKm: bestDist };
}
