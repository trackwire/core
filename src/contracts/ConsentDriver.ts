import type { ConsentDriverConfig, ConsentDriverName } from '../config';

export interface ConsentCategories {
  necessary: true
  analytics: true
  marketing: true
}

export type ConsentCategory = Extract<keyof ConsentCategories, string>;

export const ALL_CATEGORIES = '*';

export interface ConsentDriver {
  readonly available: boolean
  accepted: () => string[]
  onChange: (listener: (accepted: string[]) => void) => void
  openPreferences: () => void
}

export type ConsentDriverFactory<Name extends ConsentDriverName> = (config: ConsentDriverConfig<Name>) => ConsentDriver | null;

export interface ConsentDriverClass<Name extends ConsentDriverName = ConsentDriverName> {
  readonly driver: Name
  create: ConsentDriverFactory<Name>
}
