import { afterEach, describe, expect, it, vi } from 'vitest';
import { CatalogEvent, Tracker } from '../src';
import type { ConsentCategory, EventRegistrar, TrackingConfig, TrackingDriver, TrackingMiddleware } from '../src';
import { FakeConsentDriver, FakeScriptLoader } from '../src/testing';

declare module '../src' {
  interface TrackingDriverConfigs {
    listening: { events: string[] }
  }
}

class ListeningDriver implements TrackingDriver {
  constructor(readonly category: ConsentCategory, private readonly names: string[]) {}

  subscribe(events: EventRegistrar): void {
    for (const name of this.names) events.listen(name, () => {});
  }

  boot(): void {}
}

class SkipStaff implements TrackingMiddleware {
  handle(): void {}
}

function makeTracker(accepted: string[], config: TrackingConfig = {}) {
  const tracker = new Tracker({
    debug: true,
    ...config,
    drivers: {
      umami: { driver: 'listening', category: 'necessary', events: ['auth.login', 'checkout.purchase', 'content.share'] },
      analytics: { driver: 'listening', events: ['auth.login', 'checkout.purchase'] },
      pixel: { driver: 'listening', category: 'marketing', events: ['checkout.purchase'] },
      ...config.drivers,
    },
  }, new FakeScriptLoader()).extend('listening', ({ category = 'analytics', events }) => events.length ? new ListeningDriver(category, events) : null);

  tracker.consent.extend('none', () => new FakeConsentDriver(accepted));

  return tracker;
}

function spyLog() {
  return vi.spyOn(console, 'log').mockImplementation(() => {});
}

describe('DebugLog', () => {
  afterEach(() => vi.restoreAllMocks());

  it('logs the booted drivers with their category and the drivers that were not created', () => {
    const log = spyLog();

    makeTracker([], { drivers: { empty: { driver: 'listening', events: [] } } }).boot();

    expect(log).toHaveBeenCalledWith('[tracking] Booted: umami (necessary), analytics (analytics), pixel (marketing) | not created: empty');
  });

  it('logs the drivers an event was sent to and the drivers consent held it back from', () => {
    const tracker = makeTracker(['analytics']);
    tracker.boot();
    const log = spyLog();

    tracker.dispatch('checkout.purchase', { value: 10, transactionId: 'order-1' });

    expect(log).toHaveBeenCalledWith('[tracking] checkout.purchase → umami, analytics | no consent: pixel (marketing)', expect.any(CatalogEvent));
  });

  it('logs the alias of an event', () => {
    const tracker = makeTracker([]);
    tracker.boot();
    const log = spyLog();

    tracker.dispatch('content.share', { method: 'copy', contentType: 'event' }, { as: 'event.share' });

    expect(log.mock.calls[0]![0]).toBe('[tracking] content.share as event.share → umami');
  });

  it('logs events no driver listens to', () => {
    const tracker = makeTracker([]);
    tracker.boot();
    const log = spyLog();

    tracker.dispatch('search.submit', { term: 'concert' });

    expect(log.mock.calls[0]![0]).toBe('[tracking] search.submit → no listening driver');
  });

  it('logs events dispatched before the tracker boots', () => {
    const log = spyLog();

    makeTracker([]).dispatch('auth.login', { method: 'email' });

    expect(log.mock.calls[0]![0]).toBe('[tracking] auth.login → not sent, tracker not booted');
  });

  it('logs the middleware that dropped an event', () => {
    const tracker = makeTracker([]).middleware(new SkipStaff());
    tracker.boot();
    const log = spyLog();

    tracker.dispatch('auth.login', { method: 'email' });

    expect(log).toHaveBeenCalledWith('[tracking] auth.login → dropped by SkipStaff', expect.any(CatalogEvent));
  });

  it('names anonymous middleware generically', () => {
    const tracker = makeTracker([]).middleware(() => {});
    tracker.boot();
    const log = spyLog();

    tracker.dispatch('auth.login', { method: 'email' });

    expect(log.mock.calls[0]![0]).toBe('[tracking] auth.login → dropped by middleware');
  });

  it('keeps the drivers of an event apart from an event its listener dispatches', () => {
    const tracker = makeTracker(['analytics']);
    tracker.events.listen('checkout.purchase', () => tracker.dispatch('auth.login', { method: 'email' }));
    tracker.boot();
    const log = spyLog();

    tracker.dispatch('checkout.purchase', { value: 10, transactionId: 'order-1' });

    expect(log.mock.calls.map(([message]) => message)).toEqual([
      '[tracking] auth.login → umami, analytics',
      '[tracking] checkout.purchase → umami, analytics | no consent: pixel (marketing)',
    ]);
  });

  it('logs nothing without debug', () => {
    const log = spyLog();
    const tracker = makeTracker(['analytics'], { debug: false });

    tracker.boot();
    tracker.dispatch('auth.login', { method: 'email' });

    expect(log).not.toHaveBeenCalled();
  });
});
