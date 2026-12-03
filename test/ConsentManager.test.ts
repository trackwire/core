import { describe, expect, it, vi } from 'vitest';
import { ConsentManager, ConsentUpdated, Dispatcher } from '../src';
import type { ConsentGate } from '../src';
import { FakeConsentDriver } from '../src/testing';

function makeManager(accepted: string[] = ['necessary']) {
  const events = new Dispatcher();
  const driver = new FakeConsentDriver(accepted);
  const consent = new ConsentManager({ driver: 'none' }, events).extend('none', () => driver);

  return { consent, driver, events };
}

class SwitchGate implements ConsentGate {
  open = false;

  allows(category: string): boolean {
    return category !== 'marketing' || this.open;
  }

  connect(): void {}
}

describe('ConsentManager', () => {
  it('always grants necessary and grants others once accepted', () => {
    const { consent, driver } = makeManager([]);
    consent.connect();

    expect(consent.isGranted('necessary')).toBe(true);
    expect(consent.isGranted('analytics')).toBe(false);

    driver.change(['analytics']);

    expect(consent.isGranted('analytics')).toBe(true);
  });

  it('accepts every category without a consent platform', () => {
    const consent = new ConsentManager({ driver: 'none' }, new Dispatcher());
    consent.connect();

    expect(consent.isGranted('marketing')).toBe(true);
    expect(consent.available).toBe(false);
  });

  it('grants only necessary and warns when the consent driver cannot be created', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const consent = new ConsentManager({ driver: 'none' }, new Dispatcher()).extend('none', () => null);
    consent.connect();

    expect(consent.isGranted('necessary')).toBe(true);
    expect(consent.isGranted('analytics')).toBe(false);
    expect(warn).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith('[tracking] Consent driver "none" could not be created, only "necessary" is granted.');

    warn.mockRestore();
  });

  it('requires every gate to allow the category', () => {
    const { consent } = makeManager(['marketing']);
    const gate = new SwitchGate();
    consent.addGate(gate);
    consent.connect();

    expect(consent.isAccepted('marketing')).toBe(true);
    expect(consent.isGranted('marketing')).toBe(false);

    gate.open = true;

    expect(consent.isGranted('marketing')).toBe(true);
  });

  it('resolves pending grants when consent changes', async () => {
    const { consent, driver } = makeManager();
    consent.connect();
    const granted = vi.fn();

    void consent.whenGranted('analytics').then(granted);
    await Promise.resolve();
    expect(granted).not.toHaveBeenCalled();

    driver.change(['necessary', 'analytics']);
    await Promise.resolve();
    expect(granted).toHaveBeenCalledOnce();
  });

  it('needs no trigger for necessary scripts', () => {
    const { consent } = makeManager();

    expect(consent.trigger('necessary')).toBeUndefined();
    expect(consent.trigger('analytics')).toBeInstanceOf(Promise);
  });

  it('announces every update', () => {
    const { consent, driver, events } = makeManager();
    const listener = vi.fn();
    events.listen(ConsentUpdated, listener);

    consent.connect();
    driver.change(['analytics']);
    consent.refresh();

    expect(listener).toHaveBeenCalledTimes(3);
    expect(listener.mock.calls[0]![0].consent).toBe(consent);
  });
});
