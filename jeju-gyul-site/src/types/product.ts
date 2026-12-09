export interface ProductOption {
  id: number
  weightKg: number
  price: number
  stock: number
}

export interface Product {
  id: number
  name: string
  description: string
  image?: string
  options: ProductOption[]
}