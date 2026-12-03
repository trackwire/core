import type { EventProperties, Identifier } from './types';

export interface CommerceDetails {
  value: number
}

export interface CatalogEvents {
  'auth.login': { method: string }
  'auth.register': { method: string }
  'content.share': { method: string, contentType: string }
  'search.submit': { term?: string }
  'wishlist.add': { contentType: string, id: Identifier }
  'item.view': CommerceDetails
  'cart.add': CommerceDetails
  'cart.remove': CommerceDetails
  'checkout.begin': CommerceDetails
  'checkout.payment_info': CommerceDetails
  'checkout.purchase': CommerceDetails & { transactionId: string }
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
  ? [data: CatalogEventData<Name>, options?: DispatchOptions]
  : [data?: CustomEventData<Name>];

const CATALOG: Record<CatalogEventName, true> = {
  'auth.login': true,
  'auth.register': true,
  'content.share': true,
  'search.submit': true,
  'wishlist.add': true,
  'item.view': true,
  'cart.add': true,
  'cart.remove': true,
  'checkout.begin': true,
  'checkout.payment_info': true,
  'checkout.purchase': true,
};

export function isCatalogEvent(name: string): name is CatalogEventName {
  return Object.hasOwn(CATALOG, name);
}
