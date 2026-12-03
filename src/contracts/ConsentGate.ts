import type { ConsentManager } from '../consent/ConsentManager';
import type { ConsentCategory } from './ConsentDriver';

export interface ConsentGate {
  allows: (category: ConsentCategory) => boolean
  connect: (consent: ConsentManager) => void
}
