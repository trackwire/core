import type { EventProperties, TrackingParams } from '../types';

export interface EventContext {
  currency?: string
  params: TrackingParams
}

export abstract class TrackingEvent<Data extends EventProperties = EventProperties> {
  readonly currency: string | undefined;
  readonly params: TrackingParams;

  constructor(readonly name: string, readonly data: Data, context: EventContext, readonly alias?: string) {
    this.currency = data.currency ?? context.currency;
    this.params = { ...data.params, ...context.params };
  }

  get label(): string {
    return this.alias ?? this.name;
  }
}
