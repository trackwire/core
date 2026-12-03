import { afterEach, describe, expect, it, vi } from 'vitest';
import { CatalogEvent, CustomEvent, Dispatcher, TrackingEvent } from '../src';

const context = { currency: 'TRY', params: {} };

describe('Dispatcher', () => {
  afterEach(() => vi.restoreAllMocks());

  it('calls name listeners before class listeners, most specific class first', () => {
    const events = new Dispatcher();
    const calls: string[] = [];

    events.listen(TrackingEvent, () => calls.push('TrackingEvent'));
    events.listen(CatalogEvent, () => calls.push('CatalogEvent'));
    events.listen('auth.login', () => calls.push('auth.login'));
    events.listen(CustomEvent, () => calls.push('CustomEvent'));

    events.dispatch(new CatalogEvent('auth.login', { method: 'email' }, context));

    expect(calls).toEqual(['auth.login', 'CatalogEvent', 'TrackingEvent']);
  });

  it('delivers custom events to their name and to the CustomEvent class', () => {
    const events = new Dispatcher();
    const byName = vi.fn();
    const byClass = vi.fn();

    events.listen('story.open', byName);
    events.listen(CustomEvent, byClass);
    events.dispatch(new CustomEvent('story.open', {}, context));

    expect(byName).toHaveBeenCalledOnce();
    expect(byClass).toHaveBeenCalledOnce();
  });

  it('accepts listener objects', () => {
    const events = new Dispatcher();
    const listener = { handled: [] as string[], handle(event: CustomEvent) {
      this.handled.push(event.name);
    } };

    events.listen(CustomEvent, listener);
    events.dispatch(new CustomEvent('story.open', {}, context));

    expect(listener.handled).toEqual(['story.open']);
  });

  it('runs guarded listeners only while the condition holds', () => {
    const events = new Dispatcher();
    const listener = vi.fn();
    let allowed = false;

    events.guarded(() => allowed).listen(CustomEvent, listener);
    events.dispatch(new CustomEvent('first', {}, context));
    allowed = true;
    events.dispatch(new CustomEvent('second', {}, context));

    expect(listener).toHaveBeenCalledOnce();
    expect(listener.mock.calls[0]![0].name).toBe('second');
  });

  it('keeps calling listeners after one of them throws', () => {
    const events = new Dispatcher();
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const next = vi.fn();

    events.listen(CustomEvent, () => {
      throw new Error('broken');
    });
    events.listen(CustomEvent, next);
    events.dispatch(new CustomEvent('story.open', {}, context));

    expect(next).toHaveBeenCalledOnce();
    expect(error).toHaveBeenCalledOnce();
  });
});
