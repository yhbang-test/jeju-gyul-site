import type { Product } from '../../types/product';
import { authFetch } from '../../api/client';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {

  // 🔥 장바구니 담기
  const handleAddCart = async () => {
    const res = await authFetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    });

    if (res.status === 401 || res.status === 403) {
      alert('로그인이 필요해요! 🍊');
      return;
    }
    if (res.ok) {
      alert(`${product.name}을(를) 장바구니에 담았어요 🧺`);
    } else {
      alert('담기에 실패했어요.');
    }
  };

  return (
    <div className="product-card">
      <div className="product-image-side">
        {product.image && (
          <img src={product.image} alt={product.name} />
        )}
      </div>

      <div className="product-text-side">
        <div className="text-header">
          <span className="product-category">Jeju Special</span>
          <h3>{product.name}</h3>
        </div>
        <p className="product-description">{product.description}</p>
        <p className="product-price">
          {product.weightKg}kg / {product.price.toLocaleString()}원
        </p>
        {/* 🔥 담기 버튼 */}
        <button className="cart-add-btn" onClick={handleAddCart}>
          장바구니 담기
        </button>
      </div>
    </div>
  );
}