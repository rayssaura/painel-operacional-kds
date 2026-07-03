export type BrandId = "bode" | "burguer" | "italiano"
export type OrderStatus = "pending" | "preparing" | "ready"
export type OrderOrigin = "Mesa" | "iFood" | "Delivery Próprio"

export interface OrderItem {
  id: string
  name: string
  quantity: number
  observations?: string
}

export interface Order {
  id: string
  brand: BrandId
  brandName: string
  status: OrderStatus
  origin: OrderOrigin
  originDetails: string
  items: OrderItem[]
  createdAt: Date
}
