import type { TrackingParams } from '../types';

export function truncateStrings(params: TrackingParams, limit: number): TrackingParams {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [key, typeof value === 'string' ? value.slice(0, limit) : value]),
  );
}
