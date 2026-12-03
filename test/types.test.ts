import { describe, expect, it } from 'vitest';
import type { Tracker } from '../src';

function dispatchSignatures(tracker: Tracker): void {
  tracker.dispatch('auth.login', { method: 'email' });
  tracker.dispatch('checkout.purchase', { value: 1, transactionId: 'order-1' }, { as: 'order.payment.success' });
  tracker.dispatch('story.open');
  tracker.dispatch('story.open', { id: 1, params: { ring: 'weekend' } });

  // @ts-expect-error catalog events need their data
  tracker.dispatch('auth.login');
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

describe('type signatures', () => {
  it('are checked by tsc', () => {
    expect([dispatchSignatures, listenerSignatures]).toHaveLength(2);
  });
});
