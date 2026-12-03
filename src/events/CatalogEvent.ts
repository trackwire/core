import type { CatalogEventData, CatalogEventName } from '../catalog';
import { TrackingEvent } from './TrackingEvent';

export class CatalogEvent<Name extends CatalogEventName = CatalogEventName> extends TrackingEvent<CatalogEventData<Name>> {
  declare readonly name: Name;
}
