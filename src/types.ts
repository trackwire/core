export type TrackingParams = Record<string, unknown>;

export type Identifier = string | number;

export interface TrackingItem {
  id: string
  name: string
  variant?: string
  category?: string
  brand?: string
  price: number
  quantity: number
}

export interface TrackingContent {
  id?: Identifier
  title?: string
}

export interface EventProperties {
  id?: Identifier | null
  value?: number
  currency?: string
  quantity?: number
  transactionId?: string
  items?: TrackingItem[]
  content?: TrackingContent | null
  params?: TrackingParams
}
