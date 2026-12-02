export interface Product {
  id: number
  name: string
  description: string
  image?: string   // 🔥 추가
  price: number
  weightKg: number
}