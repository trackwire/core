import { isCatalogEvent } from '../catalog';
import type { CatalogEventData, CatalogEventName } from '../catalog';
import type { EventProperties, TrackingParams } from '../types';

export interface EventContext {
  currency?: string
  params: TrackingParams
}

type EventConstructor<Event> = new (name: string, data: never, context: EventContext, alias?: string) => Event;

type IntoArguments<Name extends string> = Name extends CatalogEventName ? [data: CatalogEventData<Name>] : [data?: EventProperties];

type IntoEvent<Name extends string> = Name extends CatalogEventName ? CatalogEvent<Name> : TrackingEvent;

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

  into<Name extends string>(name: Name, ...args: IntoArguments<Name>): IntoEvent<Name> {
    const [data = {}] = args as [EventProperties?];
    const alias = this.label === name ? undefined : this.label;
    const event = isCatalogEvent(name)
      ? new CatalogEvent(name, data as CatalogEventData<typeof name>, this.context, alias)
      : new CustomEvent(name, data, this.context, alias);

    return event as IntoEvent<Name>;
  }
}

export class CatalogEvent<Name extends CatalogEventName = CatalogEventName> extends TrackingEvent<CatalogEventData<Name>> {
  declare readonly name: Name;
}

export class CustomEvent extends TrackingEvent {}
