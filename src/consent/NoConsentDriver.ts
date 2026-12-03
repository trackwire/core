import { ALL_CATEGORIES } from '../contracts/ConsentDriver';
import type { ConsentDriver } from '../contracts/ConsentDriver';

export class NoConsentDriver implements ConsentDriver {
  static readonly driver = 'none';

  readonly available = false;

  static create(): NoConsentDriver {
    return new NoConsentDriver();
  }

  accepted(): string[] {
    return [ALL_CATEGORIES];
  }

  onChange(): void {}

  openPreferences(): void {}
}
