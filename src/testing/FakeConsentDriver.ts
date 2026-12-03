import type { ConsentDriver } from '../contracts/ConsentDriver';

export class FakeConsentDriver implements ConsentDriver {
  readonly available = true;
  private listener?: (accepted: string[]) => void;

  constructor(private current: string[] = ['necessary']) {}

  accepted(): string[] {
    return this.current;
  }

  onChange(listener: (accepted: string[]) => void): void {
    this.listener = listener;
  }

  openPreferences(): void {}

  change(accepted: string[]): void {
    this.current = accepted;
    this.listener?.(accepted);
  }
}
