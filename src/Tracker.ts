import { isCatalogEvent } from './catalog';
import type { CatalogEventData, CatalogEventName, CustomEventName, DispatchArguments, DispatchOptions } from './catalog';
import type { TrackingConfig, TrackingDriverConfig, TrackingDriverName } from './config';
import { ConsentManager } from './consent/ConsentManager';
import type { ScriptLoader } from './contracts/ScriptLoader';
import type { TrackingDriver, TrackingDriverClass, TrackingDriverFactory } from './contracts/TrackingDriver';
import { CatalogEvent } from './events/CatalogEvent';
import { CustomEvent } from './events/CustomEvent';
import { Dispatcher } from './events/Dispatcher';
import { DomScriptLoader } from './scripts/DomScriptLoader';
import { DriverRegistry } from './support/DriverRegistry';
import type { EventProperties, TrackingParams } from './types';

type SharedParamsResolver = () => TrackingParams;

export class Tracker {
  readonly events = new Dispatcher();
  readonly consent: ConsentManager;
  private readonly registry = new DriverRegistry<TrackingDriverConfig, TrackingDriver>();
  private readonly sharedParams: SharedParamsResolver[] = [];
  private booted = false;

  constructor(private readonly config: TrackingConfig = {}, private readonly scripts: ScriptLoader = new DomScriptLoader()) {
    this.consent = new ConsentManager(config.consent ?? { driver: 'none' }, this.events);
  }

  extend<Name extends TrackingDriverName>(driver: TrackingDriverClass<Name>): this;
  extend<Name extends TrackingDriverName>(driver: Name, create: TrackingDriverFactory<Name>): this;
  extend(driver: TrackingDriverName | TrackingDriverClass, create?: TrackingDriverFactory<never>): this {
    if (typeof driver === 'string') this.registry.register(driver, create as TrackingDriverFactory<never>);
    else this.registry.register(driver.driver, config => driver.create(config));

    return this;
  }

  shareParams(resolver: SharedParamsResolver): void {
    this.sharedParams.push(resolver);
  }

  boot(): void {
    if (this.booted) return;

    this.booted = true;
    this.consent.connect();

    for (const driver of this.resolveDrivers()) {
      driver.subscribe(this.events.guarded(() => this.consent.isGranted(driver.category)));
      driver.boot({ consent: this.consent, scripts: this.scripts });
    }
  }

  dispatch<Name extends CatalogEventName | CustomEventName>(name: Name, ...args: DispatchArguments<Name>): void {
    const [data = {}, options] = args as [EventProperties?, DispatchOptions?];
    const context = { currency: this.config.currency, params: this.resolveSharedParams() };

    this.events.dispatch(isCatalogEvent(name)
      ? new CatalogEvent(name, data as CatalogEventData<typeof name>, context, options?.as)
      : new CustomEvent(name, data, context));
  }

  private resolveDrivers(): TrackingDriver[] {
    return Object.values(this.config.drivers ?? {})
      .map(config => this.registry.resolve(config))
      .filter(driver => driver !== null);
  }

  private resolveSharedParams(): TrackingParams {
    return Object.assign({}, ...this.sharedParams.map(resolve => resolve()));
  }
}
