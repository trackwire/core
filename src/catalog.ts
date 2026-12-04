import type { EventProperties, Identifier } from './types';

export interface CommerceDetails {
  value: number
}

export interface CatalogEvents {
  'auth.register': { method: string }
  'auth.login': { method: string }
  'search.submit': { term?: string }
  'content.select': { contentType: string, id: Identifier }
  'content.share': { method: string, contentType: string }
  'content.save': { contentType: string, id: Identifier }
  'content.rate': { contentType: string, id: Identifier, rating: number }
  'file.download': { fileName: string }
  'video.watch': { title: string }
  'group.join': { id: Identifier }
  'user.invite': { method: string }
  'item_list.view': { listName: string }
  'item.select': { id: Identifier, listName?: string }
  'item.view': CommerceDetails
  'item.customize': { id: Identifier }
  'promotion.view': { name: string }
  'promotion.select': { name: string }
  'wishlist.add': { contentType: string, id: Identifier }
  'cart.add': CommerceDetails
  'cart.remove': CommerceDetails
  'cart.view': CommerceDetails
  'checkout.begin': CommerceDetails
  'checkout.shipping_info': CommerceDetails
  'checkout.payment_info': CommerceDetails
  'checkout.purchase': CommerceDetails & { transactionId: string }
  'order.refund': CommerceDetails & { transactionId: string }
  'subscription.begin': EventProperties
  'trial.begin': EventProperties
  'tutorial.begin': EventProperties
  'tutorial.complete': EventProperties
  'lead.submit': EventProperties
  'application.submit': EventProperties
  'contact.begin': { method: string }
  'appointment.book': EventProperties
  'location.find': EventProperties
  'donation.complete': EventProperties
}

export type CatalogEventName = keyof CatalogEvents;

export type CatalogEventData<Name extends CatalogEventName> = CatalogEvents[Name] & EventProperties;

export type CommerceEventName = {
  [Name in CatalogEventName]: CatalogEvents[Name] extends CommerceDetails ? Name : never
}[CatalogEventName];

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface CustomEvents {}

export type CustomEventName = keyof CustomEvents extends never ? string : Extract<keyof CustomEvents, string>;

export type CustomEventData<Name extends string> = Name extends keyof CustomEvents
  ? CustomEvents[Name] & EventProperties
  : EventProperties;

export interface DispatchOptions {
  as?: string
}

export type DispatchArguments<Name extends string> = Name extends CatalogEventName
  ? Partial<CatalogEvents[Name]> extends CatalogEvents[Name]
    ? [data?: CatalogEventData<Name>, options?: DispatchOptions]
    : [data: CatalogEventData<Name>, options?: DispatchOptions]
  : [data?: CustomEventData<Name>];

const CATALOG: Record<CatalogEventName, true> = {
  'auth.register': true,
  'auth.login': true,
  'search.submit': true,
  'content.select': true,
  'content.share': true,
  'content.save': true,
  'content.rate': true,
  'file.download': true,
  'video.watch': true,
  'group.join': true,
  'user.invite': true,
  'item_list.view': true,
  'item.select': true,
  'item.view': true,
  'item.customize': true,
  'promotion.view': true,
  'promotion.select': true,
  'wishlist.add': true,
  'cart.add': true,
  'cart.remove': true,
  'cart.view': true,
  'checkout.begin': true,
  'checkout.shipping_info': true,
  'checkout.payment_info': true,
  'checkout.purchase': true,
  'order.refund': true,
  'subscription.begin': true,
  'trial.begin': true,
  'tutorial.begin': true,
  'tutorial.complete': true,
  'lead.submit': true,
  'application.submit': true,
  'contact.begin': true,
  'appointment.book': true,
  'location.find': true,
  'donation.complete': true,
};

export function isCatalogEvent(name: string): name is CatalogEventName {
  return Object.hasOwn(CATALOG, name);
}
