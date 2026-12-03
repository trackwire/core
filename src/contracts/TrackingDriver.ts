import type { TrackingDriverConfig, TrackingDriverName } from '../config';
import type { ConsentManager } from '../consent/ConsentManager';
import type { EventRegistrar } from '../events/Dispatcher';
import type { ConsentCategory } from './ConsentDriver';
import type { ScriptLoader } from './ScriptLoader';

export interface DriverContext {
  consent: ConsentManager
  scripts: ScriptLoader
}

export interface TrackingDriver {
  readonly category: ConsentCategory
  subscribe: (events: EventRegistrar) => void
  boot: (context: DriverContext) => void
}

export type TrackingDriverFactory<Name extends TrackingDriverName> = (config: TrackingDriverConfig<Name>) => TrackingDriver | null;

export interface TrackingDriverClass<Name extends TrackingDriverName = TrackingDriverName> {
  readonly driver: Name
  create: TrackingDriverFactory<Name>
}
