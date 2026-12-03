import { afterEach, describe, expect, it, vi } from 'vitest';
import { CatalogEvent, CustomEvent, Tracker } from '../src';
import type { DriverContext, EventRegistrar, TrackingDriver, TrackingEvent } from '../src';
import { FakeConsentDriver, FakeScriptLoader } from '../src/testing';

declare module '../src' {
  interface TrackingDriverConfigs {
    recording: { label: string }
  }
}

class RecordingDriver implements TrackingDriver {
  readonly events: TrackingEvent[] = [];
  boots = 0;

  constructor(readonly category: 'necessary' | 'analytics' | 'marketing') {}

  subscribe(events: EventRegistrar): void {
    events.listen(CatalogEvent, event => this.events.push(event));
    events.listen(CustomEvent, event => this.events.push(event));
  }

  boot(_context: DriverContext): void {
    this.boots++;
  }
}

function makeTracker(accepted: string[] = ['necessary']) {
  const consent = new FakeConsentDriver(accepted);
  const driver = new RecordingDriver('analytics');
  const tracker = new Tracker({
    currency: 'TRY',
    drivers: { recording: { driver: 'recording', label: 'test' } },
  }, new FakeScriptLoader()).extend('recording', () => driver);

  tracker.consent.extend('none', () => consent);

  return { tracker, driver, consent };
}

describe('Tracker', () => {
  afterEach(() => vi.restoreAllMocks());

  it('dispatches catalog events with their data, alias and context', () => {
    const { tracker, driver } = makeTracker(['analytics']);
    tracker.shareParams(() => ({ app_platform: 'web' }));
    tracker.boot();

    tracker.dispatch('content.share', { method: 'copy', contentType: 'event', id: 7, params: { app_platform: 'ios', extra: 1 } }, { as: 'event.share' });

    const [event] = driver.events;
    expect(event).toBeInstanceOf(CatalogEvent);
    expect(event!.name).toBe('content.share');
    expect(event!.label).toBe('event.share');
    expect(event!.currency).toBe('TRY');
    expect(event!.params).toEqual({ app_platform: 'web', extra: 1 });
  });

  it('prefers the currency given with the event', () => {
    const { tracker, driver } = makeTracker(['analytics']);
    tracker.boot();

    tracker.dispatch('checkout.purchase', { value: 10, currency: 'EUR', transactionId: 'order-1' });

    expect(driver.events[0]!.currency).toBe('EUR');
  });

  it('dispatches unknown names as custom events', () => {
    const { tracker, driver } = makeTracker(['analytics']);
    tracker.boot();

    tracker.dispatch('story.open', { params: { ring: 'weekend' } });

    expect(driver.events[0]).toBeInstanceOf(CustomEvent);
    expect(driver.events[0]!.label).toBe('story.open');
  });

  it('delivers events only while the driver category is granted', () => {
    const { tracker, driver, consent } = makeTracker();
    tracker.boot();

    tracker.dispatch('auth.login', { method: 'email' });
    consent.change(['necessary', 'analytics']);
    tracker.dispatch('auth.register', { method: 'email' });

    expect(driver.events.map(event => event.name)).toEqual(['auth.register']);
  });

  it('boots drivers once', () => {
    const { tracker, driver } = makeTracker();

    tracker.boot();
    tracker.boot();

    expect(driver.boots).toBe(1);
  });

  it('registers driver classes under their own name', () => {
    const driver = new RecordingDriver('necessary');
    const create = vi.fn(() => driver);
    const tracker = new Tracker({ drivers: { main: { driver: 'recording', label: 'main' } } }, new FakeScriptLoader())
      .extend({ driver: 'recording', create });

    tracker.boot();
    tracker.dispatch('auth.login', { method: 'email' });

    expect(create).toHaveBeenCalledWith({ driver: 'recording', label: 'main' });
    expect(driver.events).toHaveLength(1);
  });

  it('skips drivers whose factory returns null and warns about unknown drivers', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const tracker = new Tracker({
      drivers: {
        empty: { driver: 'recording', label: 'empty' },
        unknown: { driver: 'missing' as 'recording', label: 'unknown' },
      },
    }, new FakeScriptLoader()).extend('recording', () => null);

    tracker.boot();

    expect(warn).toHaveBeenCalledWith('[tracking] Driver "missing" is not registered.');
  });
});
