---
'@trackwire/core': patch
---

Add `event.into(name, data)`, which returns another event with the given data, so a middleware can turn an application's own event into a catalog event. The new event keeps the currency and shared parameters, and the original name becomes its alias.
