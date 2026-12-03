import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Next, TrackingEvent, TrackingMiddleware } from '../src';
import { TrackerFake } from '../src/testing';

class ScrubSearchTerm implements TrackingMiddleware {
  handle(event: TrackingEvent, next: Next): void {
    if (event.is('search.submit') && event.data.term?.includes('@')) {
      return next(event.with({ term: undefined }));
    }

    next(event);
  }
}

class DropEverything implements TrackingMiddleware {
  handle(): void {}
}

describe('Pipeline', () => {
  afterEach(() => vi.restoreAllMocks());

  it('passes events through middleware in the order it was added', () => {
    const calls: string[] = [];
    const tracker = new TrackerFake().middleware(
      (event, next) => {
        calls.push('first');
        next(event);
      },
      (event, next) => {
        calls.push('second');
        next(event);
      },
    );

    tracker.dispatch('auth.login', { method: 'email' });

    expect(calls).toEqual(['first', 'second']);
    tracker.assertDispatched('auth.login');
  });

  it('dispatches the event a middleware passes on', () => {
    const tracker = new TrackerFake().middleware(new ScrubSearchTerm());

    tracker.dispatch('search.submit', { term: 'jane@example.com' });
    tracker.dispatch('search.submit', { term: 'concert' });

    expect(tracker.dispatched('search.submit').map(event => event.data.term)).toEqual([undefined, 'concert']);
  });

  it('drops events a middleware does not pass on', () => {
    const later = vi.fn();
    const tracker = new TrackerFake().middleware(new DropEverything(), later);

    tracker.dispatch('auth.login', { method: 'email' });

    tracker.assertNothingDispatched();
    expect(later).not.toHaveBeenCalled();
  });

  it('drops the event and logs the error when a middleware throws', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const tracker = new TrackerFake().middleware(() => {
      throw new Error('broken');
    });

    expect(() => tracker.dispatch('auth.login', { method: 'email' })).not.toThrow();

    tracker.assertNothingDispatched();
    expect(error).toHaveBeenCalledWith('[tracking] A middleware failed.', expect.any(Error));
  });
});
