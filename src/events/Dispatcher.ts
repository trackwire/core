import type { CatalogEventName } from '../catalog';
import type { CatalogEvent } from './CatalogEvent';
import type { CustomEvent } from './CustomEvent';

export type Listener<Event> = ((event: Event) => void) | { handle: (event: Event) => void };

export type EventClass<Event> = abstract new (...args: never[]) => Event;

type EventKey = string | EventClass<object>;

type Handler = (event: object) => void;

export interface EventRegistrar {
  listen<Name extends CatalogEventName>(event: Name, listener: Listener<CatalogEvent<Name>>): void
  listen<Event extends object>(event: EventClass<Event>, listener: Listener<Event>): void
  listen(event: string, listener: Listener<CustomEvent>): void
}

export class Dispatcher implements EventRegistrar {
  private readonly handlers = new Map<EventKey, Handler[]>();

  listen<Name extends CatalogEventName>(event: Name, listener: Listener<CatalogEvent<Name>>): void;
  listen<Event extends object>(event: EventClass<Event>, listener: Listener<Event>): void;
  listen(event: string, listener: Listener<CustomEvent>): void;
  listen(event: EventKey, listener: Listener<never>): void {
    this.register(event, toHandler(listener));
  }

  guarded(condition: () => boolean): EventRegistrar {
    const listen = (event: EventKey, listener: Listener<never>): void => {
      const handle = toHandler(listener);
      this.register(event, (payload) => {
        if (condition()) handle(payload);
      });
    };

    return { listen } as EventRegistrar;
  }

  dispatch(event: object): void {
    for (const key of keysOf(event)) {
      for (const handle of this.handlers.get(key) ?? []) {
        try {
          handle(event);
        }
        catch (error) {
          console.error('[tracking] An event listener failed.', error);
        }
      }
    }
  }

  private register(event: EventKey, handle: Handler): void {
    const handlers = this.handlers.get(event) ?? [];
    handlers.push(handle);
    this.handlers.set(event, handlers);
  }
}

function toHandler(listener: Listener<never>): Handler {
  const handle = typeof listener === 'function' ? listener : listener.handle.bind(listener);
  return handle as Handler;
}

function keysOf(event: object): EventKey[] {
  const keys: EventKey[] = [];
  if ('name' in event && typeof event.name === 'string') keys.push(event.name);

  for (let prototype = Object.getPrototypeOf(event); prototype && prototype !== Object.prototype; prototype = Object.getPrototypeOf(prototype)) {
    keys.push(prototype.constructor);
  }

  return keys;
}
