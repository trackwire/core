import { Tracker } from '../Tracker';
import type { CatalogEventName, CustomEventName } from '../catalog';
import type { TrackingConfig } from '../config';
import type { ScriptLoader } from '../contracts/ScriptLoader';
import type { CatalogEvent } from '../events/CatalogEvent';
import type { CustomEvent } from '../events/CustomEvent';
import { TrackingEvent } from '../events/TrackingEvent';
import { FakeScriptLoader } from './FakeScriptLoader';

type EventName = CatalogEventName | CustomEventName;

export type DispatchedEvent<Name extends string> = Name extends CatalogEventName ? CatalogEvent<Name> : CustomEvent;

export type EventConstraint<Name extends string> = (event: DispatchedEvent<Name>) => boolean;

export class TrackerFake extends Tracker {
  private readonly recorded: TrackingEvent[] = [];

  constructor(config: TrackingConfig = {}, scripts: ScriptLoader = new FakeScriptLoader()) {
    super(config, scripts);
    this.events.listen(TrackingEvent, event => this.recorded.push(event));
  }

  dispatched<Name extends EventName>(name: Name, constraint: EventConstraint<Name> = () => true): DispatchedEvent<Name>[] {
    return this.recorded
      .filter((event): event is DispatchedEvent<Name> => event.name === name)
      .filter(event => constraint(event));
  }

  assertDispatched<Name extends EventName>(name: Name, constraint?: EventConstraint<Name>): void {
    if (!this.dispatched(name, constraint).length) throw new Error(`The expected [${name}] event was not dispatched.`);
  }

  assertDispatchedTimes<Name extends EventName>(name: Name, times = 1): void {
    const count = this.dispatched(name).length;
    if (count !== times) throw new Error(`The expected [${name}] event was dispatched ${count} times instead of ${times} times.`);
  }

  assertNotDispatched<Name extends EventName>(name: Name, constraint?: EventConstraint<Name>): void {
    if (this.dispatched(name, constraint).length) throw new Error(`The unexpected [${name}] event was dispatched.`);
  }

  assertNothingDispatched(): void {
    if (!this.recorded.length) return;

    const names = this.recorded.map(event => `- ${event.name}`).join('\n');
    throw new Error(`${this.recorded.length} unexpected events were dispatched:\n\n${names}`);
  }
}
