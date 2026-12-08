import { useState } from 'react';
import type { Product } from '../../types/product';
import { authFetch } from '../../api/client';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const options = product.options ?? [];

  // 🔥 선택한 용량 (처음엔 첫 번째 옵션 = 3kg)
  const [selectedOptionId, setSelectedOptionId] = useState<number | undefined>(options[0]?.id);
  const selected = options.find(o => o.id === selectedOptionId);

  // 장바구니 담기
  const handleAddCart = async () => {
    if (!selected) return;

    const res = await authFetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ optionId: selected.id, quantity: 1 }),   // 🔥 상품 대신 옵션 id
    });

    if (res.status === 401 || res.status === 403) {
      alert('로그인이 필요해요! 🍊');
      return;
    }
    if (res.ok) {
      alert(`${product.name} ${selected.weightKg}kg을(를) 장바구니에 담았어요 🧺`);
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

        {/* 🔥 용량 선택 */}
        <select
          className="product-option-select"
          value={selectedOptionId}
          onChange={(e) => setSelectedOptionId(Number(e.target.value))}
        >
          {options.map(o => (
            <option key={o.id} value={o.id} disabled={o.stock === 0}>
              {o.weightKg}kg - {o.price.toLocaleString()}원{o.stock === 0 ? ' (품절)' : ''}
            </option>
          ))}
        </select>

        {selected && (
          <p className="product-price">{selected.price.toLocaleString()}원</p>
        )}

        <button className="cart-add-btn" onClick={handleAddCart} disabled={!selected}>
          장바구니 담기
        </button>
      </div>
    </div>
  );
}