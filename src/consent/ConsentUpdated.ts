import type { ConsentManager } from './ConsentManager';

export class ConsentUpdated {
  constructor(readonly consent: ConsentManager) {}
}
