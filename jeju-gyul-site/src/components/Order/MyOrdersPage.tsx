import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../api/client';
import type { Order } from '../../types/order';
import '../../cart.css';

// 서버 상태값 → 화면에 보여줄 한글
const STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: '결제대기',
  PAID: '결제완료',
  SHIPPING: '배송중',
  DELIVERED: '배송완료',
  CANCELED: '취소',
};

export default function MyOrdersPage() {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(isLoggedIn);

  useEffect(() => {
    if (!isLoggedIn) return;

    let ignore = false;

    authFetch('/api/orders')
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          throw new Error('UNAUTHORIZED');
        }
        return res.json();
      })
      .then((data: Order[]) => {
        if (ignore) return;
        setOrders(data);
        setLoading(false);
      })
      .catch(err => {
        if (err.message === 'UNAUTHORIZED') {
          alert('로그인이 필요해요! 🍊');
          navigate('/login');
        }
      });

    return () => { ignore = true; };
  }, [isLoggedIn, navigate]);

  if (!isLoggedIn) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <p>로그인하고 주문 내역을 확인해 보세요 🍊</p>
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
      <h2 className="cart-title">📦 주문 내역</h2>

      {orders.length === 0 ? (
        <div className="cart-empty">
          <p>아직 주문 내역이 없어요.</p>
          <button className="cart-btn primary" onClick={() => navigate('/')}>귤 보러 가기</button>
        </div>
      ) : (
        orders.map(order => (
          <div key={order.orderId} className="history-card">
            <div className="history-header">
              <span>{new Date(order.createdAt).toLocaleString('ko-KR')} · 주문번호 {order.orderId}</span>
              <span className={`history-status ${order.status}`}>
                {STATUS_LABEL[order.status] ?? order.status}
              </span>
            </div>

            <ul className="history-items">
              {order.items.map((item, idx) => (
                <li key={idx}>
                  <span>{item.productName} {item.weightKg}kg × {item.quantity}</span>
                  <span>{item.totalPrice.toLocaleString()}원</span>
                </li>
              ))}
            </ul>

            <div className="history-footer">
              <span>{order.receiverName} · {order.address} {order.detailAddress ?? ''}</span>
              <strong>{order.totalPrice.toLocaleString()}원</strong>
            </div>
          </div>
        ))
      )}
    </div>
  );
}