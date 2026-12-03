import type { TrackingEvent } from '../events/TrackingEvent';

export type Next = (event: TrackingEvent) => void;

export interface TrackingMiddleware {
  handle: (event: TrackingEvent, next: Next) => void
}
