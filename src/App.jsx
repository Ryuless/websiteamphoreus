import { Routes, Route, Navigate } from 'react-router-dom';
import CosmicCanvas from './components/layout/CosmicCanvas';
import PublicLayout from './components/layout/PublicLayout';

// Public Pages
import Home from './pages/Home';
import ProfileServer from './pages/ProfileServer';
import StaffHierarchy from './pages/StaffHierarchy';
import EventsPage from './pages/EventsPage';
import AgendaPage from './pages/AgendaPage';
import GalleryPage from './pages/GalleryPage';
import GameSite from './pages/GameSite';
import OfficialGameNewsPage from './pages/OfficialGameNewsPage';
import GameRealmDetailPage from './pages/GameRealmDetailPage';
import MinecraftRealmPage from './pages/MinecraftRealmPage';
import NewsPage from './pages/NewsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import UserProfilePage from './pages/UserProfilePage';
import DiscordCallback from './pages/DiscordCallback';
import DiscordMagicLogin from './pages/DiscordMagicLogin';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import { useAuth } from './context/AuthContext';

function ProtectedAdminRoute({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--cosmic-font-mono)',
        color: 'var(--cosmic-gold)'
      }}>
        ✦ MEMERIKSA OTORISASI GERBANG ASTRAL...
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <div className="celestial-root">
      {/* Background Interactive Starfield & Constellation Canvas */}
      <CosmicCanvas />

      <Routes>
        {/* ================================================================== */}
        {/* 1. PUBLIC WEBSITE ROOT (TelemetryBar + Navbar + Main + Footer)      */}
        {/* ================================================================== */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/profile" element={<ProfileServer />} />
          <Route path="/staff" element={<StaffHierarchy />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/agenda" element={<AgendaPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/games" element={<GameSite />} />
          <Route path="/games/minecraft" element={<MinecraftRealmPage />} />
          <Route path="/games/official-news" element={<OfficialGameNewsPage />} />
          <Route path="/games/official-news/:gameId" element={<GameRealmDetailPage />} />
          <Route path="/games/:gameId" element={<GameRealmDetailPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/my-profile" element={<UserProfilePage />} />
          <Route path="/user-profile" element={<UserProfilePage />} />
          <Route path="/news" element={<NewsPage />} />

          {/* Login Gate */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/astral-gate/login" element={<AdminLogin />} />
        </Route>

        {/* ================================================================== */}
        {/* 2. ADMIN PORTAL ROOT (Dedicated Standalone Root & Page Routes)     */}
        {/* ================================================================== */}
        <Route
          path="/admin/*"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/astral-gate/control/*"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />

        {/* Short Aliases */}
        <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />
        <Route path="/astral-gate/control" element={<Navigate to="/astral-gate/control/overview" replace />} />

        {/* Discord OAuth2 & /dashboard Magic Login Routes */}
        <Route path="/auth/discord/callback" element={<DiscordCallback />} />
        <Route path="/auth/discord/magic" element={<DiscordMagicLogin />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
