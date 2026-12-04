---
'@trackwire/core': minor
---

Expand the catalog to cover the standard events of Google Analytics, Meta Pixel, TikTok Pixel, Pinterest, Snapchat and Reddit: `content.select`, `content.save`, `content.rate`, `file.download`, `video.watch`, `group.join`, `user.invite`, `item_list.view`, `item.select`, `item.customize`, `promotion.view`, `promotion.select`, `cart.view`, `checkout.shipping_info`, `order.refund`, `subscription.begin`, `trial.begin`, `tutorial.begin`, `tutorial.complete`, `lead.submit`, `application.submit`, `contact.begin`, `appointment.book`, `location.find` and `donation.complete`. Catalog events whose data has no required field can be dispatched without data. Custom events with these names now have to follow their catalog data.
