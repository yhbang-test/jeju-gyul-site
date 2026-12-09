import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';   // 🔥 useEffect 추가
import { authFetch } from './api/client';       // 🔥 추가

// 컴포넌트 임포트
import Header from './components/Header/Header'
import HeroSection from './components/Hero/HeroSection'
import ProductSection from './components/Product/ProductSection'
import EventSection from './components/Event/EventSection'
import Footer from './components/Footer/Footer'
import OrderPage from './components/Order/OrderPage'
import LoginPage from './components/Login/LoginPage';
import BoardPage from './components/Board/BoardPage';
import SignupPage from './components/Login/SignupPage';
import BoardDetail from './components/Board/BoardDetail'; 
import BoardWrite from './components/Board/BoardWrite';
import CartPage from './components/Cart/CartPage';
import MyOrdersPage from './components/Order/MyOrdersPage';

function App() {
  const [userName, setUserName] = useState<string | null>(null);

  // 🔥 처음 화면이 뜰 때(새로고침 포함) 저장된 토큰이 아직 유효한지 서버에 확인
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    authFetch('/api/members/me')
      .then(res => {
        if (!res.ok) throw new Error('토큰 만료');
        return res.json();
      })
      .then(data => setUserName(data.name))
      .catch(() => localStorage.removeItem('token')); // 만료되거나 가짜 토큰이면 버리기
  }, []);

  // 🔥 로그인 성공 시: LoginPage가 넘겨준 진짜 이름 저장
  const handleLoginSuccess = (name: string) => {
    setUserName(name);
  };

  // 🔥 로그아웃 시: 토큰까지 삭제
  const handleLogout = () => {
    localStorage.removeItem('token');
    setUserName(null);
  };

  return (
    <Router>
      {/* 1. 공통 헤더 */}
      <Header userName={userName} onLogout={handleLogout} />
      
      <Routes>
        {/* 2. 메인 페이지 (MainPage 컴포넌트 대신 직접 섹션 조립) */}
        <Route path="/" element={
          <>
            <HeroSection />
            <ProductSection />
            <EventSection />
          </>
        }/>
        <Route path="/board" element={<BoardPage />} />
        <Route path="/board/:id" element={<BoardDetail />} />
        <Route path="/board/write" element={<BoardWrite />} />
        {/* 3. 주문 페이지 */}
        <Route path="/order" element={<OrderPage userName={userName} />} />
        {/* 4. 로그인 페이지 (함수 전달) */}
        <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />  {/* 🔥 이름 변경 */}
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<MyOrdersPage />} />
      </Routes>
      {/* 5. 공통 푸터 */}
      <Footer />
    </Router>
  );
}

export default App;