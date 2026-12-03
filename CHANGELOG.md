# @trackwire/core

## 0.1.3

### Patch Changes

- 820a3af: Add middleware. Every dispatched event passes through `tracker.middleware(...)` before it reaches the drivers. Events get `is(name)` to narrow catalog events and `with(data)` to copy themselves with changed data.

## 0.1.2

### Patch Changes

- ccdb597: Add the `debug` option. The tracker logs its drivers when it boots and every dispatched event with the drivers that received it or skipped it for lack of consent.

## 0.1.1

### Patch Changes

- 8a22306: Add `@trackwire/core/testing` with `TrackerFake`, `FakeConsentDriver` and `FakeScriptLoader`.
