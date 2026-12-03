import type { ConsentDriverConfig, ConsentDriverName } from '../config';
import { ALL_CATEGORIES } from '../contracts/ConsentDriver';
import type { ConsentCategory, ConsentDriver, ConsentDriverClass, ConsentDriverFactory } from '../contracts/ConsentDriver';
import type { ConsentGate } from '../contracts/ConsentGate';
import type { Dispatcher, Listener } from '../events/Dispatcher';
import { DriverRegistry } from '../support/DriverRegistry';
import { ConsentUpdated } from './ConsentUpdated';
import { NoConsentDriver } from './NoConsentDriver';

const NECESSARY = 'necessary';

interface PendingGrant {
  category: ConsentCategory
  resolve: () => void
}

export class ConsentManager {
  private accepted: string[] = [NECESSARY];
  private readonly gates: ConsentGate[] = [];
  private readonly pending: PendingGrant[] = [];
  private readonly registry = new DriverRegistry<ConsentDriverConfig, ConsentDriver>();
  private resolvedDriver?: ConsentDriver | null;

  constructor(private readonly config: ConsentDriverConfig, private readonly events: Dispatcher) {
    this.extend(NoConsentDriver);
  }

  get available(): boolean {
    return this.driver?.available ?? false;
  }

  extend<Name extends ConsentDriverName>(driver: ConsentDriverClass<Name>): this;
  extend<Name extends ConsentDriverName>(driver: Name, create: ConsentDriverFactory<Name>): this;
  extend(driver: ConsentDriverName | ConsentDriverClass, create?: ConsentDriverFactory<never>): this {
    if (typeof driver === 'string') this.registry.register(driver, create as ConsentDriverFactory<never>);
    else this.registry.register(driver.driver, config => driver.create(config));

    return this;
  }

  addGate(gate: ConsentGate): void {
    this.gates.push(gate);
  }

  requires(category: ConsentCategory): boolean {
    return category !== NECESSARY;
  }

  isAccepted(category: ConsentCategory): boolean {
    return this.accepted.includes(ALL_CATEGORIES) || this.accepted.includes(category);
  }

  isGranted(category: ConsentCategory): boolean {
    if (!this.requires(category)) return true;

    return this.isAccepted(category) && this.gates.every(gate => gate.allows(category));
  }

  whenGranted(category: ConsentCategory): Promise<void> {
    if (this.isGranted(category)) return Promise.resolve();

    return new Promise(resolve => this.pending.push({ category, resolve }));
  }

  trigger(category: ConsentCategory): Promise<void> | undefined {
    return this.requires(category) ? this.whenGranted(category) : undefined;
  }

  onUpdate(listener: Listener<ConsentUpdated>): void {
    this.events.listen(ConsentUpdated, listener);
  }

  openPreferences(): void {
    this.driver?.openPreferences();
  }

  connect(): void {
    for (const gate of this.gates) gate.connect(this);

    const driver = this.driver;
    if (!driver) {
      this.refresh();
      return;
    }

    this.update(driver.accepted());
    driver.onChange(accepted => this.update(accepted));
  }

  refresh(): void {
    for (const grant of this.pending.splice(0)) {
      if (this.isGranted(grant.category)) grant.resolve();
      else this.pending.push(grant);
    }

    this.events.dispatch(new ConsentUpdated(this));
  }

  private update(accepted: string[]): void {
    this.accepted = accepted;
    this.refresh();
  }

  private get driver(): ConsentDriver | null {
    if (this.resolvedDriver === undefined) this.resolvedDriver = this.resolveDriver();

    return this.resolvedDriver;
  }

  private resolveDriver(): ConsentDriver | null {
    const driver = this.registry.resolve(this.config);
    if (!driver) console.warn(`[tracking] Consent driver "${this.config.driver}" could not be created, only "${NECESSARY}" is granted.`);

    return driver;
  }
}
