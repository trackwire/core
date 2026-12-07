# @trackwire/core

## 0.2.2

### Patch Changes

- 5d334b1: Show the TrackWire logo and package badges in the README.

## 0.2.1

### Patch Changes

- 51a67cf: Add `event.into(name, data)`, which returns another event with the given data, so a middleware can turn an application's own event into a catalog event. The new event keeps the currency and shared parameters, and the original name becomes its alias.

## 0.2.0

### Minor Changes

- a8af829: Expand the catalog to cover the standard events of Google Analytics, Meta Pixel, TikTok Pixel, Pinterest, Snapchat and Reddit: `content.select`, `content.save`, `content.rate`, `file.download`, `video.watch`, `group.join`, `user.invite`, `item_list.view`, `item.select`, `item.customize`, `promotion.view`, `promotion.select`, `cart.view`, `checkout.shipping_info`, `order.refund`, `subscription.begin`, `trial.begin`, `tutorial.begin`, `tutorial.complete`, `lead.submit`, `application.submit`, `contact.begin`, `appointment.book`, `location.find` and `donation.complete`. Catalog events whose data has no required field can be dispatched without data. Custom events with these names now have to follow their catalog data.

## 0.1.3

### Patch Changes

- 820a3af: Add middleware. Every dispatched event passes through `tracker.middleware(...)` before it reaches the drivers. Events get `is(name)` to narrow catalog events and `with(data)` to copy themselves with changed data.

## 0.1.2

### Patch Changes

- ccdb597: Add the `debug` option. The tracker logs its drivers when it boots and every dispatched event with the drivers that received it or skipped it for lack of consent.

## 0.1.1

### Patch Changes

- 8a22306: Add `@trackwire/core/testing` with `TrackerFake`, `FakeConsentDriver` and `FakeScriptLoader`.
