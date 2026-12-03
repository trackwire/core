import type { ConsentCategory } from './contracts/ConsentDriver';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface TrackingDriverConfigs {}

export interface ConsentDriverConfigs {
  none: object
}

export type TrackingDriverName = keyof TrackingDriverConfigs;

export type ConsentDriverName = keyof ConsentDriverConfigs;

export type TrackingDriverConfig<Name extends TrackingDriverName = TrackingDriverName> = Name extends TrackingDriverName
  ? { driver: Name, category?: ConsentCategory } & TrackingDriverConfigs[Name]
  : never;

export type ConsentDriverConfig<Name extends ConsentDriverName = ConsentDriverName> = Name extends ConsentDriverName
  ? { driver: Name } & ConsentDriverConfigs[Name]
  : never;

export interface TrackingConfig {
  debug?: boolean
  currency?: string
  consent?: ConsentDriverConfig
  drivers?: Record<string, TrackingDriverConfig>
}
