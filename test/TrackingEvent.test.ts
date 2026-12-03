import { describe, expect, it } from 'vitest';
import { CatalogEvent, CustomEvent } from '../src';

const context = { currency: 'TRY', params: { app_platform: 'web' } };

describe('TrackingEvent', () => {
  it('tells whether it has a name', () => {
    const event = new CatalogEvent('search.submit', { term: 'concert' }, context);

    expect(event.is('search.submit')).toBe(true);
    expect(event.is('auth.login')).toBe(false);
    expect(new CustomEvent('story.open', {}, context).is('story.open')).toBe(true);
  });

  it('copies itself with changed data', () => {
    const event = new CatalogEvent('checkout.purchase', { value: 10, transactionId: 'order-1', params: { step: 2 } }, context, 'order.payment.success');

    const copy = event.with({ value: 20, currency: 'EUR' });

    expect(copy).toBeInstanceOf(CatalogEvent);
    expect(copy.data).toEqual({ value: 20, currency: 'EUR', transactionId: 'order-1', params: { step: 2 } });
    expect(copy.currency).toBe('EUR');
    expect(copy.params).toEqual({ step: 2, app_platform: 'web' });
    expect(copy.label).toBe('order.payment.success');
    expect(event.data.value).toBe(10);
  });

  it('keeps the class of custom events', () => {
    const copy = new CustomEvent('story.open', { id: 1 }, context).with({ id: 2 });

    expect(copy).toBeInstanceOf(CustomEvent);
    expect(copy.data.id).toBe(2);
  });
});
