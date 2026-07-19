import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import PgList from './pages/PgList';
import PgDetail from './pages/PgDetail';
import MyBookings from './pages/MyBookings';
import MyComplaints from './pages/Mycomplaints';
import MyMaintenance from './pages/Mymaintenance';
import AdminDashboard from './pages/AdminDashboard';
import ForgotPassword from './pages/ForgotPassword';
import AiFeatures from './pages/Aifeatures';
import UserProfile from './pages/UserProfile';
import Navbar from './components/Navbar';
import Pgfootersection from './components/Pgfootersection';
import AboutUs from './pages/AboutUs';
import BlogPage from './pages/BlogPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import GenericPage from './pages/GenericPage';
import PgListPage from './pages/PgListPage';
import Careers from './pages/Careers';
import Teams from './pages/Teams';
import ContactUs from './pages/ContactUs';

// Dark mode init — pehle render se pehle
const savedTheme = localStorage.getItem('pgDarkMode');
if (savedTheme === 'true') {
  document.documentElement.setAttribute('data-theme', 'dark');
}

// ─────────────────────────────────────────────────────────────────────────────
// localStorage helper — sirf safe/chhoti fields store karo
//
// Pehle: poora user object store hota tha jisme profilePhoto (base64) bhi tha
//        profilePhoto kaafi bari hoti hai (kabhi kabhi MBs) — localStorage
//        mein store karna risky aur wasteful hai
//
// Ab:    sirf { token, id, role, name, email, gender } store hota hai
//        profilePhoto sirf React state mein rahti hai — page refresh pe
//        UserProfile khud API se fresh data fetch karta hai
// ─────────────────────────────────────────────────────────────────────────────
const SAFE_FIELDS = ['token', 'id', 'role', 'name', 'email', 'gender'];

function saveUserToStorage(userData) {
  if (!userData) return;
  const safe = {};
  SAFE_FIELDS.forEach(f => { if (userData[f] !== undefined) safe[f] = userData[f]; });
  localStorage.setItem('pgUser', JSON.stringify(safe));
}

function loadUserFromStorage() {
  try {
    const stored = localStorage.getItem('pgUser');
    if (!stored) return null;
    return JSON.parse(stored);
  } catch {
    localStorage.removeItem('pgUser');
    return null;
  }
}

// ─── Protected Route wrapper ──────────────────────────────────────────────────
function ProtectedRoute({ user, children }) {
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

// ─── Admin-only Route wrapper ─────────────────────────────────────────────────
function AdminRoute({ user, children }) {
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  const isAdmin = user.role === 'ROLE_ADMIN' || user.role === 'ROLE_SUPER_ADMIN';
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

// ─── Main App Shell ───────────────────────────────────────────────────────────
function AppShell() {
  // ✅ FIX: useState ko seedha localStorage se initialize karo
  // Pehle: useState(null) → pehle render mein user=null → AdminRoute/ProtectedRoute
  //        login pe redirect kar deta tha → PHIR useEffect mein restore hota tha
  //        (too late — redirect ho chuka hota tha)
  // Ab:    pehle render mein hi user available hai → no unwanted redirect
  const [user, setUser] = useState(() => loadUserFromStorage());
  const routerNavigate = useNavigate();
  const location = useLocation();

  const handleLogin = (userData) => {
    // React state mein poora object rakho (profilePhoto bhi)
    setUser(userData);
    // localStorage mein sirf safe fields
    saveUserToStorage(userData);

    const from = location.state?.from?.pathname;
    if (from && from !== '/login' && from !== '/register') {
      routerNavigate(from, { replace: true });
    } else if (userData.role === 'ROLE_ADMIN' || userData.role === 'ROLE_SUPER_ADMIN') {
      routerNavigate('/admin', { replace: true });
    } else {
      routerNavigate('/', { replace: true });
    }
  };

  const handleUserUpdate = (updatedUser) => {
    // React state mein poora update (profilePhoto bhi)
    setUser(updatedUser);
    // localStorage mein sirf safe fields (profilePhoto nahi jaayegi)
    saveUserToStorage(updatedUser);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('pgUser');
    routerNavigate('/', { replace: true });
  };

  const navigate = (page, pgId = null) => {
    const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_SUPER_ADMIN';

    if (page === 'pg-detail' && pgId) {
      routerNavigate(`/pg/${pgId}`);
      window.scrollTo(0, 0);
      return;
    }

    const pageToPath = {
      'home':            '/',
      'login':           '/login',
      'register':        '/register',
      'forgot-password': '/forgot-password',
      'pg-list':         isAdmin ? '/admin' : '/pg-list',
      'my-bookings':     '/my-bookings',
      'my-complaints':   '/my-complaints',
      'my-maintenance':  '/my-maintenance',
      'admin':           '/admin',
      'ai-features':     '/ai-features',
      'profile':         '/profile',
      'about-us':        '/about-us',
      'blog':            '/blog',
      'terms':           '/terms',
      'privacy':         '/privacy',
      'careers':         '/careers',
      'cyber':           '/cyber',
      'investor':        '/investor',
      'support':         '/support',
      'pg-pune':         '/pg/city/pune',
      'pg-delhi':        '/pg/city/delhi',
      'pg-mumbai':       '/pg/city/mumbai',
      'pg-bangalore':    '/pg/city/bangalore',
      'teams':           '/teams',
      'contact-us':      '/contact-us',
    };

    const path = pageToPath[page] || '/';
    routerNavigate(path);
    window.scrollTo(0, 0);
  };

  const pathToPage = {
    '/':              'home',
    '/login':         'login',
    '/register':      'register',
    '/pg-list':       'pg-list',
    '/my-bookings':   'my-bookings',
    '/my-complaints': 'my-complaints',
    '/admin':         'admin',
    '/ai-features':   'ai-features',
    '/profile':       'profile',
    '/about-us':      'about-us',
    '/careers':       'careers',
    '/teams':         'teams',
    '/contact-us':    'contact-us',
  };
  const currentPage = pathToPage[location.pathname] ||
    (location.pathname.startsWith('/pg/') ? 'pg-detail' : 'home');

  return (
    <div className="app">
      <Navbar
        user={user}
        onLogout={handleLogout}
        navigate={navigate}
        currentPage={currentPage}
        onUserUpdate={handleUserUpdate}
      />

      <main>
        <Routes>
          <Route path="/"                element={<Home navigate={navigate} user={user} />} />
          <Route path="/login"           element={<Login onLogin={handleLogin} navigate={navigate} />} />
          <Route path="/register"        element={<Register onLogin={handleLogin} navigate={navigate} />} />
          <Route path="/forgot-password" element={<ForgotPassword navigate={navigate} />} />
          <Route path="/pg-list"         element={<PgList navigate={navigate} user={user} />} />
          <Route path="/about-us"        element={<AboutUs />} />
          <Route path="/blog"            element={<BlogPage />} />
          <Route path="/terms"           element={<TermsPage />} />
          <Route path="/privacy"         element={<PrivacyPage />} />
          <Route path="/careers"         element={<Careers />} />
          <Route path="/teams"           element={<Teams />} />
          <Route path="/contact-us"      element={<ContactUs />} />
          <Route path="/cyber"           element={<GenericPage title="Cyber Security" />} />
          <Route path="/investor"        element={<GenericPage title="Investor Relations" />} />
          <Route path="/support"         element={<GenericPage title="Help Center" />} />
          <Route path="/pg/:pgId"        element={<PgDetailWrapper navigate={navigate} user={user} />} />
          <Route path="/pg/city/:city"   element={<CityPageWrapper navigate={navigate} />} />

          <Route path="/my-bookings" element={
            <ProtectedRoute user={user}>
              <MyBookings user={user} navigate={navigate} />
            </ProtectedRoute>
          } />
          <Route path="/my-complaints" element={
            <ProtectedRoute user={user}>
              <MyComplaints user={user} navigate={navigate} />
            </ProtectedRoute>
          } />
          <Route path="/my-maintenance" element={
            <ProtectedRoute user={user}>
              <MyMaintenance user={user} navigate={navigate} />
            </ProtectedRoute>
          } />
          <Route path="/ai-features" element={
            <ProtectedRoute user={user}>
              <AiFeatures user={user} navigate={navigate} />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute user={user}>
              <UserProfile user={user} onUserUpdate={handleUserUpdate} navigate={navigate} />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <AdminRoute user={user}>
              <AdminDashboard user={user} navigate={navigate} />
            </AdminRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Pgfootersection navigate={navigate} />
    </div>
  );
}

function PgDetailWrapper({ navigate, user }) {
  const { pgId } = useParams();
  return <PgDetail pgId={pgId} navigate={navigate} user={user} />;
}

function CityPageWrapper({ navigate }) {
  const { city } = useParams();
  const cityFormatted = city.charAt(0).toUpperCase() + city.slice(1);
  return <PgListPage city={cityFormatted} navigate={navigate} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}