import { describe, expect, it } from 'vitest';
import { CatalogEvent, CustomEvent, Tracker } from '../src';
import { FakeScriptLoader } from '../src/testing';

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

  it('turns into a catalog event that keeps its name as the alias', () => {
    const event = new CustomEvent('basket.add', { id: 7, currency: 'EUR' }, context);

    const cart = event.into('cart.add', { value: 300, quantity: 2 });

    expect(cart).toBeInstanceOf(CatalogEvent);
    expect(cart.name).toBe('cart.add');
    expect(cart.data).toEqual({ value: 300, quantity: 2 });
    expect(cart.label).toBe('basket.add');
    expect(cart.currency).toBe('TRY');
    expect(cart.params).toEqual({ app_platform: 'web' });
  });

  it('keeps an existing alias and adds none for its own name', () => {
    const event = new CatalogEvent('checkout.begin', { value: 1 }, context, 'checkout.start');

    expect(event.into('checkout.begin', { value: 2 }).alias).toBe('checkout.start');
    expect(new CustomEvent('order.free.success', {}, context).into('order.free.success', { value: 0 }).alias).toBeUndefined();
  });

  it('turns into a custom event for any other name', () => {
    const event = new CustomEvent('openInApp.view', {}, context).into('open_in_app.view');

    expect(event).toBeInstanceOf(CustomEvent);
    expect(event.label).toBe('openInApp.view');
  });

  it('lets middleware send a different event to the drivers', () => {
    const tracker = new Tracker({ currency: 'TRY' }, new FakeScriptLoader());
    const received: string[] = [];

    tracker.middleware((event, next) => next(event.name === 'basket.add' ? event.into('cart.add', { value: 300 }) : event));
    tracker.events.listen('cart.add', event => received.push(`cart.add as ${event.label}`));
    tracker.events.listen(CustomEvent, event => received.push(`custom ${event.name}`));

    tracker.dispatch('basket.add', { id: 7 });
    tracker.dispatch('story.open');

    expect(received).toEqual(['cart.add as basket.add', 'custom story.open']);
  });
});
