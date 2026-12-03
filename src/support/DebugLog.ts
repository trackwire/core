import type { ConsentCategory } from '../contracts/ConsentDriver';
import type { TrackingDriver } from '../contracts/TrackingDriver';
import type { TrackingEvent } from '../events/TrackingEvent';
import type { Middleware } from './Pipeline';

type Deliveries = Map<string, boolean>;

export class DebugLog {
  private readonly categories = new Map<string, ConsentCategory>();
  private booted = false;
  private deliveries?: Deliveries;

  boot(drivers: Array<[string, TrackingDriver | null]>): void {
    const missing: string[] = [];
    this.booted = true;

    for (const [name, driver] of drivers) {
      if (driver) this.categories.set(name, driver.category);
      else missing.push(name);
    }

    const parts = [`Booted: ${this.withCategories([...this.categories.keys()]) || 'no drivers'}`];
    if (missing.length) parts.push(`not created: ${missing.join(', ')}`);

    console.log(`[tracking] ${parts.join(' | ')}`);
  }

  guard(driver: string, granted: () => boolean): () => boolean {
    return () => {
      const allowed = granted();
      this.deliveries?.set(driver, allowed);
      return allowed;
    };
  }

  trace(event: TrackingEvent, dispatch: () => void): void {
    const outer = this.deliveries;
    const deliveries: Deliveries = this.deliveries = new Map();

    dispatch();
    this.deliveries = outer;

    console.log(`[tracking] ${describe(event)} → ${this.outcome(deliveries)}`, event);
  }

  dropped(event: TrackingEvent, middleware: Middleware): void {
    console.log(`[tracking] ${describe(event)} → dropped by ${nameOf(middleware)}`, event);
  }

  private outcome(deliveries: Deliveries): string {
    if (!this.booted) return 'not sent, tracker not booted';

    const listening = [...this.categories.keys()].filter(name => deliveries.has(name));
    if (!listening.length) return 'no listening driver';

    const sent = listening.filter(name => deliveries.get(name));
    const held = listening.filter(name => !deliveries.get(name));
    const parts: string[] = [];

    if (sent.length) parts.push(sent.join(', '));
    if (held.length) parts.push(`no consent: ${this.withCategories(held)}`);

    return parts.join(' | ');
  }

  private withCategories(drivers: string[]): string {
    return drivers.map(name => `${name} (${this.categories.get(name)})`).join(', ');
  }
}

function describe({ name, alias }: TrackingEvent): string {
  return alias ? `${name} as ${alias}` : name;
}

function nameOf(middleware: Middleware): string {
  const name = typeof middleware === 'function' ? middleware.name : middleware.constructor.name;

  return name && name !== 'Object' ? name : 'middleware';
}
