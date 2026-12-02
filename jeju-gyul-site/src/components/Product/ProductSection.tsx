import { useEffect, useState } from 'react'
import type { Product } from '../../types/product'
import ProductCard from './ProductCard'
import mainHalla from '../../assets/AIHalla.jpg'
import mainRedHalla from '../../assets/redhalla.jpg'
import mainChanHalla from '../../assets/chanhalla.jpg'

// 이미지는 PC 파일이라 DB에 없음 → 상품 id별로 여기서 붙여줌
const productImages: Record<number, string> = {
  1: mainHalla,
  2: mainRedHalla,
  3: mainChanHalla,
}

export default function ProductSection() {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then((data: Product[]) => {
        // DB에서 온 상품마다 이미지를 끼워 넣기
        const withImages = data.map(p => ({ ...p, image: productImages[p.id] }))
        setProducts(withImages)
      })
  }, [])

  return (
    <section id="products" className="product-section">
      {/*제목 멘트 부분 */}
      <div className="section-header">
        <span className="section-badge">Premium Jeju</span>
        <h2 className="section-title">자연이 빚은 제주의 맛</h2>
        <p className="section-subtitle">365일 제주의 햇살과 바람을 머금고 자란...</p>
      </div>

      {/* 카드들을 정렬하기 위해 컨테이너로 한 번 감싸줍니다 */}
      <div className="product-list-container">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}