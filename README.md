<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/trackwire/.github/master/profile/assets/images/logo/dark/logo.svg">
    <img alt="TrackWire" src="https://raw.githubusercontent.com/trackwire/.github/master/profile/assets/images/logo/light/logo.svg" width="307" height="80">
  </picture>
</h1>

[![CI](https://github.com/trackwire/core/actions/workflows/ci.yml/badge.svg)](https://github.com/trackwire/core/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@trackwire/core?color=0d9488)](https://www.npmjs.com/package/@trackwire/core)
[![Bundle size](https://img.shields.io/bundlejs/size/@trackwire/core?color=0d9488)](https://bundlejs.com/?q=@trackwire/core)
[![Dependencies](https://img.shields.io/badge/dependencies-0-0d9488)](https://www.npmjs.com/package/@trackwire/core?activeTab=dependencies)
[![TypeScript](https://img.shields.io/badge/types-included-0d9488?logo=typescript&logoColor=white)](https://www.npmjs.com/package/@trackwire/core)
[![License](https://img.shields.io/badge/license-MIT-0d9488)](https://github.com/trackwire/core/blob/master/LICENSE)

Driver-based, consent-aware analytics tracking for the browser, with first-class Nuxt support.

- **One catalog, many services.** Dispatch `auth.login` once. Every installed driver turns it into its own service's event: `login` in Google Analytics, `auth.login` in Umami.
- **Events and listeners.** Drivers subscribe to the events they understand. Install a driver package and its listeners join; remove it and they are gone.
- **Consent first.** Every driver belongs to a consent category. Its listeners stay silent and its scripts wait until that category is granted.
- **Framework-agnostic core.** The core has no dependencies. The Nuxt integration is a separate package.

This repository holds the core, `@trackwire/core`. Every other package has its own repository.

## Packages

| Package | Description |
|---|---|
| [`@trackwire/core`](https://github.com/trackwire/core) | Core: tracker, dispatcher, event catalog, consent manager |
| [`@trackwire/nuxt`](https://github.com/trackwire/nuxt) | Nuxt module |
| [`@trackwire/google-analytics`](https://github.com/trackwire/google-analytics) | Google Analytics and Google Tag Manager driver |
| [`@trackwire/meta-pixel`](https://github.com/trackwire/meta-pixel) | Meta Pixel driver |
| [`@trackwire/tiktok-pixel`](https://github.com/trackwire/tiktok-pixel) | TikTok Pixel driver |
| [`@trackwire/umami`](https://github.com/trackwire/umami) | Umami driver |
| [`@trackwire/consentos`](https://github.com/trackwire/consentos) | ConsentOS consent driver |
| [`@trackwire/capacitor`](https://github.com/trackwire/capacitor) | Capacitor integration: App Tracking Transparency consent gate and platform parameter |

## Quick start with Nuxt

```bash
npm install @trackwire/core @trackwire/nuxt @trackwire/umami @trackwire/google-analytics
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: [
    '@trackwire/umami/nuxt',
    '@trackwire/google-analytics/nuxt',
  ],

  tracking: {
    currency: 'EUR',
    drivers: {
      umami: { driver: 'umami', websiteId: process.env.UMAMI_WEBSITE_ID },
      googleAnalytics: { driver: 'google-analytics', measurementId: process.env.GA_MEASUREMENT_ID },
    },
  },
});
```

```ts
const tracker = useTracker();

tracker?.dispatch('auth.login', { method: 'google' });
```

The keys of `drivers` are names you choose, usually the driver's name. `driver` picks the driver, so the same driver can be configured more than once, for example for two Google Analytics properties.

Each driver module installs `@trackwire/nuxt` for you. The build fails if `tracking.drivers` names a driver whose module is not installed.

## Quick start without a framework

```bash
npm install @trackwire/core @trackwire/umami
```

```ts
import { Tracker } from '@trackwire/core';
import { UmamiDriver } from '@trackwire/umami';

const tracker = new Tracker({
  currency: 'EUR',
  drivers: { umami: { driver: 'umami', websiteId: 'your-website-id' } },
}).extend(UmamiDriver);

tracker.boot();
tracker.dispatch('auth.login', { method: 'google' });
```

## API

| Member | Description |
|---|---|
| `new Tracker(config?, scripts?)` | `scripts` defaults to `DomScriptLoader`, which appends `<script>` tags to `document.head` |
| `tracker.extend(DriverClass)` | Registers a tracking driver class under its static `driver` name |
| `tracker.extend(name, factory)` | Registers a tracking driver factory function |
| `tracker.consent.extend(DriverClass)` | Registers a consent driver class |
| `tracker.consent.extend(name, factory)` | Registers a consent driver factory function |
| `tracker.consent.addGate(gate)` | Adds a `ConsentGate` |
| `tracker.shareParams(resolver)` | Adds parameters to every event |
| `tracker.middleware(...middleware)` | Adds middleware that every dispatched event passes through |
| `tracker.boot()` | Connects consent, creates the configured drivers and subscribes them |
| `tracker.dispatch(name, data?, options?)` | Dispatches a catalog or custom event |
| `tracker.events` | The `Dispatcher`: `listen(name \| EventClass, listener)` |

## Events

### Catalog

Catalog events have fixed names and typed data. Drivers translate them to their services; Umami records them under their own names.

#### Account

| Event | Data | Google Analytics | Meta Pixel | TikTok Pixel |
|---|---|---|---|---|
| `auth.register` | `method` | `sign_up` | `CompleteRegistration` | `CompleteRegistration` |
| `auth.login` | `method` | `login` | — | — |
| `tutorial.begin` | — | `tutorial_begin` | — | — |
| `tutorial.complete` | — | `tutorial_complete` | — | — |

#### Content and community

| Event | Data | Google Analytics | Meta Pixel | TikTok Pixel |
|---|---|---|---|---|
| `search.submit` | `term?` | `search` | `Search` | `Search` |
| `content.select` | `contentType`, `id` | `select_content` | — | — |
| `content.share` | `method`, `contentType`, `id?` | `share` | — | — |
| `content.save` | `contentType`, `id` | `content_save` | — | — |
| `content.rate` | `contentType`, `id`, `rating` | `content_rate` | — | — |
| `file.download` | `fileName` | `file_download` | — | `Download` |
| `video.watch` | `title` | `video_watch` | — | — |
| `group.join` | `id` | `join_group` | — | — |
| `user.invite` | `method` | `user_invite` | — | — |

#### Products

| Event | Data | Google Analytics | Meta Pixel | TikTok Pixel |
|---|---|---|---|---|
| `item_list.view` | `listName` | `view_item_list` | — | — |
| `item.select` | `id`, `listName?` | `select_item` | — | — |
| `item.view` | `value` | `view_item` | `ViewContent` | `ViewContent` |
| `item.customize` | `id` | `item_customize` | `CustomizeProduct` | `CustomizeProduct` |
| `promotion.view` | `name` | `view_promotion` | — | — |
| `promotion.select` | `name` | `select_promotion` | — | — |
| `wishlist.add` | `contentType`, `id` | `add_to_wishlist` | `AddToWishlist` | `AddToWishlist` |

#### Cart and checkout

| Event | Data | Google Analytics | Meta Pixel | TikTok Pixel |
|---|---|---|---|---|
| `cart.add` | `value` | `add_to_cart` | `AddToCart` | `AddToCart` |
| `cart.remove` | `value` | `remove_from_cart` | — | — |
| `cart.view` | `value` | `view_cart` | — | — |
| `checkout.begin` | `value` | `begin_checkout` | `InitiateCheckout` | `InitiateCheckout` |
| `checkout.shipping_info` | `value` | `add_shipping_info` | — | — |
| `checkout.payment_info` | `value` | `add_payment_info` | `AddPaymentInfo` | `AddPaymentInfo` |
| `checkout.purchase` | `value`, `transactionId` | `purchase` | `Purchase` | `Purchase` |
| `order.refund` | `value`, `transactionId` | `refund` | — | — |

#### Subscriptions and donations

| Event | Data | Google Analytics | Meta Pixel | TikTok Pixel |
|---|---|---|---|---|
| `subscription.begin` | — | `subscription_begin` | `Subscribe` | `Subscribe` |
| `trial.begin` | — | `trial_begin` | `StartTrial` | `StartTrial` |
| `donation.complete` | — | `donation_complete` | `Donate` | — |

#### Leads

| Event | Data | Google Analytics | Meta Pixel | TikTok Pixel |
|---|---|---|---|---|
| `lead.submit` | — | `generate_lead` | `Lead` | `SubmitForm` |
| `application.submit` | — | `application_submit` | `SubmitApplication` | `SubmitApplication` |
| `contact.begin` | `method` | `contact_begin` | `Contact` | `Contact` |
| `appointment.book` | — | `appointment_book` | `Schedule` | `Schedule` |
| `location.find` | — | `location_find` | `FindLocation` | `FindLocation` |

#### Data

Events whose data has no required field can be dispatched without data:

```ts
tracker.dispatch('lead.submit');
tracker.dispatch('donation.complete', { value: 25 });
```

Every event, catalog or custom, also accepts these properties:

| Property | Type | Used for |
|---|---|---|
| `id` | `string \| number` | The subject of the event |
| `value` | `number` | Monetary value |
| `currency` | `string` | Overrides the tracker's `currency` |
| `quantity` | `number` | Number of items |
| `transactionId` | `string` | Order or transaction id |
| `items` | `TrackingItem[]` | `{ id, name, variant?, category?, brand?, price, quantity }` |
| `content` | `{ id?, title? }` | The content being sold |
| `params` | `Record<string, unknown>` | Extra parameters for services that record custom properties |

### Custom events

Any other name is a custom event. Drivers that record arbitrary events, like Umami and Google Analytics, send it under its own name; drivers that only know standard events, like Meta Pixel and TikTok Pixel, ignore it.

```ts
tracker.dispatch('story.open', { id: 12, params: { ring: 'weekend' } });
```

Declare your custom events to type their names and data:

```ts
declare module '@trackwire/core' {
  interface CustomEvents {
    'story.open': { params: { ring: string } }
  }
}
```

### Aliases

Services that record event names as they are, like Umami, use an alias when you give one. This keeps names that already exist in your reports:

```ts
tracker.dispatch('content.share', { method: 'copy', contentType: 'event', id: 12 }, { as: 'event.share' });
```

### Shared parameters

```ts
tracker.shareParams(() => ({ app_version: '2.4.0' }));
```

### Listening

The tracker exposes its dispatcher. Listen to a catalog event by name, to a custom event by name, or to every custom event through its class:

```ts
import { CustomEvent } from '@trackwire/core';

tracker.events.listen('checkout.purchase', event => console.log(event.data.transactionId));
tracker.events.listen(CustomEvent, event => console.log(event.name));
```

## Middleware

Every dispatched event passes through the tracker's middleware before it reaches the drivers. A middleware passes the event on with `next(event)`, passes a changed copy with `next(event.with(data))`, or drops it by not calling `next`:

```ts
import type { Next, TrackingEvent, TrackingMiddleware } from '@trackwire/core';

class SkipStaff implements TrackingMiddleware {
  constructor(private readonly isStaff: () => boolean) {}

  handle(event: TrackingEvent, next: Next): void {
    if (this.isStaff()) return;

    next(event);
  }
}

class ScrubSearchTerm implements TrackingMiddleware {
  handle(event: TrackingEvent, next: Next): void {
    if (event.is('search.submit') && event.data.term?.includes('@')) {
      return next(event.with({ term: undefined }));
    }

    next(event);
  }
}

tracker.middleware(new SkipStaff(() => user.isStaff), new ScrubSearchTerm());
```

- Middleware runs in the order it is added, before consent is checked. A function `(event, next) => void` works as well as a class.
- `event.is(name)` narrows a catalog event to its typed data. `event.with(data)` returns a copy with the data merged in and leaves the original unchanged.
- `event.into(name, data)` returns another event with the given data, so a middleware can turn an application's own event into a catalog event. The new event keeps the currency and shared parameters, and the original name becomes its alias, so services that record names, like Umami, keep recording the original name.

```ts
tracker.middleware((event, next) => {
  if (event.name === 'basket.add') return next(event.into('cart.add', { value: event.data.value ?? 0 }));

  next(event);
});
```
- When a middleware throws before calling `next`, the error is logged and the event is not sent.

## Consent

Drivers belong to a category: `necessary`, `analytics` or `marketing` by default. `necessary` is always granted. Other categories need consent from the configured consent driver:

- `none` (default): every category is granted.
- `consentos`: [ConsentOS](https://github.com/ConsentOS/consentos), from [`@trackwire/consentos`](https://github.com/trackwire/consentos).

When the configured consent driver cannot be created, for example because its config is incomplete, a warning is logged and only `necessary` is granted.

A driver's category can be changed in its config:

```ts
drivers: {
  umami: { driver: 'umami', websiteId: '...', category: 'necessary' },
}
```

Gates can hold a category back even after consent, for example until iOS App Tracking Transparency allows it. [`@trackwire/capacitor`](https://github.com/trackwire/capacitor) provides that gate for Capacitor apps; a gate of your own looks like this:

```ts
tracker.consent.addGate({
  allows: category => category !== 'marketing' || appTrackingAllowed,
  connect: consent => onAppTrackingChange(() => consent.refresh()),
});
```

`ConsentUpdated` is dispatched whenever consent may have changed:

```ts
tracker.consent.onUpdate(({ consent }) => console.log(consent.isGranted('analytics')));
```

## Debugging

With `debug: true`, the tracker logs its drivers when it boots and every event it dispatches:

```ts
const tracker = new Tracker({ debug: true, drivers: { ... } });
```

```
[tracking] Booted: umami (necessary), googleAnalytics (analytics) | not created: metaPixel
[tracking] content.share as event.share → umami | no consent: googleAnalytics (analytics)
[tracking] checkout.purchase → umami, googleAnalytics
[tracking] search.submit → dropped by SkipStaff
[tracking] auth.login → not sent, tracker not booted
```

- The boot line lists each driver with its consent category. A driver is not created when its factory returns `null`, usually because its config is incomplete.
- An event line names the drivers that received the event, then the drivers that listen to it but were skipped because their category is not granted. `no listening driver` means no driver handles the event, and `dropped by` names the middleware that did not pass it on. The event object is logged with the line.

## Writing a driver

A driver implements `TrackingDriver`, subscribes to the events it understands and loads its scripts through the given loader. Its class carries its name in `driver` and builds itself from its config in `create`:

```ts
import type { ConsentCategory, DriverContext, EventRegistrar, TrackingDriver, TrackingDriverConfig } from '@trackwire/core';

declare module '@trackwire/core' {
  interface TrackingDriverConfigs {
    'my-service': { apiKey: string | undefined }
  }
}

export class MyServiceDriver implements TrackingDriver {
  static readonly driver = 'my-service';

  private constructor(readonly category: ConsentCategory, private readonly apiKey: string) {}

  static create({ category = 'analytics', apiKey }: TrackingDriverConfig<'my-service'>): MyServiceDriver | null {
    return apiKey ? new MyServiceDriver(category, apiKey) : null;
  }

  boot({ consent, scripts }: DriverContext): void {
    scripts.load({ key: 'my-service', src: 'https://cdn.example.com/sdk.js' }, consent.trigger(this.category));
  }

  subscribe(events: EventRegistrar): void {
    events.listen('checkout.purchase', event => window.myService?.purchase(event.data.value));
  }
}
```

Register it with `tracker.extend(MyServiceDriver)`. For Nuxt, add a module that registers it:

```ts
export default defineNuxtModule({
  meta: { name: 'my-service-tracking' },
  moduleDependencies: { '@trackwire/nuxt': {} },
  setup(_, nuxt) {
    nuxt.hook('tracking:drivers', manifest => manifest.trackingDriver('my-service', { from: 'my-service-tracking', name: 'MyServiceDriver' }));
  },
});
```

## Testing

`@trackwire/core/testing` holds fakes for your tests. `TrackerFake` is a `Tracker` that records every dispatched event, so you can assert what your code tracked:

```ts
import { TrackerFake } from '@trackwire/core/testing';

const tracker = new TrackerFake({ currency: 'EUR' });

completeOrder(tracker, order);

tracker.assertDispatched('checkout.purchase', event => event.data.transactionId === order.id);
tracker.assertNotDispatched('cart.remove');
```

| Member | Description |
|---|---|
| `tracker.dispatched(name, constraint?)` | The recorded events with this name that pass the constraint |
| `tracker.assertDispatched(name, constraint?)` | Fails unless a matching event was dispatched |
| `tracker.assertDispatchedTimes(name, times = 1)` | Fails unless the event was dispatched exactly `times` times |
| `tracker.assertNotDispatched(name, constraint?)` | Fails if a matching event was dispatched |
| `tracker.assertNothingDispatched()` | Fails if any event was dispatched |

Events are recorded after middleware, whether or not consent is granted. Assertions throw an `Error`, so they work with any test runner.

Drivers are tested with `FakeScriptLoader`, which records scripts instead of adding them to the page, and `FakeConsentDriver`, whose `change()` updates consent:

```ts
import { Tracker } from '@trackwire/core';
import { FakeConsentDriver, FakeScriptLoader } from '@trackwire/core/testing';

const scripts = new FakeScriptLoader();
const consent = new FakeConsentDriver(['necessary']);
const tracker = new Tracker({ drivers: { myService: { driver: 'my-service', apiKey: 'key' } } }, scripts).extend(MyServiceDriver);

tracker.consent.extend('none', () => consent);
tracker.boot();

consent.change(['necessary', 'analytics']);
scripts.finish('my-service');
```

`scripts.scripts` maps each loaded script's key to the script and its consent trigger; `finish(key)` runs its `onLoad`.

## Development

```bash
npm install
npm run build
npm test
npm run lint
npm run typecheck
```

Releases are managed with [Changesets](https://github.com/changesets/changesets): add a changeset with `npm run changeset`, and the release workflow publishes merged versions to npm.

## License

[MIT](https://github.com/trackwire/core/blob/master/LICENSE)
