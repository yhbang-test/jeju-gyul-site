export interface OrderItem {
  productName: string
  weightKg: number
  orderPrice: number
  quantity: number
  totalPrice: number
}

export interface Order {
  orderId: number
  status: string
  totalPrice: number
  receiverName: string
  address: string
  detailAddress: string | null
  createdAt: string
  items: OrderItem[]
}