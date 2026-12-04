import { describe, expect, it } from 'vitest';
import type { Next, Tracker, TrackingEvent, TrackingMiddleware } from '../src';
import type { TrackerFake } from '../src/testing';

function dispatchSignatures(tracker: Tracker): void {
  tracker.dispatch('auth.login', { method: 'email' });
  tracker.dispatch('checkout.purchase', { value: 1, transactionId: 'order-1' }, { as: 'order.payment.success' });
  tracker.dispatch('story.open');
  tracker.dispatch('story.open', { id: 1, params: { ring: 'weekend' } });
  tracker.dispatch('lead.submit');
  tracker.dispatch('search.submit');
  tracker.dispatch('donation.complete', { value: 25 }, { as: 'donation' });

  // @ts-expect-error catalog events need their data
  tracker.dispatch('auth.login');
  // @ts-expect-error item selections need an id
  tracker.dispatch('item.select');
  // @ts-expect-error refunds need a transaction id
  tracker.dispatch('order.refund', { value: 1 });
  // @ts-expect-error ratings need a rating
  tracker.dispatch('content.rate', { contentType: 'event', id: 1 });
  // @ts-expect-error auth.login needs a method
  tracker.dispatch('auth.login', {});
  // @ts-expect-error purchases need a transaction id
  tracker.dispatch('checkout.purchase', { value: 1 });
  // @ts-expect-error custom events take no options
  tracker.dispatch('story.open', {}, { as: 'story' });
}

function listenerSignatures(tracker: Tracker): void {
  tracker.events.listen('content.share', (event) => {
    const contentType: string = event.data.contentType;
    // @ts-expect-error share events carry no term
    void event.data.term;
    void contentType;
  });
}

function middlewareSignatures(tracker: Tracker): void {
  class ScrubSearchTerm implements TrackingMiddleware {
    handle(event: TrackingEvent, next: Next): void {
      if (event.is('search.submit')) {
        const term: string | undefined = event.data.term;
        // @ts-expect-error search terms are strings
        event.with({ term: 1 });

        return next(event.with({ term: term?.trim() }));
      }

      // @ts-expect-error only search events carry a term
      event.with({ term: 'concert' });
      // @ts-expect-error carts need a value
      event.into('cart.add', {});

      if (event.name === 'basket.add') return next(event.into('cart.add', { value: 1 }));
      next(event.with({ value: 1 }));
    }
  }

  tracker
    .middleware(new ScrubSearchTerm(), (event, next) => next(event))
    .middleware({ handle: (event, next) => next(event) });
}

function fakeSignatures(tracker: TrackerFake): void {
  tracker.assertDispatched('content.share', event => event.data.contentType === 'event');
  tracker.assertNotDispatched('story.open', event => event.data.id === 1);
  const purchases: string[] = tracker.dispatched('checkout.purchase').map(event => event.data.transactionId);

  // @ts-expect-error share events carry no term
  tracker.assertDispatched('content.share', event => event.data.term === 'concert');
  // @ts-expect-error times are numbers
  tracker.assertDispatchedTimes('auth.login', '2');
  void purchases;
}

describe('type signatures', () => {
  it('are checked by tsc', () => {
    expect([dispatchSignatures, listenerSignatures, middlewareSignatures, fakeSignatures]).toHaveLength(4);
  });
});
