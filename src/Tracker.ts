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
import type { TrackingEvent } from './events/TrackingEvent';
import { DebugLog } from './support/DebugLog';
import { DriverRegistry } from './support/DriverRegistry';
import { Pipeline } from './support/Pipeline';
import type { Middleware } from './support/Pipeline';
import type { EventProperties, TrackingParams } from './types';

type SharedParamsResolver = () => TrackingParams;

export class Tracker {
  readonly events = new Dispatcher();
  readonly consent: ConsentManager;
  private readonly registry = new DriverRegistry<TrackingDriverConfig, TrackingDriver>();
  private readonly sharedParams: SharedParamsResolver[] = [];
  private readonly pipeline = new Pipeline();
  private readonly debugLog?: DebugLog;
  private booted = false;

  constructor(private readonly config: TrackingConfig = {}, private readonly scripts: ScriptLoader = new DomScriptLoader()) {
    this.consent = new ConsentManager(config.consent ?? { driver: 'none' }, this.events);
    this.debugLog = config.debug ? new DebugLog() : undefined;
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

  middleware(...middleware: Middleware[]): this {
    this.pipeline.push(middleware);

    return this;
  }

  boot(): void {
    if (this.booted) return;

    this.booted = true;
    this.consent.connect();

    const drivers = this.resolveDrivers();
    this.debugLog?.boot(drivers);

    for (const [name, driver] of drivers) {
      if (!driver) continue;

      driver.subscribe(this.events.guarded(this.guard(name, driver)));
      driver.boot({ consent: this.consent, scripts: this.scripts });
    }
  }

  dispatch<Name extends CatalogEventName | CustomEventName>(name: Name, ...args: DispatchArguments<Name>): void {
    const [data = {}, options] = args as [EventProperties?, DispatchOptions?];
    const context = { currency: this.config.currency, params: this.resolveSharedParams() };
    const event = isCatalogEvent(name)
      ? new CatalogEvent(name, data as CatalogEventData<typeof name>, context, options?.as)
      : new CustomEvent(name, data, context);

    const stoppedBy = this.pipeline.send(event, event => this.deliver(event));
    if (stoppedBy) this.debugLog?.dropped(event, stoppedBy);
  }

  private deliver(event: TrackingEvent): void {
    if (this.debugLog) this.debugLog.trace(event, () => this.events.dispatch(event));
    else this.events.dispatch(event);
  }

  private guard(name: string, driver: TrackingDriver): () => boolean {
    const granted = () => this.consent.isGranted(driver.category);

    return this.debugLog?.guard(name, granted) ?? granted;
  }

  private resolveDrivers(): Array<[string, TrackingDriver | null]> {
    return Object.entries(this.config.drivers ?? {}).map(([name, config]) => [name, this.registry.resolve(config)]);
  }

  private resolveSharedParams(): TrackingParams {
    return Object.assign({}, ...this.sharedParams.map(resolve => resolve()));
  }
}
