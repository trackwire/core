import type { CatalogEventName } from '../catalog';
import type { EventProperties, TrackingParams } from '../types';
import type { CatalogEvent } from './CatalogEvent';

export interface EventContext {
  currency?: string
  params: TrackingParams
}

type EventConstructor<Event> = new (name: string, data: never, context: EventContext, alias?: string) => Event;

export abstract class TrackingEvent<Data extends EventProperties = EventProperties> {
  readonly currency: string | undefined;
  readonly params: TrackingParams;

  constructor(readonly name: string, readonly data: Data, private readonly context: EventContext, readonly alias?: string) {
    this.currency = data.currency ?? context.currency;
    this.params = { ...data.params, ...context.params };
  }

  get label(): string {
    return this.alias ?? this.name;
  }

  is<Name extends CatalogEventName>(name: Name): this is CatalogEvent<Name>;
  is(name: string): boolean;
  is(name: string): boolean {
    return this.name === name;
  }

  with<Event extends TrackingEvent>(this: Event, data: Partial<Event['data']>): Event {
    const Constructor = this.constructor as EventConstructor<Event>;

    return new Constructor(this.name, { ...this.data, ...data } as never, this.context, this.alias);
  }
}
