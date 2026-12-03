import type { Next, TrackingMiddleware } from '../contracts/TrackingMiddleware';
import type { TrackingEvent } from '../events/TrackingEvent';

export type Middleware = TrackingMiddleware | TrackingMiddleware['handle'];

export class Pipeline {
  private readonly middleware: Middleware[] = [];

  push(middleware: Middleware[]): void {
    this.middleware.push(...middleware);
  }

  send(event: TrackingEvent, destination: Next): Middleware | undefined {
    let current = 0;
    let delivered = false;

    const pass = (index: number): Next => (event) => {
      const middleware = this.middleware[index];
      current = index;

      if (!middleware) {
        delivered = true;
        destination(event);
        return;
      }

      toHandler(middleware)(event, pass(index + 1));
    };

    try {
      pass(0)(event);
    }
    catch (error) {
      console.error('[tracking] A middleware failed.', error);
    }

    return delivered ? undefined : this.middleware[current];
  }
}

function toHandler(middleware: Middleware): TrackingMiddleware['handle'] {
  return typeof middleware === 'function' ? middleware : middleware.handle.bind(middleware);
}
