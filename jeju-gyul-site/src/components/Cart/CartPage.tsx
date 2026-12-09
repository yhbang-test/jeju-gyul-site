import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../api/client';
import type { CartItem } from '../../types/cart';
import '../../cart.css';

export default function CartPage() {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(isLoggedIn);
  const [refreshKey, setRefreshKey] = useState(0);   // 🔥 이 숫자가 바뀌면 목록을 다시 불러옴

  // 🔥 장바구니 목록 불러오기 (처음 + refreshKey가 바뀔 때마다)
  useEffect(() => {
    if (!isLoggedIn) return;

    let ignore = false;   // 화면을 벗어난 뒤 늦게 온 응답은 무시하기 위한 표시

    authFetch('/api/cart')
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          throw new Error('UNAUTHORIZED');
        }
        return res.json();
      })
      .then((data: CartItem[]) => {
        if (ignore) return;
        setItems(data);
        setLoading(false);
      })
      .catch(err => {
        if (err.message === 'UNAUTHORIZED') {
          alert('로그인이 필요해요! 🍊');
          navigate('/login');
        }
      });

    return () => { ignore = true; };   // 정리 함수
  }, [isLoggedIn, refreshKey, navigate]);

  // 🔥 다시 불러오기: 숫자만 +1
  const reloadCart = () => setRefreshKey(key => key + 1);

  // 수량 변경 (+ / - 버튼)
  const changeQuantity = async (cartItemId: number, quantity: number) => {
    if (quantity < 1) return; // 1개 밑으로는 안 내려가게
    const res = await authFetch(`/api/cart/${cartItemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    });
    if (!res.ok) {
      alert('수량 변경에 실패했어요.');
      return;
    }
    reloadCart();   // 🔥
  };

  // 삭제
  const removeItem = async (cartItemId: number) => {
    if (!confirm('장바구니에서 뺄까요?')) return;
    const res = await authFetch(`/api/cart/${cartItemId}`, { method: 'DELETE' });
    if (!res.ok) {
      alert('삭제에 실패했어요.');
      return;
    }
    reloadCart();   // 🔥
  };

  // 총 금액 (화면 표시용. 실제 결제 금액은 나중에 서버가 계산)
  const totalPrice = items.reduce((sum, item) => sum + item.totalPrice, 0);

  // 로그인 안 했을 때
  if (!isLoggedIn) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <p>로그인하고 장바구니를 확인해 보세요 🍊</p>
          <button className="cart-btn primary" onClick={() => navigate('/login')}>로그인하러 가기</button>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="cart-page"><p className="cart-loading">불러오는 중...</p></div>;
  }

  return (
    <div className="cart-page">
      <h2 className="cart-title">🧺 장바구니</h2>

      {items.length === 0 ? (
        <div className="cart-empty">
          <p>장바구니가 비어 있어요.</p>
          <button className="cart-btn primary" onClick={() => navigate('/')}>귤 보러 가기</button>
        </div>
      ) : (
        <>
          <ul className="cart-list">
            {items.map(item => (
              <li key={item.cartItemId} className="cart-item">
                <div className="cart-item-info">
                  <strong>{item.productName} {item.weightKg}kg</strong>
                  <span>{item.price.toLocaleString()}원</span>
                </div>

                <div className="cart-qty">
                  <button onClick={() => changeQuantity(item.cartItemId, item.quantity - 1)}
                          disabled={item.quantity <= 1}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => changeQuantity(item.cartItemId, item.quantity + 1)}>+</button>
                </div>

                <div className="cart-item-total">{item.totalPrice.toLocaleString()}원</div>

                <button className="cart-remove" onClick={() => removeItem(item.cartItemId)}>삭제</button>
              </li>
            ))}
          </ul>

          <div className="cart-summary">
            <span>총 금액</span>
            <strong>{totalPrice.toLocaleString()}원</strong>
          </div>

          <div className="cart-actions">
            <button className="cart-btn" onClick={() => navigate('/')}>계속 쇼핑하기</button>
            <button className="cart-btn primary"
            onClick={() => navigate('/order', { state: { cartItemIds: items.map(i => i.cartItemId) } })}>
            주문하기
            </button>
          </div>
        </>
      )}
    </div>
  );
}