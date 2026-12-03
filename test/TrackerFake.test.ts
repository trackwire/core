import { describe, expect, it } from 'vitest';
import { CatalogEvent, CustomEvent, Tracker } from '../src';
import type { DriverContext, EventRegistrar, TrackingDriver } from '../src';
import { FakeConsentDriver, TrackerFake } from '../src/testing';

declare module '../src' {
  interface TrackingDriverConfigs {
    silent: object
  }
}

class SilentDriver implements TrackingDriver {
  readonly category = 'analytics';
  received = 0;

  subscribe(events: EventRegistrar): void {
    events.listen(CatalogEvent, () => this.received++);
  }

  boot(_context: DriverContext): void {}
}

describe('TrackerFake', () => {
  it('is a tracker that records events with their data, alias and context', () => {
    const tracker = new TrackerFake({ currency: 'TRY' });
    tracker.shareParams(() => ({ app_platform: 'web' }));

    tracker.dispatch('checkout.purchase', { value: 150, transactionId: 'order-1' }, { as: 'order.payment.success' });

    expect(tracker).toBeInstanceOf(Tracker);
    const [event] = tracker.dispatched('checkout.purchase');
    expect(event).toBeInstanceOf(CatalogEvent);
    expect(event!.data.transactionId).toBe('order-1');
    expect(event!.label).toBe('order.payment.success');
    expect(event!.currency).toBe('TRY');
    expect(event!.params).toEqual({ app_platform: 'web' });
  });

  it('records custom events', () => {
    const tracker = new TrackerFake();

    tracker.dispatch('story.open', { id: 3 });

    expect(tracker.dispatched('story.open')[0]).toBeInstanceOf(CustomEvent);
    tracker.assertDispatched('story.open', event => event.data.id === 3);
  });

  it('filters dispatched events by a constraint', () => {
    const tracker = new TrackerFake();

    tracker.dispatch('cart.add', { value: 10 });
    tracker.dispatch('cart.add', { value: 20 });

    expect(tracker.dispatched('cart.add', event => event.data.value > 15)).toHaveLength(1);
    expect(tracker.dispatched('cart.remove')).toEqual([]);
  });

  it('asserts that an event was dispatched', () => {
    const tracker = new TrackerFake();

    tracker.dispatch('auth.login', { method: 'email' });

    tracker.assertDispatched('auth.login');
    tracker.assertDispatched('auth.login', event => event.data.method === 'email');
    expect(() => tracker.assertDispatched('auth.login', event => event.data.method === 'google')).toThrow('The expected [auth.login] event was not dispatched.');
    expect(() => tracker.assertDispatched('auth.register')).toThrow('The expected [auth.register] event was not dispatched.');
  });

  it('asserts how many times an event was dispatched', () => {
    const tracker = new TrackerFake();

    tracker.dispatch('cart.add', { value: 10 });
    tracker.dispatch('cart.add', { value: 20 });
    tracker.dispatch('search.submit', { term: 'concert' });

    tracker.assertDispatchedTimes('cart.add', 2);
    tracker.assertDispatchedTimes('search.submit');
    expect(() => tracker.assertDispatchedTimes('cart.add', 3)).toThrow('The expected [cart.add] event was dispatched 2 times instead of 3 times.');
  });

  it('asserts that an event was not dispatched', () => {
    const tracker = new TrackerFake();

    tracker.dispatch('auth.login', { method: 'email' });

    tracker.assertNotDispatched('auth.register');
    tracker.assertNotDispatched('auth.login', event => event.data.method === 'google');
    expect(() => tracker.assertNotDispatched('auth.login')).toThrow('The unexpected [auth.login] event was dispatched.');
  });

  it('asserts that nothing was dispatched', () => {
    const tracker = new TrackerFake();

    tracker.assertNothingDispatched();

    tracker.dispatch('auth.login', { method: 'email' });
    tracker.dispatch('story.open');

    expect(() => tracker.assertNothingDispatched()).toThrow('2 unexpected events were dispatched:\n\n- auth.login\n- story.open');
  });

  it('records events whether or not consent is granted', () => {
    const driver = new SilentDriver();
    const tracker = new TrackerFake({ drivers: { silent: { driver: 'silent' } } }).extend('silent', () => driver);
    tracker.consent.extend('none', () => new FakeConsentDriver(['necessary']));
    tracker.boot();

    tracker.dispatch('auth.login', { method: 'email' });

    tracker.assertDispatched('auth.login');
    expect(driver.received).toBe(0);
  });
});
