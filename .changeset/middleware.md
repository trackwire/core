---
'@trackwire/core': patch
---

Add middleware. Every dispatched event passes through `tracker.middleware(...)` before it reaches the drivers. Events get `is(name)` to narrow catalog events and `with(data)` to copy themselves with changed data.
