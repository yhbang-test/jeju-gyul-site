import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DaumPostcodeEmbed from 'react-daum-postcode';
import { authFetch } from '../../api/client';
import type { CartItem } from '../../types/cart';
import '../../order.css';

interface OrderPageProps {
  userName: string | null;
}

// 주소 검색 결과에서 쓰는 값들
interface PostcodeData {
  address: string;
  addressType: string;
  bname: string;
  buildingName: string;
}

export default function OrderPage({ userName }: OrderPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = !!localStorage.getItem('token');

  // 🔥 장바구니에서 넘어온 항목 id들 (메뉴로 바로 들어오면 없음 → 장바구니 전체 주문)
  const selectedIds: number[] | undefined = location.state?.cartItemIds;

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(isLoggedIn);
  const [submitting, setSubmitting] = useState(false);   // 주문 버튼 연타 방지
  const [isOpen, setIsOpen] = useState(false);            // 주소 모달
  const [paymentMethod, setPaymentMethod] = useState('kakao');

  // 배송 정보 (이름은 로그인한 이름으로 미리 채움)
  const [order, setOrder] = useState({
    customerName: userName ?? '',
    phoneNumber: '',
    address: '',
    detailAddress: '',
  });

  // 🔥 주문할 상품 불러오기: 장바구니에서 가져와서, 고른 것만 남기기
  useEffect(() => {
    if (!isLoggedIn) return;

    let ignore = false;

    authFetch('/api/cart')
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          throw new Error('UNAUTHORIZED');
        }
        return res.json();
      })
      .then((data: CartItem[]) => {
        if (ignore) return;
        const filtered = selectedIds
          ? data.filter(item => selectedIds.includes(item.cartItemId))
          : data;
        setItems(filtered);
        setLoading(false);
      })
      .catch(err => {
        if (err.message === 'UNAUTHORIZED') {
          alert('로그인이 필요해요! 🍊');
          navigate('/login');
        }
      });

    return () => { ignore = true; };
  }, [isLoggedIn, selectedIds, navigate]);

  // 화면 표시용 금액 (실제 결제 금액은 서버가 DB 가격으로 다시 계산)
  const totalPrice = items.reduce((sum, item) => sum + item.totalPrice, 0);

  // 주소 선택 완료
  const handleComplete = (data: PostcodeData) => {
    let fullAddress = data.address;
    if (data.addressType === 'R') {
      let extraAddress = '';
      if (data.bname !== '') extraAddress += data.bname;
      if (data.buildingName !== '') extraAddress += extraAddress !== '' ? `, ${data.buildingName}` : data.buildingName;
      fullAddress += extraAddress !== '' ? ` (${extraAddress})` : '';
    }
    setOrder(prev => ({ ...prev, address: fullAddress }));
    setIsOpen(false);
  };

  // 🔥 주문하기 → Spring 주문 API
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('주문할 상품이 없어요.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartItemIds: items.map(item => item.cartItemId),   // 무엇을 살지
          receiverName: order.customerName,                    // 어디로 보낼지
          receiverPhone: order.phoneNumber,
          address: order.address,
          detailAddress: order.detailAddress,
          // 금액은 안 보냄! 서버가 계산
        }),
      });

      if (res.status === 401 || res.status === 403) {
        alert('로그인이 필요해요! 🍊');
        navigate('/login');
        return;
      }

      const data = await res.json();
      if (!data.success) {
        alert(data.message ?? '주문에 실패했어요.');
        return;
      }

      alert(`주문이 접수됐어요! 🍊\n결제 금액: ${data.order.totalPrice.toLocaleString()}원\n\n(결제 연동 전이라 '결제대기' 상태로 저장돼요)`);
      navigate('/orders');
    } catch {
      alert('서버와 통신할 수 없어요.');
    } finally {
      setSubmitting(false);
    }
  };

  // 로그인 안 했을 때
  if (!isLoggedIn) {
    return (
      <div className="order-page">
        <div className="order-empty">
          <p>로그인하고 주문해 주세요 🍊</p>
          <button className="order-btn primary" onClick={() => navigate('/login')}>로그인하러 가기</button>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="order-page"><p className="order-empty">불러오는 중...</p></div>;
  }

  // 주문할 상품이 없을 때
  if (items.length === 0) {
    return (
      <div className="order-page">
        <div className="order-empty">
          <p>주문할 상품이 없어요. 장바구니에 귤을 담아주세요!</p>
          <button className="order-btn primary" onClick={() => navigate('/')}>귤 보러 가기</button>
        </div>
      </div>
    );
  }

  return (
    <div className="order-page">
      <div className="container">
        <form className="order-form" onSubmit={handleSubmit}>

          {/* 🔥 1. 주문 상품 (하드코딩 → 장바구니 데이터) */}
          <section className="form-group slim">
            <h3 className="section-title">주문 상품</h3>
            <ul className="order-item-list">
              {items.map(item => (
                <li key={item.cartItemId} className="order-item-row">
                  <span className="order-item-name">{item.productName} {item.weightKg}kg</span>
                  <span className="order-item-qty">× {item.quantity}</span>
                  <span className="order-item-price">{item.totalPrice.toLocaleString()}원</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 2. 배송 정보 (기존 그대로) */}
          <section className="form-group slim">
            <h3 className="section-title">배송 정보 입력</h3>
            <div className="input-list slim">
              <div className="input-row">
                <input
                  type="text"
                  placeholder="성함"
                  value={order.customerName}
                  className="order-input"
                  onChange={(e) => setOrder({ ...order, customerName: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="연락처"
                  value={order.phoneNumber}
                  className="order-input"
                  onChange={(e) => setOrder({ ...order, phoneNumber: e.target.value })}
                  required
                />
              </div>
              <div className="address-input-wrapper">
                <input
                  type="text"
                  placeholder="주소 검색을 눌러주세요"
                  value={order.address}
                  readOnly
                  onClick={() => setIsOpen(true)}
                  className="order-input address-main"
                  required
                />
                <button type="button" onClick={() => setIsOpen(true)} className="address-search-btn">주소 검색</button>
              </div>
              <input
                type="text"
                placeholder="상세 주소 (호수, 동 등)"
                value={order.detailAddress}
                onChange={(e) => setOrder({ ...order, detailAddress: e.target.value })}
                className="order-input detail-address"
                required
              />
            </div>
          </section>

          {/* 3. 결제 수단 (UI 유지, 결제 연동은 6단계) */}
          <section className="form-group slim">
            <h3 className="section-title">결제 수단 선택</h3>
            <div className="payment-grid">
              <button
                type="button"
                className={`pay-btn ${paymentMethod === 'kakao' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('kakao')}
              >
                💛 카카오페이
              </button>
              <button
                type="button"
                className={`pay-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('card')}
              >
                💳 신용카드
              </button>
              <button
                type="button"
                className={`pay-btn ${paymentMethod === 'bank' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('bank')}
              >
                🏦 무통장입금
              </button>
            </div>
            <p className="pay-notice">결제 연동은 준비 중이에요. 지금은 주문만 접수돼요 (결제대기).</p>
          </section>

          {/* 4. 결제 금액 (용량 선택은 상품 카드로 옮겨서 제거) */}
          <div className="price-summary-bar">
            <div className="total-text">
              최종 결제 금액: <strong>{totalPrice.toLocaleString()}원</strong>
            </div>
          </div>

          <div className="button-group slim">
            <button type="submit" className="order-btn primary" disabled={submitting}>
              {submitting ? '주문 중...' : '주문하기'}
            </button>
            <button type="button" className="order-btn cancel" onClick={() => navigate('/cart')}>장바구니로</button>
          </div>
        </form>
      </div>

      {/* 주소 모달 (기존 그대로) */}
      {isOpen && (
        <div className="address-modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="address-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span>주소 찾기</span>
              <button type="button" onClick={() => setIsOpen(false)}>✕</button>
            </div>
            <div className="postcode-wrapper">
              <DaumPostcodeEmbed onComplete={handleComplete} autoClose={false} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}