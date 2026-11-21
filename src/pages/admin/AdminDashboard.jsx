import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCosmicData } from '../../context/CosmicDataContext';
import { useTheme } from '../../context/ThemeContext';
import CosmicModal from '../../components/common/CosmicModal';
import RealtimeAnalyticsPanel from '../../components/admin/RealtimeAnalyticsPanel';
import {
  LayoutDashboard,
  BarChart3,
  Layers,
  Calendar,
  Clock,
  Image as ImageIcon,
  Users,
  Bot,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Radio,
  Send,
  Award,
  Sparkles,
  Compass,
  Gamepad2,
  RefreshCw,
  Sun,
  Moon,
  UserPlus,
  UserMinus,
  Bell,
  BellOff,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  Check
} from 'lucide-react';

export default function AdminDashboard() {
  const { currentUser, logout } = useAuth();
  const { isLight, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const {
    serverProfile,
    updateServerProfile,
    staffList,
    saveStaffMember,
    deleteStaffMember,
    discordMetrics,
    eventsList,
    saveEvent,
    deleteEvent,
    toggleEventCarousel,
    agendaList,
    saveAgendaItem,
    deleteAgendaItem,
    galleryList,
    saveGalleryItem,
    deleteGalleryItem,
    gamesList,
    saveGame,
    deleteGame,
    gameFeeds,
    newsList,
    saveNewsItem,
    deleteNewsItem,
    toggleNewsCarousel,
    botSettings,
    updateBotConfig,
    dispatchDiscordAction,
    recordPromotion,
    syncStatus
  } = useCosmicData();

  const location = useLocation();

  const tabList = [
    { id: 'overview', label: 'Ringkasan & Metrik', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analitik & Grafik', icon: BarChart3 },
    { id: 'carousel', label: 'Kurator Carousel', icon: Layers },
    { id: 'events', label: 'Kelola Acara', icon: Calendar },
    { id: 'agenda', label: 'Kelola Agenda', icon: Clock },
    { id: 'gallery', label: 'Kelola Galeri', icon: ImageIcon },
    { id: 'games', label: 'Game Realms & MC', icon: Gamepad2 },
    { id: 'staff', label: 'Kelola Staff & Bio', icon: Users },
    { id: 'news', label: 'Kelola Warta', icon: Radio },
    { id: 'profile', label: 'Profil & Lore Server', icon: Settings },
    { id: 'bot_editor', label: 'Bot Discord Editor', icon: Bot }
  ];

  const isAstralGate = location.pathname.startsWith('/astral-gate');
  const basePath = isAstralGate ? '/astral-gate/control' : '/admin';

  // Extract active tab from URL path (Separate Page Route)
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1];
  const normalizedSegment = (lastSegment === 'bot' || lastSegment === 'bot-editor') ? 'bot_editor' : lastSegment;
  const activeTab = tabList.some(t => t.id === normalizedSegment) ? normalizedSegment : 'overview';

  useEffect(() => {
    if (location.pathname === basePath || location.pathname === `${basePath}/`) {
      navigate(`${basePath}/overview`, { replace: true });
    }
  }, [location.pathname, basePath, navigate]);

  const handleTabChange = (tabId) => {
    navigate(`${basePath}/${tabId}`);
  };

  const [notification, setNotification] = useState('');
  const [newsTimeFilter, setNewsTimeFilter] = useState('30d'); // '30d' (default) | '7d'

  const isWithinDays = (dateInput, days) => {
    if (!dateInput) return false;
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= days;
  };

  const filteredAdminNews = newsList.filter((news) => {
    const dateVal = news.timestamp || news.date;
    if (newsTimeFilter === '7d') {
      return isWithinDays(dateVal, 7);
    }
    return isWithinDays(dateVal, 30);
  });

  // Modals state
  const [editingEvent, setEditingEvent] = useState(null);
  const [editingAgenda, setEditingAgenda] = useState(null);
  const [editingGallery, setEditingGallery] = useState(null);
  const [editingGame, setEditingGame] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);
  const [editingNews, setEditingNews] = useState(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState(serverProfile);

  // Bot dispatch state
  const [broadcastForm, setBroadcastForm] = useState({
    channelId: botSettings.announcementChannels?.[0] || '123456789012345678',
    title: '',
    content: '',
    type: 'STANDARD'
  });

  // Scheduled message form state
  const [newSchedule, setNewSchedule] = useState({
    title: '',
    channelId: '123456789012345680',
    time: '20:00 WIB',
    frequency: 'Daily',
    content: ''
  });

  // Relay form state
  const [newRelay, setNewRelay] = useState({
    name: '',
    fromChannelId: '123456789012345678',
    toChannelId: '123456789012345683',
    prefix: '[RELAY]'
  });

  // Bot Presence Rotation item form state
  const [newPresenceItem, setNewPresenceItem] = useState({
    type: 'Watching',
    text: ''
  });

  // Promotion form state
  const [promotionForm, setPromotionForm] = useState({
    memberName: '',
    memberId: '',
    oldRole: 'Astral Wanderer',
    newRole: 'Titan',
    note: ''
  });

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 4000);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/astral-gate/login');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateServerProfile(profileForm);
    showNotification('✦ Profil server berhasil diperbarui di Firestore & Local Cache!');
  };

  const handleBroadcastDiscord = async (e) => {
    e.preventDefault();
    if (!broadcastForm.content) return;
    await dispatchDiscordAction('SEND_MESSAGE', {
      channelId: broadcastForm.channelId,
      content: `**${broadcastForm.title}**\n\n${broadcastForm.content}`,
      author: currentUser?.displayName || 'Administrator'
    });
    showNotification('✦ Pesan berhasil dikirim ke antrian broadcast bot Discord!');
    setBroadcastForm({ ...broadcastForm, title: '', content: '' });
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    if (!newSchedule.content) return;
    const item = {
      id: `sch-${Date.now()}`,
      ...newSchedule,
      enabled: true
    };
    const updated = [...(botSettings.scheduledMessages || []), item];
    await updateBotConfig({ scheduledMessages: updated });
    showNotification('✦ Pesan terjadwal baru berhasil disimpan!');
    setNewSchedule({ title: '', channelId: '123456789012345680', time: '20:00 WIB', frequency: 'Daily', content: '' });
  };

  const handleDeleteSchedule = async (id) => {
    const updated = (botSettings.scheduledMessages || []).filter(s => s.id !== id);
    await updateBotConfig({ scheduledMessages: updated });
    showNotification('✦ Jadwal pesan berhasil dihapus.');
  };

  const handleAddRelay = async (e) => {
    e.preventDefault();
    if (!newRelay.name) return;
    const item = {
      id: `rel-${Date.now()}`,
      ...newRelay,
      enabled: true
    };
    const updated = [...(botSettings.relays || []), item];
    await updateBotConfig({ relays: updated });
    showNotification('✦ Relay saluran baru berhasil diaktifkan!');
    setNewRelay({ name: '', fromChannelId: '123456789012345678', toChannelId: '123456789012345683', prefix: '[RELAY]' });
  };

  const handleDeleteRelay = async (id) => {
    const updated = (botSettings.relays || []).filter(r => r.id !== id);
    await updateBotConfig({ relays: updated });
    showNotification('✦ Relay saluran berhasil dihapus.');
  };

  const handlePromoteSubmit = async (e) => {
    e.preventDefault();
    if (!promotionForm.memberName) return;
    await recordPromotion({
      ...promotionForm,
      promotedBy: currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Admin (Primordial)'
    });
    showNotification(`✦ Kenaikan pangkat ${promotionForm.memberName} berhasil diterbitkan dan disiarkan ke Discord!`);
    setPromotionForm({ memberName: '', memberId: '', oldRole: 'Astral Wanderer', newRole: 'Titan', note: '' });
  };

  // Welcome & Goodbye automated dispatch states & toggle handlers
  const isWelcomeActive = botSettings.welcomeEnabled !== false;
  const isWelcomeBotActive = Boolean(botSettings.welcomeBotEnabled);
  const isGoodbyeActive = botSettings.goodbyeEnabled !== false;
  const isGoodbyeBotActive = Boolean(botSettings.goodbyeBotEnabled);

  const handleToggleWelcome = async () => {
    const nextVal = !isWelcomeActive;
    await updateBotConfig({ welcomeEnabled: nextVal });
    showNotification(
      nextVal
        ? '✦ Pengiriman Welcome Message untuk USER DIAKTIFKAN!'
        : '✦ Pengiriman Welcome Message untuk USER DINONAKTIFKAN!'
    );
  };

  const handleToggleWelcomeBot = async () => {
    const nextVal = !isWelcomeBotActive;
    await updateBotConfig({ welcomeBotEnabled: nextVal });
    showNotification(
      nextVal
        ? '✦ Pengiriman Welcome Message untuk akun BOT DIAKTIFKAN! Bot yang join akan disambut.'
        : '✦ Pengiriman Welcome Message untuk akun BOT DINONAKTIFKAN! Hanya user manusia yang akan disambut.'
    );
  };

  const handleToggleGoodbyeBot = async () => {
    const nextVal = !isGoodbyeBotActive;
    await updateBotConfig({ goodbyeBotEnabled: nextVal });
    showNotification(
      nextVal
        ? '✦ Pengiriman Goodbye Message untuk akun BOT DIAKTIFKAN! Bot yang keluar/kick akan diberi kartu perpisahan.'
        : '✦ Pengiriman Goodbye Message untuk akun BOT DINONAKTIFKAN! Akun bot yang keluar akan diabaikan.'
    );
  };

  const handleToggleGoodbye = async () => {
    const nextVal = !isGoodbyeActive;
    await updateBotConfig({ goodbyeEnabled: nextVal });
    showNotification(
      nextVal
        ? '✦ Pengiriman Goodbye Message untuk USER DIAKTIFKAN! User keluar akan diberi kartu perpisahan.'
        : '✦ Pengiriman Goodbye Message untuk USER DINONAKTIFKAN! User keluar tidak akan diberi kartu perpisahan.'
    );
  };

  return (
    <div style={{ minHeight: '92vh', paddingBottom: '6rem' }}>
      {/* 1. Luxurious Floating Admin Header Bar */}
      <div className="admin-header-bar-outer" style={{
        padding: '1.25rem 1.85rem 0',
        position: 'sticky',
        top: 0,
        zIndex: 55
      }}>
        <div className="admin-header-bar-inner" style={{
          maxWidth: '1420px',
          margin: '0 auto',
          background: 'linear-gradient(135deg, rgba(8, 16, 40, 0.88) 0%, rgba(4, 8, 22, 0.94) 100%)',
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
          border: '1px solid var(--cosmic-border-mid)',
          borderRadius: 'var(--radius-2xl)',
          padding: '0.85rem 1.75rem',
          boxShadow: '0 12px 35px -5px rgba(0, 0, 0, 0.8), 0 0 25px -4px var(--cosmic-cyan-glow), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          {/* Left Brand Sigil */}
          <div className="admin-header-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.displayName || 'Admin'}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--cosmic-gold)',
                  boxShadow: '0 0 16px var(--cosmic-gold-glow)',
                  flexShrink: 0
                }}
              />
            ) : (
              <div className="brand-sigil" style={{ width: '38px', height: '38px', fontSize: '1.15rem' }}>✦</div>
            )}
            <div>
              <div className="font-serif" style={{ fontSize: '1.15rem', color: '#fff', fontWeight: 800, letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>ASTRAL CONTROL NEXUS</span>
                <Sparkles size={13} color="var(--cosmic-gold-bright)" />
              </div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-gold)' }}>
                SANCTUM OTORISASI //{' '}
                <span style={{ color: '#fff' }}>
                  {currentUser?.isDiscordAuthenticated
                    ? `${currentUser.displayName} (Discord${currentUser.staffTier ? ` • ${currentUser.staffTier}` : ''})`
                    : (currentUser?.email || 'Primordial Sovereign')}
                </span>
              </div>
            </div>
          </div>

          {/* Right Status Indicators & Action Controls */}
          <div className="admin-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            {/* Live Firestore Sync Pill */}
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: syncStatus.mode === 'firestore_live' ? 'rgba(52, 211, 153, 0.14)' : 'rgba(56, 189, 248, 0.14)',
              border: `1px solid ${syncStatus.mode === 'firestore_live' ? 'rgba(52, 211, 153, 0.4)' : 'rgba(56, 189, 248, 0.4)'}`,
              color: syncStatus.mode === 'firestore_live' ? 'var(--cosmic-emerald)' : 'var(--cosmic-cyan-bright)',
              fontFamily: 'var(--cosmic-font-mono)',
              fontSize: '0.72rem',
              fontWeight: 600,
              boxShadow: syncStatus.mode === 'firestore_live' ? '0 0 14px rgba(52, 211, 153, 0.25)' : 'none'
            }}>
              <span className="telemetry-pulse" style={{ backgroundColor: syncStatus.mode === 'firestore_live' ? 'var(--cosmic-emerald)' : 'var(--cosmic-cyan)' }}></span>
              <span>{syncStatus.mode === 'firestore_live' ? 'FIRESTORE CLOUD TERSAMBUNG' : 'MODE DRAF LOKAL'}</span>
            </span>

            {/* Theme Toggle Pill */}
            <button
              type="button"
              onClick={toggleTheme}
              className="astral-btn astral-btn-ghost astral-btn-pill"
              style={{ padding: '0.45rem 0.95rem', fontSize: '0.74rem', gap: '0.4rem' }}
              title={isLight ? 'Ubah ke Mode Gelap' : 'Ubah ke Mode Terang'}
            >
              {isLight ? <Moon size={13} /> : <Sun size={13} color="var(--cosmic-gold-bright)" />}
              <span>{isLight ? 'DARK MODE' : 'LIGHT MODE'}</span>
            </button>

            {/* View Portal Public Site Pill */}
            <Link
              to="/"
              className="astral-btn astral-btn-ghost astral-btn-pill"
              style={{ padding: '0.45rem 1rem', fontSize: '0.74rem', gap: '0.4rem' }}
              title="Lihat Tampilan Website Publik"
            >
              <Compass size={13} />
              <span>LIHAT WEBSITE</span>
            </Link>

            {/* Logout Pill Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="astral-btn astral-btn-crimson astral-btn-pill"
              style={{ padding: '0.45rem 1.15rem', fontSize: '0.74rem', gap: '0.45rem' }}
            >
              <LogOut size={13} />
              <span>KELUAR</span>
            </button>
          </div>
        </div>
      </div>

      {/* Floating Notification Toast */}
      {notification && (
        <div className="cosmic-notification-toast" style={{
          position: 'fixed',
          top: '90px',
          right: '30px',
          zIndex: 999,
          background: 'linear-gradient(135deg, rgba(20, 32, 68, 0.95) 0%, rgba(8, 16, 40, 0.98) 100%)',
          border: '1px solid var(--cosmic-gold)',
          borderRadius: 'var(--radius-pill)',
          color: 'var(--cosmic-gold-bright)',
          padding: '0.85rem 1.5rem',
          fontFamily: 'var(--cosmic-font-mono)',
          fontSize: '0.82rem',
          boxShadow: '0 12px 35px rgba(0,0,0,0.8), 0 0 25px var(--cosmic-gold-glow), inset 0 1px 1px rgba(255,255,255,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          backdropFilter: 'blur(20px)'
        }}>
          <CheckCircle2 size={18} color="var(--cosmic-gold-bright)" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Admin Content Container */}
      <div className="celestial-container admin-dashboard-container" style={{ padding: '2.5rem 1.85rem', maxWidth: '1420px' }}>
        {/* 2. Redesigned Navigation Tab Bar (Segmented Control Pills) */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div className="cosmic-tab-bar">
            {tabList.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`cosmic-tab-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div key={activeTab} className="cosmic-tab-panel">
        {/* ================================================================== */}
        {/* TAB 1: OVERVIEW & TELEMETRY                                        */}
        {/* ================================================================== */}
        {activeTab === 'overview' && (
          <div>
            <div style={{ marginBottom: '2rem' }}>
              <span className="cosmic-subtitle">✦ MASTER TELEMETRY OVERVIEW</span>
              <h2 className="cosmic-section-title">STATUS & DIAGNOSTIK KOSMIK</h2>
            </div>

            {/* 4 Large Rounded Metric Pods */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1.75rem',
              marginBottom: '2.5rem'
            }}>
              <div className="astral-frame">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)' }}>
                    WARGA DISCORD (REALTIME)
                  </div>
                  <span className="celestial-pill" style={{ fontSize: '0.65rem' }}>WARGA</span>
                </div>
                <div className="font-serif" style={{ fontSize: '2.4rem', color: '#fff', fontWeight: 800, textShadow: '0 0 18px rgba(255,255,255,0.3)' }}>
                  {discordMetrics.totalMembers}
                </div>
                <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-cyan-bright)', marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--cosmic-emerald)', boxShadow: '0 0 8px var(--cosmic-emerald)' }}></span>
                  <span>{discordMetrics.activeMembers} Sedang Online</span>
                </div>
              </div>

              <div className="astral-frame astral-frame-gold">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)' }}>
                    BOT DISCORD (REALTIME)
                  </div>
                  <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.65rem' }}>BOTS</span>
                </div>
                <div className="font-serif" style={{ fontSize: '2.4rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800, textShadow: '0 0 18px var(--cosmic-gold-glow)' }}>
                  {discordMetrics.totalBots}
                </div>
                <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-gold)', marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--cosmic-gold-bright)', boxShadow: '0 0 8px var(--cosmic-gold-glow)' }}></span>
                  <span>{discordMetrics.activeBots} Bot Aktif Online</span>
                </div>
              </div>

              <div className="astral-frame">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)' }}>
                    TOTAL DEWAN STAFF
                  </div>
                  <span className="celestial-pill celestial-pill-purple" style={{ fontSize: '0.65rem' }}>COUNCIL</span>
                </div>
                <div className="font-serif" style={{ fontSize: '2.4rem', color: '#f3e8ff', fontWeight: 800, textShadow: '0 0 18px var(--cosmic-purple-glow)' }}>
                  {discordMetrics.staffCount}
                </div>
                <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-purple)', marginTop: '0.65rem' }}>
                  Primordial, Titan, Olympus, Demigod, Godling
                </div>
              </div>

              <div className="astral-frame">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)' }}>
                    KONTEN TERDAFTAR DI DATABASE
                  </div>
                  <span className="celestial-pill celestial-pill-emerald" style={{ fontSize: '0.65rem' }}>CONTENT</span>
                </div>
                <div className="font-serif" style={{ fontSize: '2.4rem', color: 'var(--cosmic-emerald)', fontWeight: 800, textShadow: '0 0 18px rgba(52, 211, 153, 0.3)' }}>
                  {eventsList.length + galleryList.length + newsList.length}
                </div>
                <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-emerald)', marginTop: '0.65rem' }}>
                  {eventsList.filter(e => e.isCarousel).length + newsList.filter(n => n.isCarousel).length} Item di Carousel
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="astral-frame" style={{ borderRadius: 'var(--radius-2xl)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <Sparkles size={18} color="var(--cosmic-gold)" />
                <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700 }}>
                  Aksi Cepat Administrator
                </h3>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <button
                  type="button"
                  onClick={() => handleTabChange('analytics')}
                  className="astral-btn astral-btn-pill"
                >
                  <BarChart3 size={14} />
                  <span>Buka Grafik & Server Insights</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange('carousel')}
                  className="astral-btn astral-btn-gold astral-btn-pill"
                >
                  <Layers size={14} />
                  <span>Atur Carousel Booming</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingEvent({ title: '', tagline: '', date: '', time: '20:00 WIB', location: '', description: '', imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80', isCarousel: true, status: 'Upcoming', featuredBadge: 'Galactic Event' })}
                  className="astral-btn astral-btn-pill"
                >
                  <Plus size={14} />
                  <span>Tambah Acara Baru</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange('bot_editor')}
                  className="astral-btn astral-btn-ghost astral-btn-pill"
                >
                  <Bot size={14} />
                  <span>Kirim Broadcast ke Discord</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNews({ title: '', tag: 'MAKLUMAT RESMI', author: currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Admin', excerpt: '', content: '', imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80', isCarousel: true })}
                  className="astral-btn astral-btn-ghost astral-btn-pill"
                >
                  <Radio size={14} />
                  <span>Terbitkan Warta Baru</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 1B: REALTIME SERVER INSIGHTS & ANALYTICS CHARTS                */}
        {/* ================================================================== */}
        {activeTab === 'analytics' && <RealtimeAnalyticsPanel />}

        {/* ================================================================== */}
        {/* TAB 2: CAROUSEL CURATOR                                            */}
        {/* ================================================================== */}
        {activeTab === 'carousel' && (
          <div>
            <div style={{ marginBottom: '2rem' }}>
              <span className="cosmic-subtitle">✦ BOOMING SPOTLIGHT CURATOR</span>
              <h2 className="cosmic-section-title">PENGATURAN KONTEN CAROUSEL BERANDA</h2>
              <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.92rem', marginTop: '0.35rem' }}>
                Tentukan acara atau berita mana saja yang ingin ditampilkan secara prominen dalam carousel utama beranda.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
              {/* Events Carousel Toggle */}
              <div className="astral-frame">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', borderBottom: '1px solid var(--cosmic-border-dim)', paddingBottom: '0.75rem' }}>
                  <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff' }}>
                    Acara Galaksi (Events)
                  </h3>
                  <span className="celestial-pill" style={{ fontSize: '0.68rem' }}>
                    {eventsList.filter(e => e.isCarousel).length} Booming
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {eventsList.map((evt) => (
                    <div
                      key={evt.id}
                      style={{
                        background: 'linear-gradient(135deg, rgba(14, 26, 56, 0.7) 0%, rgba(6, 12, 30, 0.85) 100%)',
                        border: `1px solid ${evt.isCarousel ? 'var(--cosmic-gold)' : 'var(--cosmic-border-dim)'}`,
                        borderRadius: 'var(--radius-lg)',
                        padding: '1rem 1.25rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                        boxShadow: evt.isCarousel ? '0 0 16px var(--cosmic-gold-glow)' : 'none',
                        transition: 'all 0.25s ease'
                      }}
                    >
                      <div>
                        <div className="font-serif" style={{ fontSize: '1rem', color: '#fff', fontWeight: 700 }}>{evt.title}</div>
                        <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)', marginTop: '2px' }}>
                          {evt.date} • {evt.featuredBadge || 'Event'}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleEventCarousel(evt.id)}
                        className={`astral-btn astral-btn-pill ${evt.isCarousel ? 'astral-btn-gold' : 'astral-btn-ghost'}`}
                        style={{ padding: '0.4rem 0.95rem', fontSize: '0.72rem', whiteSpace: 'nowrap' }}
                      >
                        {evt.isCarousel ? '★ BOOMING AKTIF' : '☆ NONAKTIF'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* News Carousel Toggle */}
              <div className="astral-frame">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', borderBottom: '1px solid var(--cosmic-border-dim)', paddingBottom: '0.75rem' }}>
                  <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff' }}>
                    Warta & Pengumuman (News)
                  </h3>
                  <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.68rem' }}>
                    {newsList.filter(n => n.isCarousel && isWithinDays(n.timestamp || n.date, 30)).length} Booming
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {newsList.filter(n => isWithinDays(n.timestamp || n.date, 30)).map((news) => (
                    <div
                      key={news.id}
                      style={{
                        background: 'linear-gradient(135deg, rgba(14, 26, 56, 0.7) 0%, rgba(6, 12, 30, 0.85) 100%)',
                        border: `1px solid ${news.isCarousel ? 'var(--cosmic-gold)' : 'var(--cosmic-border-dim)'}`,
                        borderRadius: 'var(--radius-lg)',
                        padding: '1rem 1.25rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                        boxShadow: news.isCarousel ? '0 0 16px var(--cosmic-gold-glow)' : 'none',
                        transition: 'all 0.25s ease'
                      }}
                    >
                      <div>
                        <div className="font-serif" style={{ fontSize: '1rem', color: '#fff', fontWeight: 700 }}>{news.title}</div>
                        <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)', marginTop: '2px' }}>
                          {news.date} • {news.tag}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleNewsCarousel(news.id)}
                        className={`astral-btn astral-btn-pill ${news.isCarousel ? 'astral-btn-gold' : 'astral-btn-ghost'}`}
                        style={{ padding: '0.4rem 0.95rem', fontSize: '0.72rem', whiteSpace: 'nowrap' }}
                      >
                        {news.isCarousel ? '★ BOOMING AKTIF' : '☆ NONAKTIF'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 3: EVENTS CRUD                                                 */}
        {/* ================================================================== */}
        {activeTab === 'events' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="cosmic-subtitle">✦ EVENTS REPOSITORY</span>
                <h2 className="cosmic-section-title">MANAJEMEN ACARA GALAKSI</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingEvent({ title: '', tagline: '', date: '', time: '20:00 WIB', location: '', description: '', imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80', isCarousel: true, status: 'Upcoming', featuredBadge: 'Galactic Event' })}
                className="astral-btn astral-btn-gold astral-btn-pill"
              >
                <Plus size={15} />
                <span>TAMBAH ACARA BARU</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.75rem' }}>
              {eventsList.map((evt) => (
                <div key={evt.id} className="astral-frame" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{
                      height: '160px',
                      backgroundImage: `url(${evt.imageUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      marginBottom: '1rem',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--cosmic-border-dim)',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
                    }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                      <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold)' }}>
                        {evt.date} • {evt.time}
                      </span>
                      <span className="celestial-pill" style={{ fontSize: '0.65rem' }}>
                        {evt.featuredBadge || 'Event'}
                      </span>
                    </div>
                    <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', margin: '0.2rem 0 0.5rem', fontWeight: 700 }}>
                      {evt.title}
                    </h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--cosmic-text-dim)', marginBottom: '1.25rem', lineHeight: '1.55' }}>
                      {evt.description?.slice(0, 110)}...
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--cosmic-border-dim)', paddingTop: '1rem' }}>
                    <span className="celestial-pill" style={{ fontSize: '0.68rem', borderColor: evt.isCarousel ? 'var(--cosmic-gold)' : 'var(--cosmic-border-dim)' }}>
                      {evt.isCarousel ? '★ CAROUSEL ON' : '☆ OFF'}
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => setEditingEvent(evt)}
                        className="astral-btn astral-btn-ghost astral-btn-pill"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem' }}
                      >
                        <Edit3 size={13} />
                        <span>EDIT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Hapus acara "${evt.title}"?`)) deleteEvent(evt.id);
                        }}
                        className="astral-btn astral-btn-crimson astral-btn-pill"
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.72rem' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 4: AGENDA CRUD                                                 */}
        {/* ================================================================== */}
        {activeTab === 'agenda' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="cosmic-subtitle">✦ TIMETABLE REPOSITORY</span>
                <h2 className="cosmic-section-title">MANAJEMEN AGENDA & JADWAL RUTIN</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingAgenda({ day: 'Setiap Senin', title: '', time: '20:00 WIB', host: 'Demigod Herald', sector: '✦-pengumuman-semesta', description: '' })}
                className="astral-btn astral-btn-gold astral-btn-pill"
              >
                <Plus size={15} />
                <span>TAMBAH AGENDA BARU</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {agendaList.map((agd) => (
                <div key={agd.id} className="astral-frame" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
                  <div style={{ flex: 1, minWidth: 'min(240px, 100%)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
                      <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.68rem' }}>
                        {agd.day}
                      </span>
                      <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)' }}>
                        {agd.time}
                      </span>
                    </div>
                    <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', margin: '0.2rem 0', fontWeight: 700 }}>
                      {agd.title}
                    </h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--cosmic-text-dim)', marginBottom: '0.5rem' }}>
                      {agd.description}
                    </p>
                    <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-muted)' }}>
                      Tuan Rumah: <strong style={{ color: 'var(--cosmic-silver)' }}>{agd.host}</strong> | Sektor: <span style={{ color: 'var(--cosmic-cyan)' }}>{agd.sector}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.65rem' }}>
                    <button
                      type="button"
                      onClick={() => setEditingAgenda(agd)}
                      className="astral-btn astral-btn-ghost astral-btn-pill"
                      style={{ padding: '0.45rem 0.95rem', fontSize: '0.75rem' }}
                    >
                      <Edit3 size={13} />
                      <span>EDIT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Hapus agenda "${agd.title}"?`)) deleteAgendaItem(agd.id);
                      }}
                      className="astral-btn astral-btn-crimson astral-btn-pill"
                      style={{ padding: '0.45rem 0.85rem', fontSize: '0.75rem' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 5: GALLERY CRUD                                                */}
        {/* ================================================================== */}
        {activeTab === 'gallery' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="cosmic-subtitle">✦ ARTWORK ARCHIVE</span>
                <h2 className="cosmic-section-title">MANAJEMEN GALERI ASTRAL</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingGallery({ title: '', author: currentUser?.displayName || 'Arsiparis', category: 'Astral Art', imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80', description: '' })}
                className="astral-btn astral-btn-gold astral-btn-pill"
              >
                <Plus size={15} />
                <span>TAMBAH KARYA / GAMBAR</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.75rem' }}>
              {galleryList.map((gal) => (
                <div key={gal.id} className="astral-frame" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{
                      height: '175px',
                      backgroundImage: `url(${gal.imageUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      marginBottom: '1rem',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--cosmic-border-dim)',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
                    }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="celestial-pill" style={{ fontSize: '0.66rem' }}>{gal.category}</span>
                      <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>Karya: {gal.author}</span>
                    </div>
                    <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', margin: '0.35rem 0 0.5rem', fontWeight: 700 }}>{gal.title}</h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--cosmic-text-dim)', marginBottom: '1.25rem', lineHeight: '1.55' }}>{gal.description}</p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', borderTop: '1px solid var(--cosmic-border-dim)', paddingTop: '0.85rem' }}>
                    <button
                      type="button"
                      onClick={() => setEditingGallery(gal)}
                      className="astral-btn astral-btn-ghost astral-btn-pill"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem' }}
                    >
                      <Edit3 size={13} />
                      <span>EDIT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Hapus karya "${gal.title}"?`)) deleteGalleryItem(gal.id);
                      }}
                      className="astral-btn astral-btn-crimson astral-btn-pill"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.72rem' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 5B: GAME REALMS & SERVER MINECRAFT                             */}
        {/* ================================================================== */}
        {activeTab === 'games' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="cosmic-subtitle">✦ REALMS & OFFICIAL DISCORD FEEDS</span>
                <h2 className="cosmic-section-title">KELOLA GAME REALMS & SERVER MINECRAFT</h2>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={async () => {
                    await dispatchDiscordAction('SYNC_GAME_FEEDS', {});
                    showNotification('✦ Permintaan sinkronisasi feed Discord Official dikirim ke Bot!');
                  }}
                  className="astral-btn astral-btn-pill"
                  style={{ fontSize: '0.76rem' }}
                >
                  <RefreshCw size={14} />
                  <span>SINKRONKAN FEED DISCORD</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditingGame({
                      id: '',
                      isNew: true,
                      name: '',
                      genre: 'Action RPG',
                      version: 'Latest Version',
                      status: 'ACTIVE',
                      serverIp: 'Asia Server',
                      bannerUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80',
                      description: '',
                      featuresText: 'Official Updates, Community Co-op',
                      discordChannelId: '',
                      discordChannelName: ''
                    })
                  }
                  className="astral-btn astral-btn-gold astral-btn-pill"
                >
                  <Plus size={15} />
                  <span>TAMBAH GAME REALM</span>
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '1.75rem' }}>
              {gamesList.map((game) => {
                const isMinecraft = game.id === 'minecraft';
                const syncedCount = (gameFeeds || []).filter((f) => f.gameId === game.id).length;

                return (
                  <div
                    key={game.id}
                    className={`astral-frame ${isMinecraft ? 'astral-frame-gold' : ''}`}
                    style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '1.35rem' }}
                  >
                    <div>
                      <div
                        style={{
                          height: '150px',
                          backgroundImage: `url(${game.bannerUrl})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          borderRadius: 'var(--radius-lg)',
                          border: '1px solid var(--cosmic-border-dim)',
                          marginBottom: '1rem',
                          position: 'relative',
                          overflow: 'hidden'
                        }}
                      >
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(2,5,14,0.92) 100%)' }} />
                        <span
                          className={`celestial-pill ${isMinecraft ? 'celestial-pill-gold' : 'celestial-pill-emerald'}`}
                          style={{ position: 'absolute', top: '0.65rem', right: '0.65rem', fontSize: '0.64rem' }}
                        >
                          {isMinecraft ? 'KHUSUS MINECRAFT SERVER' : `${syncedCount} FEED TERSINKRON`}
                        </span>
                      </div>

                      <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-cyan-bright)', marginBottom: '0.25rem' }}>
                        ID: {game.id} • {game.genre}
                      </div>
                      <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 800, marginBottom: '0.5rem' }}>
                        {game.name}
                      </h3>

                      {isMinecraft ? (
                        <div
                          className="font-mono"
                          style={{
                            fontSize: '0.76rem',
                            color: 'var(--cosmic-silver)',
                            background: 'rgba(8, 16, 40, 0.7)',
                            border: '1px solid var(--cosmic-border-gold)',
                            borderRadius: 'var(--radius-md)',
                            padding: '0.75rem',
                            marginBottom: '1rem',
                            lineHeight: 1.65
                          }}
                        >
                          <div>Java IP: <strong style={{ color: 'var(--cosmic-gold-bright)' }}>{game.serverIp}</strong> (Port: {game.port || '25565'})</div>
                          <div>Bedrock: <strong style={{ color: 'var(--cosmic-cyan-bright)' }}>{game.bedrockIp || game.serverIp}</strong> (Port: {game.bedrockPort || '19132'})</div>
                          <div>Versi: <strong style={{ color: '#fff' }}>{game.version}</strong></div>
                          <div>
                            Channel Info Official:{' '}
                            <strong style={{ color: game.discordChannelId ? 'var(--cosmic-emerald)' : 'var(--cosmic-crimson)' }}>
                              {game.discordChannelId
                                ? `#${game.discordChannelName || game.discordChannel || game.discordChannelId}`
                                : 'Belum dihubungkan'}
                            </strong>
                          </div>
                        </div>
                      ) : (
                        <div
                          className="font-mono"
                          style={{
                            fontSize: '0.74rem',
                            color: 'var(--cosmic-silver)',
                            background: 'rgba(8, 16, 40, 0.7)',
                            border: '1px solid var(--cosmic-border-dim)',
                            borderRadius: 'var(--radius-md)',
                            padding: '0.75rem',
                            marginBottom: '1rem',
                            lineHeight: 1.6
                          }}
                        >
                          <div>
                            Channel Feed Official:{' '}
                            <strong style={{ color: game.discordChannelId ? 'var(--cosmic-emerald)' : 'var(--cosmic-crimson)' }}>
                              {game.discordChannelId
                                ? `#${game.discordChannelName || game.discordChannel || game.discordChannelId}`
                                : 'Belum dihubungkan'}
                            </strong>
                          </div>
                          <div style={{ color: 'var(--cosmic-text-muted)', marginTop: '0.2rem' }}>
                            Rute: /games/official-news/{game.id}
                          </div>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--cosmic-border-dim)', paddingTop: '0.85rem', gap: '0.5rem' }}>
                      <Link
                        to={isMinecraft ? '/games/minecraft' : `/games/official-news/${encodeURIComponent(game.id)}`}
                        className="font-mono"
                        style={{ fontSize: '0.72rem', color: 'var(--cosmic-cyan-bright)', textDecoration: 'none' }}
                      >
                        LIHAT PAGE ↗
                      </Link>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingGame({
                              ...game,
                              isNew: false,
                              featuresText: Array.isArray(game.features) ? game.features.join(', ') : '',
                              rulesText: Array.isArray(game.rules) ? game.rules.join('\n') : (game.rules || '')
                            })
                          }
                          className="astral-btn astral-btn-ghost astral-btn-pill"
                          style={{ padding: '0.35rem 0.85rem', fontSize: '0.72rem' }}
                        >
                          <Edit3 size={13} />
                          <span>{isMinecraft ? 'EDIT SERVER MC' : 'ATUR CHANNEL / EDIT'}</span>
                        </button>
                        {!isMinecraft && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Hapus game realm "${game.name}"?`)) deleteGame(game.id);
                            }}
                            className="astral-btn astral-btn-crimson astral-btn-pill"
                            style={{ padding: '0.35rem 0.65rem', fontSize: '0.72rem' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 6: STAFF CRUD & EDIT BIO                                       */}
        {/* ================================================================== */}
        {activeTab === 'staff' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="cosmic-subtitle">✦ PANTHEON ROSTER</span>
                <h2 className="cosmic-section-title">MANAJEMEN DEWAN STAFF & EDIT BIO</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingStaff({ name: '', tier: 'Titan', subRole: '', roleTitle: '', responsibility: '', bio: '', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', discordTag: 'User#0000', hasGodRole: true, sigil: '✦' })}
                className="astral-btn astral-btn-gold astral-btn-pill"
              >
                <Plus size={15} />
                <span>TAMBAH STAFF BARU</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '1.75rem' }}>
              {staffList.map((stf) => {
                const tierUpper = (stf.tier || '').toUpperCase();
                const isPrimordial = tierUpper === 'PRIMORDIAL';
                const isTitan = tierUpper === 'TITAN';
                const isOlympus = tierUpper === 'OLYMPUS' || tierUpper === 'OLIMPUS' || tierUpper === 'HONORARY' || tierUpper === 'HONORARY CADRE';
                const isGodling = tierUpper === 'GODLING' || tierUpper === 'TRIAL STAFF';
                const displayTier = isOlympus
                  ? 'Olympus (Guardian)'
                  : isGodling
                  ? 'Godling (Trial Staff)'
                  : stf.tier;
                const pillClass = isPrimordial
                  ? 'celestial-pill-gold'
                  : isTitan
                  ? 'celestial-pill-crimson'
                  : isOlympus
                  ? ''
                  : isGodling
                  ? 'celestial-pill-emerald'
                  : 'celestial-pill-purple';
                const accentColor = isPrimordial
                  ? 'var(--cosmic-gold)'
                  : isTitan
                  ? '#f87171'
                  : isOlympus
                  ? '#38bdf8'
                  : isGodling
                  ? 'var(--cosmic-emerald)'
                  : 'var(--cosmic-purple)';
                const accentGlow = isPrimordial
                  ? 'var(--cosmic-gold-glow)'
                  : isTitan
                  ? 'rgba(248, 113, 113, 0.45)'
                  : isOlympus
                  ? 'rgba(56, 189, 248, 0.45)'
                  : isGodling
                  ? 'rgba(52, 211, 153, 0.45)'
                  : 'var(--cosmic-purple-glow)';

                return (
                <div key={stf.id} className="astral-frame" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.15rem' }}>
                      <img
                        src={stf.avatarUrl}
                        alt={stf.name}
                        style={{
                          width: '68px',
                          height: '68px',
                          borderRadius: 'var(--radius-pill)',
                          objectFit: 'cover',
                          border: `2px solid ${accentColor}`,
                          boxShadow: `0 0 16px ${accentGlow}`
                        }}
                      />
                      <div>
                        <span className={`celestial-pill ${pillClass}`} style={{ fontSize: '0.66rem', marginBottom: '4px' }}>
                          {displayTier} {stf.subRole && stf.subRole !== stf.roleTitle ? `// ${stf.subRole}` : ''}
                        </span>
                        <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 800 }}>{stf.name}</h3>
                      </div>
                    </div>

                    <div style={{
                      fontSize: '0.84rem',
                      color: 'var(--cosmic-silver)',
                      fontStyle: 'italic',
                      marginBottom: '0.85rem',
                      background: 'rgba(8, 16, 40, 0.45)',
                      padding: '0.65rem 0.95rem',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: `3px solid ${accentColor}`
                    }}>
                      &ldquo;{stf.bio}&rdquo;
                    </div>

                    <div style={{ fontSize: '0.82rem', color: 'var(--cosmic-text-dim)', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                      <strong style={{ color: '#fff' }}>Tanggung Jawab:</strong> {stf.responsibility}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--cosmic-border-dim)', paddingTop: '0.85rem' }}>
                    <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)' }}>{stf.discordTag}</span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => setEditingStaff({ ...stf, tier: isOlympus ? 'Olympus' : stf.tier })}
                        className="astral-btn astral-btn-ghost astral-btn-pill"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem' }}
                      >
                        <Edit3 size={13} />
                        <span>EDIT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Hapus personel staff "${stf.name}"?`)) deleteStaffMember(stf.id);
                        }}
                        className="astral-btn astral-btn-crimson astral-btn-pill"
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.72rem' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 7: NEWS CRUD                                                   */}
        {/* ================================================================== */}
        {activeTab === 'news' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="cosmic-subtitle">✦ BROADCAST ARCHIVE</span>
                <h2 className="cosmic-section-title">MANAJEMEN WARTA & PENGUMUMAN RESMI</h2>
                <div style={{ fontSize: '0.84rem', color: 'var(--cosmic-text-dim)', marginTop: '0.35rem' }}>
                  Menampilkan warta aktif dalam rentang <strong>{newsTimeFilter === '7d' ? '7 Hari Terakhir' : '30 Hari Terakhir'}</strong> ({filteredAdminNews.length} terbitan)
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                {/* 7hr / 30hr Filter Bar */}
                <div className="cosmic-tab-bar" style={{ padding: '0.25rem 0.35rem' }}>
                  <button
                    type="button"
                    onClick={() => setNewsTimeFilter('30d')}
                    className={`cosmic-tab-item ${newsTimeFilter === '30d' ? 'active' : ''}`}
                    style={{ padding: '0.35rem 0.85rem', fontSize: '0.74rem' }}
                  >
                    30 HARI TERAKHIR
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewsTimeFilter('7d')}
                    className={`cosmic-tab-item ${newsTimeFilter === '7d' ? 'active' : ''}`}
                    style={{ padding: '0.35rem 0.85rem', fontSize: '0.74rem' }}
                  >
                    7 HARI TERAKHIR
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingNews({ title: '', tag: 'MAKLUMAT RESMI', author: currentUser?.displayName || 'Admin Amphoreus', excerpt: '', content: '', imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80', isCarousel: true })}
                  className="astral-btn astral-btn-gold astral-btn-pill"
                >
                  <Plus size={15} />
                  <span>TERBITKAN WARTA BARU</span>
                </button>
              </div>
            </div>

            {filteredAdminNews.length === 0 && (
              <div className="astral-frame" style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)' }}>
                ✦ TIDAK ADA WARTA DALAM {newsTimeFilter === '7d' ? '7' : '30'} HARI TERAKHIR ✦
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {filteredAdminNews.map((news) => (
                <div key={news.id} className="astral-frame" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
                  <div style={{ flex: 1, minWidth: 'min(240px, 100%)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
                      <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.68rem' }}>{news.tag}</span>
                      <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)' }}>{news.date} • Oleh {news.author}</span>
                      {news.isCarousel && (
                        <span className="celestial-pill" style={{ fontSize: '0.64rem', borderColor: 'var(--cosmic-gold)', color: 'var(--cosmic-gold-bright)' }}>
                          ★ BOOMING
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif" style={{ fontSize: '1.3rem', color: '#fff', margin: '0.2rem 0', fontWeight: 700 }}>{news.title}</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--cosmic-text-dim)' }}>{news.excerpt || news.content?.slice(0, 130)}...</p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.65rem' }}>
                    <button
                      type="button"
                      onClick={() => setEditingNews(news)}
                      className="astral-btn astral-btn-ghost astral-btn-pill"
                      style={{ padding: '0.45rem 0.95rem', fontSize: '0.75rem' }}
                    >
                      <Edit3 size={13} />
                      <span>EDIT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Hapus warta "${news.title}"?`)) deleteNewsItem(news.id);
                      }}
                      className="astral-btn astral-btn-crimson astral-btn-pill"
                      style={{ padding: '0.45rem 0.85rem', fontSize: '0.75rem' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 8: SERVER PROFILE & LORE                                       */}
        {/* ================================================================== */}
        {activeTab === 'profile' && (
          <div className="astral-frame" style={{ maxWidth: '860px', margin: '0 auto', borderRadius: 'var(--radius-2xl)' }}>
            <div style={{ marginBottom: '2rem', borderBottom: '1px solid var(--cosmic-border-dim)', paddingBottom: '1rem' }}>
              <span className="cosmic-subtitle">✦ SERVER IDENTITY & LORE CODEX</span>
              <h2 className="cosmic-section-title" style={{ fontSize: '1.8rem' }}>PENGATURAN PROFIL & LORE SERVER</h2>
            </div>

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
              <div>
                <label className="cosmic-label">Nama Komunitas Semesta</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div>
                  <label className="cosmic-label">Tahun Berdiri (Est.)</label>
                  <input
                    type="text"
                    className="cosmic-input"
                    value={profileForm.est}
                    onChange={(e) => setProfileForm({ ...profileForm, est: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="cosmic-label">Tema Utama Semesta</label>
                  <input
                    type="text"
                    className="cosmic-input"
                    value={profileForm.theme}
                    onChange={(e) => setProfileForm({ ...profileForm, theme: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="cosmic-label">Tagline Semesta</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={profileForm.tagline}
                  onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="cosmic-label">Narasi & Lore Lengkap Server</label>
                <textarea
                  className="cosmic-textarea"
                  rows={5}
                  value={profileForm.lore}
                  onChange={(e) => setProfileForm({ ...profileForm, lore: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="cosmic-label">URL Eksternal Gambar Hero (Unsplash / CDN)</label>
                <input
                  type="url"
                  className="cosmic-input"
                  value={profileForm.heroImageUrl}
                  onChange={(e) => setProfileForm({ ...profileForm, heroImageUrl: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="cosmic-label">Koordinat Astrolabe Kosmik</label>
                <input
                  type="text"
                  className="cosmic-input font-mono"
                  value={profileForm.astrolabeCoordinate}
                  onChange={(e) => setProfileForm({ ...profileForm, astrolabeCoordinate: e.target.value })}
                />
              </div>

              <div>
                <label className="cosmic-label">Tautan Undangan Discord Server</label>
                <input
                  type="url"
                  className="cosmic-input font-mono"
                  value={profileForm.discordInviteUrl}
                  onChange={(e) => setProfileForm({ ...profileForm, discordInviteUrl: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="astral-btn astral-btn-gold astral-btn-pill" style={{ marginTop: '1rem', padding: '0.9rem' }}>
                <Sparkles size={16} />
                <span>SIMPAN PERUBAHAN KE FIRESTORE & DRAF LOKAL</span>
              </button>
            </form>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 9: DISCORD BOT EDITOR & COMMAND CENTER                         */}
        {/* ================================================================== */}
        {activeTab === 'bot_editor' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            <div style={{ borderBottom: '1px solid var(--cosmic-border-dim)', paddingBottom: '1.25rem' }}>
              <span className="cosmic-subtitle">✦ DISCORD SENTINEL BOT MASTER EDITOR</span>
              <h2 className="cosmic-section-title">KONSOL KENDALI & EDITOR BOT DISCORD</h2>
              <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.92rem', marginTop: '0.35rem' }}>
                Kelola konfigurasi bot, presence & status realtime, saluran welcome & goodbye, kartu sambutan & perpisahan, pesan terjadwal, relay antar saluran, siaran pengumuman dua arah, dan pengumuman kenaikan pangkat langsung dari dashboard.
              </p>
            </div>

            {/* Sub-Section 1: Realtime Bot & Discord Status */}
            <div className="astral-frame">
              <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '1.25rem' }}>
                Status & Telemetri Bot Terkini
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                <div style={{ background: 'rgba(10, 18, 44, 0.7)', padding: '1.2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--cosmic-border-dim)' }}>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>CLIENT ID BOT</div>
                  <div className="font-mono" style={{ fontSize: '0.84rem', color: 'var(--cosmic-cyan-bright)', wordBreak: 'break-all', marginTop: '0.25rem' }}>{botSettings.clientId}</div>
                </div>

                <div style={{ background: 'rgba(8, 24, 20, 0.7)', padding: '1.2rem', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>STATUS SISTEM</div>
                  <div className="font-mono" style={{ fontSize: '0.84rem', color: 'var(--cosmic-emerald)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="telemetry-pulse"></span>
                    <span>ONLINE & LISTENING</span>
                  </div>
                </div>

                <div style={{ background: 'rgba(10, 18, 44, 0.7)', padding: '1.2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--cosmic-border-dim)' }}>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>SALURAN TERDATA</div>
                  <div className="font-serif" style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 800, marginTop: '0.2rem' }}>{discordMetrics.channels?.length || 6} Sektor</div>
                </div>

                <div style={{ background: 'rgba(28, 22, 10, 0.7)', padding: '1.2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--cosmic-border-gold)' }}>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>DEWAN STAFF AKTIF</div>
                  <div className="font-serif" style={{ fontSize: '1.5rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800, marginTop: '0.2rem' }}>{discordMetrics.staffCount} Akun</div>
                </div>
              </div>
            </div>

            {/* Sub-Section 1B: Realtime Discord Bot Presence Editor */}
            <div className="astral-frame">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div>
                  <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff' }}>
                    Editor Presence &amp; Status Bot Discord (Realtime)
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--cosmic-text-dim)', marginTop: '0.25rem' }}>
                    Ubah status online, aktivitas, variabel dinamis, atau rotasi multi-status bot secara instan tanpa restart bot.
                  </p>
                </div>
                <span className="celestial-pill celestial-pill-cyan" style={{ fontSize: '0.68rem' }}>
                  ✦ SYNC OTOMATIS REALTIME
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                {/* Presence Controls */}
                <div>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="cosmic-label">Status Kehadiran Bot</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.55rem' }}>
                      {[
                        { id: 'online', label: 'Online', dot: '#23a55a' },
                        { id: 'idle', label: 'Idle', dot: '#f0b232' },
                        { id: 'dnd', label: 'Do Not Disturb', dot: '#f23f43' },
                        { id: 'invisible', label: 'Invisible', dot: '#80848e' }
                      ].map((st) => {
                        const isSelected = (botSettings.presenceStatus || 'online') === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => updateBotConfig({ presenceStatus: st.id })}
                            className={`astral-btn astral-btn-pill ${isSelected ? 'astral-btn-gold' : 'astral-btn-ghost'}`}
                            style={{ padding: '0.5rem 0.85rem', fontSize: '0.74rem', justifyContent: 'center' }}
                          >
                            <span
                              style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: st.dot,
                                boxShadow: `0 0 8px ${st.dot}`,
                                flexShrink: 0
                              }}
                            />
                            <span>{st.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'minmax(130px, 0.45fr) 1fr', gap: '0.85rem', marginBottom: '1rem' }}>
                    <div>
                      <label className="cosmic-label">Jenis Aktivitas</label>
                      <select
                        className="cosmic-select font-mono"
                        value={botSettings.presenceType || 'Watching'}
                        onChange={(e) => updateBotConfig({ presenceType: e.target.value })}
                      >
                        <option value="Watching">Watching</option>
                        <option value="Playing">Playing</option>
                        <option value="Listening">Listening</option>
                        <option value="Competing">Competing</option>
                        <option value="Streaming">Streaming</option>
                        <option value="Custom">Custom Status</option>
                      </select>
                    </div>
                    <div>
                      <label className="cosmic-label">Teks Aktivitas Utama</label>
                      <input
                        type="text"
                        className="cosmic-input"
                        maxLength={128}
                        value={botSettings.presenceText ?? 'Amphoreus Universe • {members} Warga'}
                        onChange={(e) => updateBotConfig({ presenceText: e.target.value })}
                        placeholder="Amphoreus Universe • {members} Warga"
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.1rem' }}>
                    <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-text-muted)', marginBottom: '0.45rem' }}>
                      Sisipkan variabel realtime:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {['{members}', '{online}', '{server}', '{channels}'].map((token) => (
                        <button
                          key={token}
                          type="button"
                          onClick={() => {
                            const cur = botSettings.presenceText || '';
                            updateBotConfig({ presenceText: `${cur}${cur ? ' ' : ''}${token}` });
                          }}
                          className="celestial-pill"
                          style={{ cursor: 'pointer', fontSize: '0.68rem', padding: '0.24rem 0.65rem' }}
                        >
                          + {token}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(botSettings.presenceType || 'Watching') === 'Streaming' && (
                    <div style={{ marginBottom: '1.1rem' }}>
                      <label className="cosmic-label">URL Streaming (Twitch / YouTube)</label>
                      <input
                        type="url"
                        className="cosmic-input font-mono"
                        value={botSettings.presenceStreamUrl || ''}
                        onChange={(e) => updateBotConfig({ presenceStreamUrl: e.target.value })}
                        placeholder="https://twitch.tv/amphoreus atau https://youtube.com/watch?v=..."
                      />
                    </div>
                  )}

                  {/* Multi-Status Auto Rotation */}
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-lg)',
                      background: 'rgba(8, 16, 40, 0.72)',
                      border: '1px solid var(--cosmic-border-dim)',
                      marginBottom: '1.1rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.85rem' }}>
                      <div>
                        <div className="font-mono" style={{ fontSize: '0.74rem', color: '#fff', fontWeight: 700 }}>
                          ROTASI MULTI-PRESENCE OTOMATIS
                        </div>
                        <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--cosmic-text-muted)' }}>
                          Berganti otomatis antar beberapa teks status secara berkala
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateBotConfig({ presenceRotationEnabled: !botSettings.presenceRotationEnabled })}
                        className={`astral-btn astral-btn-pill ${botSettings.presenceRotationEnabled ? 'astral-btn-gold' : 'astral-btn-ghost'}`}
                        style={{ padding: '0.38rem 0.9rem', fontSize: '0.7rem' }}
                      >
                        {botSettings.presenceRotationEnabled ? 'ROTASI AKTIF ✓' : 'ROTASI NONAKTIF'}
                      </button>
                    </div>

                    {botSettings.presenceRotationEnabled && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div>
                          <label className="cosmic-label">Interval Pergantian</label>
                          <select
                            className="cosmic-select font-mono"
                            value={botSettings.presenceRotationIntervalSec || 30}
                            onChange={(e) => updateBotConfig({ presenceRotationIntervalSec: Number(e.target.value) })}
                          >
                            <option value={15}>Setiap 15 detik</option>
                            <option value={30}>Setiap 30 detik</option>
                            <option value={60}>Setiap 60 detik (1 menit)</option>
                            <option value={120}>Setiap 120 detik (2 menit)</option>
                          </select>
                        </div>

                        {(botSettings.presenceRotationList || []).length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                            {(botSettings.presenceRotationList || []).map((item, idx) => (
                              <div
                                key={`${item.type}-${idx}`}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '0.5rem',
                                  padding: '0.5rem 0.7rem',
                                  borderRadius: 'var(--radius-md)',
                                  background: 'rgba(15, 25, 58, 0.85)',
                                  border: '1px solid rgba(148, 163, 184, 0.18)'
                                }}
                              >
                                <div className="font-mono" style={{ fontSize: '0.72rem', color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  <span style={{ color: 'var(--cosmic-cyan-bright)', fontWeight: 700 }}>[{item.type}]</span> {item.text}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = (botSettings.presenceRotationList || []).filter((_, i) => i !== idx);
                                    updateBotConfig({ presenceRotationList: next });
                                  }}
                                  className="astral-btn astral-btn-danger"
                                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.68rem', flexShrink: 0 }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '115px 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
                          <select
                            className="cosmic-select font-mono"
                            style={{ fontSize: '0.74rem' }}
                            value={newPresenceItem.type}
                            onChange={(e) => setNewPresenceItem({ ...newPresenceItem, type: e.target.value })}
                          >
                            <option value="Watching">Watching</option>
                            <option value="Playing">Playing</option>
                            <option value="Listening">Listening</option>
                            <option value="Competing">Competing</option>
                            <option value="Custom">Custom</option>
                          </select>
                          <input
                            type="text"
                            className="cosmic-input"
                            style={{ fontSize: '0.78rem' }}
                            value={newPresenceItem.text}
                            onChange={(e) => setNewPresenceItem({ ...newPresenceItem, text: e.target.value })}
                            placeholder="Tambah teks rotasi (cth: /help • {members} Warga)"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newPresenceItem.text.trim()) return;
                              const next = [
                                ...(botSettings.presenceRotationList || []),
                                { type: newPresenceItem.type, text: newPresenceItem.text.trim() }
                              ];
                              updateBotConfig({ presenceRotationList: next });
                              setNewPresenceItem({ ...newPresenceItem, text: '' });
                            }}
                            className="astral-btn astral-btn-cyan astral-btn-pill"
                            style={{ padding: '0.5rem 0.85rem', fontSize: '0.72rem' }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      const payload = {
                        presenceStatus: botSettings.presenceStatus || 'online',
                        presenceType: botSettings.presenceType || 'Watching',
                        presenceText: botSettings.presenceText || 'Amphoreus Universe • {members} Warga',
                        presenceStreamUrl: botSettings.presenceStreamUrl || '',
                        presenceRotationEnabled: Boolean(botSettings.presenceRotationEnabled),
                        presenceRotationIntervalSec: Number(botSettings.presenceRotationIntervalSec) || 30,
                        presenceRotationList: Array.isArray(botSettings.presenceRotationList) ? botSettings.presenceRotationList : []
                      };
                      await updateBotConfig(payload);
                      const res = await dispatchDiscordAction('UPDATE_PRESENCE', payload);
                      showNotification(
                        res?.success
                          ? '✦ Presence & Status Bot Discord berhasil diterapkan secara realtime!'
                          : res?.message || 'Gagal menerapkan presence bot.'
                      );
                    }}
                    className="astral-btn astral-btn-gold astral-btn-pill"
                    style={{ width: '100%' }}
                  >
                    <span>TERAPKAN PRESENCE KE DISCORD SEKARANG</span>
                  </button>
                </div>

                {/* Live Discord Bot Profile Card Preview */}
                <div>
                  <label className="cosmic-label">Pratinjau Langsung Profil Bot di Discord</label>
                  {(() => {
                    const statusKey = botSettings.presenceStatus || 'online';
                    const typeKey = botSettings.presenceType || 'Watching';
                    const isStreamingValid =
                      typeKey === 'Streaming' &&
                      /^https?:\/\/(www\.)?(twitch\.tv|youtube\.com|youtu\.be)\//i.test((botSettings.presenceStreamUrl || '').trim());

                    const statusColorMap = {
                      online: '#23a55a',
                      idle: '#f0b232',
                      dnd: '#f23f43',
                      invisible: '#80848e'
                    };
                    const statusDotColor = isStreamingValid ? '#593695' : (statusColorMap[statusKey] || '#23a55a');
                    const statusLabelMap = {
                      online: 'Online',
                      idle: 'Idle / Away',
                      dnd: 'Do Not Disturb',
                      invisible: 'Invisible / Offline'
                    };

                    const prefixMap = {
                      Watching: 'Watching ',
                      Playing: 'Playing ',
                      Listening: 'Listening to ',
                      Competing: 'Competing in ',
                      Streaming: 'Streaming ',
                      Custom: ''
                    };

                    const renderVars = (raw) =>
                      String(raw || 'Amphoreus Universe')
                        .replace(/\{\{?members\}?\}/gi, String(discordMetrics.totalMembers || 0))
                        .replace(/\{\{?memberCount\}?\}/gi, String(discordMetrics.totalMembers || 0))
                        .replace(/\{\{?online\}?\}/gi, String(discordMetrics.activeMembers || 0))
                        .replace(/\{\{?server\}?\}/gi, discordMetrics.serverName || serverProfile.name || 'Amphoreus Universe')
                        .replace(/\{\{?serverName\}?\}/gi, discordMetrics.serverName || serverProfile.name || 'Amphoreus Universe')
                        .replace(/\{\{?channels\}?\}/gi, String(discordMetrics.channels?.length || 0));

                    const rotationList = Array.isArray(botSettings.presenceRotationList) ? botSettings.presenceRotationList : [];
                    const activePreviewEntry =
                      botSettings.presenceRotationEnabled && rotationList.length > 0
                        ? rotationList[0]
                        : {
                            type: typeKey,
                            text: botSettings.presenceText ?? 'Amphoreus Universe • {members} Warga'
                          };

                    return (
                      <div
                        style={{
                          background: 'linear-gradient(160deg, #11162a 0%, #090d1b 100%)',
                          border: '1px solid var(--cosmic-border-glow)',
                          borderRadius: 'var(--radius-xl)',
                          overflow: 'hidden',
                          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.65)'
                        }}
                      >
                        {/* Discord Mini Profile Banner */}
                        <div
                          style={{
                            height: '82px',
                            background: 'linear-gradient(125deg, rgba(56, 189, 248, 0.35), rgba(229, 190, 89, 0.3), rgba(168, 85, 247, 0.35))',
                            borderBottom: '1px solid rgba(255,255,255,0.08)'
                          }}
                        />
                        <div style={{ padding: '0 1.25rem 1.35rem', marginTop: '-34px' }}>
                          <div style={{ position: 'relative', width: '74px', height: '74px', marginBottom: '0.85rem' }}>
                            <div
                              style={{
                                width: '74px',
                                height: '74px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #1e293b, #0f172a)',
                                border: '4px solid #0d1224',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--cosmic-gold-bright)',
                                fontSize: '1.85rem',
                                boxShadow: '0 0 20px rgba(229, 190, 89, 0.35)'
                              }}
                            >
                              ✦
                            </div>
                            <span
                              title={statusLabelMap[statusKey]}
                              style={{
                                position: 'absolute',
                                right: '2px',
                                bottom: '2px',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                background: statusDotColor,
                                border: '4px solid #0d1224',
                                boxShadow: `0 0 10px ${statusDotColor}`
                              }}
                            />
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                            <span className="font-serif" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>
                              Amphoreus Sentinel
                            </span>
                            <span
                              className="font-mono"
                              style={{
                                fontSize: '0.62rem',
                                fontWeight: 700,
                                background: '#5865f2',
                                color: '#fff',
                                padding: '0.12rem 0.42rem',
                                borderRadius: '4px'
                              }}
                            >
                              ✓ APP
                            </span>
                          </div>
                          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-muted)', marginBottom: '1rem' }}>
                            Status: <span style={{ color: statusDotColor, fontWeight: 700 }}>{isStreamingValid ? 'Streaming Live' : statusLabelMap[statusKey]}</span>
                          </div>

                          {/* Rendered Activity Box */}
                          <div
                            style={{
                              background: 'rgba(15, 23, 48, 0.85)',
                              border: '1px solid rgba(148, 163, 184, 0.18)',
                              borderRadius: 'var(--radius-lg)',
                              padding: '0.9rem 1rem'
                            }}
                          >
                            <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--cosmic-text-muted)', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
                              AKTIVITAS SAAT INI
                            </div>
                            <div style={{ fontSize: '0.88rem', color: '#f8fafc', lineHeight: 1.5 }}>
                              <strong style={{ color: 'var(--cosmic-cyan-bright)' }}>{prefixMap[activePreviewEntry.type] ?? ''}</strong>
                              <span>{renderVars(activePreviewEntry.text)}</span>
                            </div>
                          </div>

                          {botSettings.presenceRotationEnabled && rotationList.length > 0 && (
                            <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                              <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--cosmic-gold-bright)', marginBottom: '0.45rem' }}>
                                ANTRIAN ROTASI ({rotationList.length} STATUS • SETIAP {botSettings.presenceRotationIntervalSec || 30}D)
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                {rotationList.map((entry, idx) => (
                                  <div key={idx} className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>
                                    {idx + 1}. <span style={{ color: 'var(--cosmic-cyan-bright)' }}>{prefixMap[entry.type] || ''}</span>{renderVars(entry.text)}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Live Bot Confirmation Footer */}
                          <div style={{ marginTop: '0.9rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                            {discordMetrics.botPresence?.appliedAt ? (
                              <div className="font-mono" style={{ fontSize: '0.68rem', color: '#34d399', lineHeight: 1.5 }}>
                                ✓ Aktif di Bot Discord: <strong>{discordMetrics.botPresence.type}</strong> {discordMetrics.botPresence.text}
                              </div>
                            ) : (
                              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-gold)', lineHeight: 1.5 }}>
                                ⚠ Menunggu sinkronisasi bot — pastikan update kode bot terbaru sudah di-push &amp; direstart di bot-hosting.net.
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Sub-Section 2: Welcome System & Card Editor */}
            <div className="astral-frame">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff' }}>
                  Editor Sambutan &amp; Kartu Welcome Member Baru
                </h3>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      background: isWelcomeActive ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: isWelcomeActive ? '#4ade80' : '#f87171',
                      border: `1px solid ${isWelcomeActive ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.3)'}`
                    }}
                  >
                    USER: {isWelcomeActive ? 'MENGIRIM ✓' : 'NONAKTIF ✕'}
                  </span>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      background: isWelcomeBotActive ? 'rgba(234, 179, 8, 0.15)' : 'rgba(148, 163, 184, 0.12)',
                      color: isWelcomeBotActive ? 'var(--cosmic-gold-bright)' : 'var(--cosmic-text-dim)',
                      border: `1px solid ${isWelcomeBotActive ? 'rgba(234, 179, 8, 0.35)' : 'rgba(148, 163, 184, 0.25)'}`
                    }}
                  >
                    AKUN BOT: {isWelcomeBotActive ? 'MENGIRIM ✓' : 'NONAKTIF ✕'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                <div>
                  {/* User Welcome switch */}
                  <div
                    style={{
                      marginBottom: '1rem',
                      padding: '1rem',
                      borderRadius: 'var(--radius-lg)',
                      background: isWelcomeActive ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                      border: `1px solid ${isWelcomeActive ? 'rgba(34, 197, 94, 0.28)' : 'rgba(239, 68, 68, 0.28)'}`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            color: isWelcomeActive ? 'var(--cosmic-emerald)' : 'var(--cosmic-crimson)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.45rem'
                          }}
                        >
                          {isWelcomeActive ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                          <span>{isWelcomeActive ? 'Kirim Welcome ke User: AKTIF' : 'Kirim Welcome ke User: NONAKTIF'}</span>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--cosmic-text-dim)', marginTop: '0.2rem', marginBottom: 0 }}>
                          {isWelcomeActive
                            ? 'Bot otomatis mengirimkan kartu sambutan saat ada member manusia bergabung.'
                            : 'Bot TIDAK akan mengirimkan welcome message saat ada member manusia bergabung.'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleWelcome}
                        className={`astral-btn astral-btn-pill ${isWelcomeActive ? 'astral-btn-gold' : 'astral-btn-ghost'}`}
                        style={{ padding: '0.42rem 1rem', fontSize: '0.74rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                      >
                        {isWelcomeActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        <span>{isWelcomeActive ? 'NONAKTIFKAN' : 'AKTIFKAN'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Bot Welcome switch */}
                  <div
                    style={{
                      marginBottom: '1.25rem',
                      padding: '1rem',
                      borderRadius: 'var(--radius-lg)',
                      background: 'rgba(10, 18, 44, 0.7)',
                      border: '1px solid var(--cosmic-border-glow)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            color: isWelcomeBotActive ? 'var(--cosmic-gold-bright)' : 'var(--cosmic-text-dim)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.45rem'
                          }}
                        >
                          <Bot size={16} />
                          <span>Pengaturan Khusus Akun BOT yang Join</span>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--cosmic-text-dim)', marginTop: '0.2rem', marginBottom: 0 }}>
                          {isWelcomeBotActive
                            ? 'Bot juga akan mengirim kartu sambutan saat ada akun BOT lain yang diundang/join.'
                            : 'Bot mengabaikan akun BOT yang join (hanya menyambut user manusia).'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleWelcomeBot}
                        className={`astral-btn astral-btn-pill ${isWelcomeBotActive ? 'astral-btn-danger' : 'astral-btn-ghost'}`}
                        style={{ padding: '0.42rem 1rem', fontSize: '0.74rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                      >
                        {isWelcomeBotActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        <span>{isWelcomeBotActive ? 'MATIKAN UNTUK BOT' : 'AKTIFKAN UNTUK BOT'}</span>
                      </button>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="cosmic-label">Pilih Saluran Welcome Target</label>
                    {discordMetrics.channels?.length > 0 && (
                      <select
                        className="cosmic-select font-mono"
                        value={botSettings.welcomeChannelId || ''}
                        onChange={(e) => updateBotConfig({ welcomeChannelId: e.target.value })}
                        style={{ marginBottom: '0.55rem' }}
                      >
                        <option value="">-- Pilih Channel Discord --</option>
                        {discordMetrics.channels.map((ch) => (
                          <option key={ch.id} value={ch.id}>
                            #{ch.name} ({ch.id})
                          </option>
                        ))}
                      </select>
                    )}
                    <input
                      type="text"
                      className="cosmic-input font-mono"
                      value={botSettings.welcomeChannelId || ''}
                      onChange={(e) => updateBotConfig({ welcomeChannelId: e.target.value })}
                      placeholder="Atau masukkan Channel ID manual..."
                    />
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="cosmic-label">Gaya Visual Welcome Card</label>
                    <select
                      className="cosmic-select font-mono"
                      value={botSettings.welcomeCardStyle || 'celestial_astral'}
                      onChange={(e) => updateBotConfig({ welcomeCardStyle: e.target.value })}
                    >
                      <option value="celestial_astral">Celestial Astral (Deep Midnight & Gold Sigils)</option>
                      <option value="nebula_void">Nebula Void (Cyan & Starlight)</option>
                      <option value="primordial_crest">Primordial Golden Sovereign</option>
                    </select>
                  </div>

                  <div>
                    <label className="cosmic-label">Templat Pesan Sambutan (Klik chip untuk menyisipkan variabel)</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.65rem' }}>
                      {['{user}', '{username}', '{server}', '{memberCount}', '{count}'].map((token) => (
                        <button
                          key={token}
                          type="button"
                          onClick={() =>
                            updateBotConfig({
                              welcomeMessage: `${botSettings.welcomeMessage || ''}${botSettings.welcomeMessage ? ' ' : ''}${token}`
                            })
                          }
                          className="celestial-pill"
                          style={{ cursor: 'pointer', fontSize: '0.68rem', padding: '0.24rem 0.65rem' }}
                        >
                          + {token}
                        </button>
                      ))}
                    </div>
                    <textarea
                      className="cosmic-textarea"
                      rows={4}
                      value={botSettings.welcomeMessage || ''}
                      onChange={(e) => updateBotConfig({ welcomeMessage: e.target.value })}
                      placeholder="Selamat datang di {server}, {user}! Kamu adalah warga ke-{memberCount}."
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1rem' }}>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateBotConfig({
                            welcomeEnabled: isWelcomeActive,
                            welcomeChannelId: botSettings.welcomeChannelId || '',
                            welcomeCardStyle: botSettings.welcomeCardStyle || 'celestial_astral',
                            welcomeMessage: botSettings.welcomeMessage || ''
                          });
                          showNotification('✦ Konfigurasi Welcome Message berhasil disimpan ke bot Discord!');
                        }}
                        className="astral-btn astral-btn-cyan astral-btn-pill"
                        style={{ width: '100%', fontSize: '0.74rem' }}
                      >
                        <Check size={14} />
                        <span>SIMPAN SETTING</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const res = await dispatchDiscordAction('TEST_WELCOME', {
                            channelId: botSettings.welcomeChannelId || '',
                            message: botSettings.welcomeMessage || '',
                            style: botSettings.welcomeCardStyle || 'celestial_astral'
                          });
                          showNotification(
                            res?.success
                              ? '✦ Simulasi kartu sambutan (dengan foto profil & variabel) dikirim ke Discord!'
                              : res?.message || 'Gagal mengirim simulasi Welcome Card.'
                          );
                        }}
                        className="astral-btn astral-btn-gold astral-btn-pill"
                        style={{ width: '100%', fontSize: '0.74rem' }}
                      >
                        <span>UJI KIRIM KE DISCORD</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Interactive Welcome Card Preview (with Joining User's Profile Photo inside the Card) */}
                <div>
                  <label className="cosmic-label">Pratinjau Langsung Welcome Card (Dengan Foto Profil User)</label>
                  {(() => {
                    const styleKey = botSettings.welcomeCardStyle || 'celestial_astral';
                    const accentHex = styleKey === 'nebula_void' ? '#38bdf8' : styleKey === 'primordial_crest' ? '#fde047' : '#e5be59';
                    const bannerImg =
                      styleKey === 'nebula_void'
                        ? 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80'
                        : styleKey === 'primordial_crest'
                        ? 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80'
                        : 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=900&q=80';
                    const sampleServer = discordMetrics.serverName || serverProfile.name || 'Amphoreus Universe';
                    const sampleCount = (discordMetrics.totalMembers || 100) + 1;
                    const sampleAvatar = staffList[0]?.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png';
                    const previewText = (botSettings.welcomeMessage || 'Selamat datang di {server}, {user}! Kamu warga ke-{memberCount}.')
                      .replace(/\{\{?user\}?\}/gi, '@AstralTraveler')
                      .replace(/\{\{?mention\}?\}/gi, '@AstralTraveler')
                      .replace(/\{\{?username\}?\}/gi, 'AstralTraveler')
                      .replace(/\{\{?tag\}?\}/gi, 'AstralTraveler#0001')
                      .replace(/\{\{?server\}?\}/gi, sampleServer)
                      .replace(/\{\{?serverName\}?\}/gi, sampleServer)
                      .replace(/\{\{?memberCount\}?\}/gi, String(sampleCount))
                      .replace(/\{\{?count\}?\}/gi, String(sampleCount));

                    return (
                      <div
                        style={{
                          background: 'linear-gradient(155deg, rgba(14, 24, 54, 0.92) 0%, rgba(5, 10, 24, 0.98) 100%)',
                          border: `1px solid ${accentHex}66`,
                          borderLeft: `4px solid ${accentHex}`,
                          borderRadius: 'var(--radius-xl)',
                          overflow: 'hidden',
                          boxShadow: `0 12px 32px rgba(0, 0, 0, 0.65), 0 0 24px ${accentHex}22`
                        }}
                      >
                        <div style={{ padding: '1.25rem' }}>
                          {/* Author Header + Circular Profile Photo inside Card */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.9rem' }}>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
                                <img
                                  src={sampleAvatar}
                                  alt="User Avatar"
                                  style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${accentHex}` }}
                                />
                                <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>
                                  AstralTraveler • {sampleServer}
                                </span>
                              </div>
                              <div className="font-serif" style={{ fontSize: '1.05rem', color: '#fff', fontWeight: 800, marginBottom: '0.45rem' }}>
                                ✦ Selamat Datang di {sampleServer}, AstralTraveler! ✦
                              </div>
                              <p style={{ fontSize: '0.84rem', color: 'var(--cosmic-silver)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                {previewText}
                              </p>
                            </div>

                            {/* Joining User Profile Picture Prominently Inside Card */}
                            <img
                              src={sampleAvatar}
                              alt="Foto Profil Member Join"
                              style={{
                                width: '74px',
                                height: '74px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: `2px solid ${accentHex}`,
                                boxShadow: `0 0 18px ${accentHex}66`,
                                flexShrink: 0
                              }}
                            />
                          </div>

                          {/* Fields */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem', marginBottom: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                            <div>
                              <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--cosmic-text-muted)' }}>PENGEMBARA</div>
                              <div className="font-mono" style={{ fontSize: '0.74rem', color: '#7dd3fc', fontWeight: 600 }}>@AstralTraveler</div>
                            </div>
                            <div>
                              <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--cosmic-text-muted)' }}>WARGA KE-</div>
                              <div className="font-mono" style={{ fontSize: '0.74rem', color: accentHex, fontWeight: 700 }}>#{sampleCount}</div>
                            </div>
                            <div>
                              <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--cosmic-text-muted)' }}>SERVER</div>
                              <div className="font-mono" style={{ fontSize: '0.74rem', color: '#fff', fontWeight: 600 }}>{sampleServer}</div>
                            </div>
                          </div>

                          {/* Banner Artwork */}
                          <div
                            style={{
                              height: '120px',
                              borderRadius: 'var(--radius-md)',
                              backgroundImage: `url(${bannerImg})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              border: '1px solid rgba(255,255,255,0.1)'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Sub-Section 2B: Goodbye System & Card Editor */}
            <div className="astral-frame">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff' }}>
                  Editor Perpisahan &amp; Kartu Goodbye Member Keluar
                </h3>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      background: isGoodbyeActive ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: isGoodbyeActive ? '#4ade80' : '#f87171',
                      border: `1px solid ${isGoodbyeActive ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.3)'}`
                    }}
                  >
                    USER: {isGoodbyeActive ? 'MENGIRIM ✓' : 'NONAKTIF ✕'}
                  </span>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      background: isGoodbyeBotActive ? 'rgba(251, 113, 133, 0.15)' : 'rgba(148, 163, 184, 0.12)',
                      color: isGoodbyeBotActive ? '#fb7185' : 'var(--cosmic-text-dim)',
                      border: `1px solid ${isGoodbyeBotActive ? 'rgba(251, 113, 133, 0.35)' : 'rgba(148, 163, 184, 0.25)'}`
                    }}
                  >
                    AKUN BOT: {isGoodbyeBotActive ? 'MENGIRIM ✓' : 'NONAKTIF ✕'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                <div>
                  {/* User Goodbye switch */}
                  <div
                    style={{
                      marginBottom: '1rem',
                      padding: '1rem',
                      borderRadius: 'var(--radius-lg)',
                      background: isGoodbyeActive ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                      border: `1px solid ${isGoodbyeActive ? 'rgba(34, 197, 94, 0.28)' : 'rgba(239, 68, 68, 0.28)'}`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            color: isGoodbyeActive ? 'var(--cosmic-emerald)' : 'var(--cosmic-crimson)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.45rem'
                          }}
                        >
                          {isGoodbyeActive ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                          <span>{isGoodbyeActive ? 'Kirim Goodbye ke User: AKTIF' : 'Kirim Goodbye ke User: NONAKTIF'}</span>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--cosmic-text-dim)', marginTop: '0.2rem', marginBottom: 0 }}>
                          {isGoodbyeActive
                            ? 'Bot otomatis mengirimkan kartu perpisahan saat ada member manusia keluar.'
                            : 'Bot TIDAK akan mengirimkan goodbye message saat ada member manusia keluar.'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleGoodbye}
                        className={`astral-btn astral-btn-pill ${isGoodbyeActive ? 'astral-btn-gold' : 'astral-btn-ghost'}`}
                        style={{ padding: '0.42rem 1rem', fontSize: '0.74rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                      >
                        {isGoodbyeActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        <span>{isGoodbyeActive ? 'NONAKTIFKAN' : 'AKTIFKAN'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Bot Goodbye switch */}
                  <div
                    style={{
                      marginBottom: '1.25rem',
                      padding: '1rem',
                      borderRadius: 'var(--radius-lg)',
                      background: 'rgba(10, 18, 44, 0.7)',
                      border: '1px solid var(--cosmic-border-glow)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            color: isGoodbyeBotActive ? '#fb7185' : 'var(--cosmic-text-dim)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.45rem'
                          }}
                        >
                          <Bot size={16} />
                          <span>Pengaturan Khusus Akun BOT yang Keluar</span>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--cosmic-text-dim)', marginTop: '0.2rem', marginBottom: 0 }}>
                          {isGoodbyeBotActive
                            ? 'Bot juga akan mengirim kartu perpisahan saat ada akun BOT lain yang dikeluarkan/keluar.'
                            : 'Bot mengabaikan akun BOT yang keluar (hanya mengirim perpisahan untuk user).'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleGoodbyeBot}
                        className={`astral-btn astral-btn-pill ${isGoodbyeBotActive ? 'astral-btn-danger' : 'astral-btn-ghost'}`}
                        style={{ padding: '0.42rem 1rem', fontSize: '0.74rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                      >
                        {isGoodbyeBotActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        <span>{isGoodbyeBotActive ? 'MATIKAN UNTUK BOT' : 'AKTIFKAN UNTUK BOT'}</span>
                      </button>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="cosmic-label">Pilih Saluran Goodbye Target</label>
                    {discordMetrics.channels?.length > 0 && (
                      <select
                        className="cosmic-select font-mono"
                        value={botSettings.goodbyeChannelId || ''}
                        onChange={(e) => updateBotConfig({ goodbyeChannelId: e.target.value })}
                        style={{ marginBottom: '0.55rem' }}
                      >
                        <option value="">-- Otomatis Deteksi Channel Goodbye --</option>
                        {discordMetrics.channels
                          .filter((ch) => ch.type !== 'voice')
                          .map((ch) => (
                            <option key={ch.id} value={ch.id}>
                              #{ch.name} ({ch.id})
                            </option>
                          ))}
                      </select>
                    )}
                    <input
                      type="text"
                      className="cosmic-input font-mono"
                      value={botSettings.goodbyeChannelId || ''}
                      onChange={(e) => updateBotConfig({ goodbyeChannelId: e.target.value })}
                      placeholder="Atau masukkan Channel ID manual (kosong = auto-deteksi #goodbye)..."
                    />
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="cosmic-label">Gaya Visual Goodbye Card</label>
                    <select
                      className="cosmic-select font-mono"
                      value={botSettings.goodbyeCardStyle || 'eclipse_crimson'}
                      onChange={(e) => updateBotConfig({ goodbyeCardStyle: e.target.value })}
                    >
                      <option value="eclipse_crimson">Eclipse Crimson (Deep Void & Rose Ember)</option>
                      <option value="stardust_violet">Stardust Violet (Mystic Purple Nebula)</option>
                      <option value="midnight_horizon">Midnight Horizon (Cyan Starlight)</option>
                      <option value="celestial_astral">Celestial Astral (Deep Midnight & Gold Sigils)</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="cosmic-label">Templat Pesan Perpisahan (Klik chip untuk menyisipkan variabel)</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.65rem' }}>
                      {['{username}', '{user}', '{tag}', '{server}', '{memberCount}', '{joinedDuration}'].map((token) => (
                        <button
                          key={token}
                          type="button"
                          onClick={() =>
                            updateBotConfig({
                              goodbyeMessage: `${botSettings.goodbyeMessage || ''}${botSettings.goodbyeMessage ? ' ' : ''}${token}`
                            })
                          }
                          className="celestial-pill"
                          style={{ cursor: 'pointer', fontSize: '0.68rem', padding: '0.24rem 0.65rem' }}
                        >
                          + {token}
                        </button>
                      ))}
                    </div>
                    <textarea
                      className="cosmic-textarea"
                      rows={4}
                      value={botSettings.goodbyeMessage || ''}
                      onChange={(e) => updateBotConfig({ goodbyeMessage: e.target.value })}
                      placeholder="Selamat jalan, {username}! Terima kasih telah menemani perjalanan kosmik di {server} selama {joinedDuration}. Kini tersisa {memberCount} pengembara."
                    />
                  </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateBotConfig({
                            goodbyeEnabled: isGoodbyeActive,
                            goodbyeChannelId: botSettings.goodbyeChannelId || '',
                            goodbyeCardStyle: botSettings.goodbyeCardStyle || 'eclipse_crimson',
                            goodbyeMessage: botSettings.goodbyeMessage || ''
                          });
                          showNotification('✦ Konfigurasi Goodbye Message berhasil disimpan ke bot Discord!');
                        }}
                        className="astral-btn astral-btn-cyan astral-btn-pill"
                        style={{ width: '100%', fontSize: '0.74rem' }}
                      >
                        <Check size={14} />
                        <span>SIMPAN SETTING</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const res = await dispatchDiscordAction('TEST_GOODBYE', {
                            channelId: botSettings.goodbyeChannelId || '',
                            message: botSettings.goodbyeMessage || '',
                            style: botSettings.goodbyeCardStyle || 'eclipse_crimson'
                          });
                          showNotification(
                            res?.success
                              ? '✦ Simulasi kartu perpisahan (Goodbye Card) dikirim ke Discord!'
                              : res?.message || 'Gagal mengirim simulasi Goodbye Card.'
                          );
                        }}
                        className="astral-btn astral-btn-gold astral-btn-pill"
                        style={{ width: '100%', fontSize: '0.74rem' }}
                      >
                        <span>UJI KIRIM KE DISCORD</span>
                      </button>
                    </div>
                </div>

                {/* Live Interactive Goodbye Card Preview (with Leaving User's Profile Photo inside the Card) */}
                <div>
                  <label className="cosmic-label">Pratinjau Langsung Goodbye Card (Dengan Foto Profil User)</label>
                  {(() => {
                    const styleKey = botSettings.goodbyeCardStyle || 'eclipse_crimson';
                    const styleMap = {
                      eclipse_crimson: {
                        accent: '#fb7185',
                        banner: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=900&q=80',
                        label: 'GERBANG PERPISAHAN // ECLIPSE CRIMSON'
                      },
                      stardust_violet: {
                        accent: '#c084fc',
                        banner: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=900&q=80',
                        label: 'GERBANG PERPISAHAN // STARDUST VIOLET'
                      },
                      midnight_horizon: {
                        accent: '#38bdf8',
                        banner: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=900&q=80',
                        label: 'GERBANG PERPISAHAN // MIDNIGHT HORIZON'
                      },
                      celestial_astral: {
                        accent: '#e5be59',
                        banner: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=900&q=80',
                        label: 'GERBANG PERPISAHAN // CELESTIAL ASTRAL'
                      }
                    };
                    const preset = styleMap[styleKey] || styleMap.eclipse_crimson;
                    const accentHex = preset.accent;
                    const customBanner = (botSettings.goodbyeBannerUrl || '').trim();
                    const bannerImg = /^https?:\/\//i.test(customBanner) ? customBanner : preset.banner;
                    const sampleServer = discordMetrics.serverName || serverProfile.name || 'Amphoreus Universe';
                    const sampleCount = Math.max(0, (discordMetrics.totalMembers || 100) - 1);
                    const sampleAvatar = staffList[0]?.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png';

                    const applyVars = (raw) =>
                      raw
                        .replace(/\{\{?user\}?\}/gi, '@AstralTraveler')
                        .replace(/\{\{?mention\}?\}/gi, '@AstralTraveler')
                        .replace(/\{\{?username\}?\}/gi, 'AstralTraveler')
                        .replace(/\{\{?tag\}?\}/gi, 'AstralTraveler#0001')
                        .replace(/\{\{?server\}?\}/gi, sampleServer)
                        .replace(/\{\{?serverName\}?\}/gi, sampleServer)
                        .replace(/\{\{?memberCount\}?\}/gi, String(sampleCount))
                        .replace(/\{\{?count\}?\}/gi, String(sampleCount))
                        .replace(/\{\{?joinedDuration\}?\}/gi, '42 hari 6 jam');

                    const previewTitle = applyVars(
                      (botSettings.goodbyeTitle || '').trim() || '✦ Sampai Jumpa Lagi, {username} ✦'
                    );
                    const previewText = applyVars(
                      (botSettings.goodbyeMessage || '').trim() ||
                        'Selamat jalan, {username}! Terima kasih telah menemani perjalanan kosmik di {server} selama {joinedDuration}. Semoga bintang selalu menerangi langkahmu.'
                    );
                    const previewFooter = applyVars(
                      (botSettings.goodbyeFooter || '').trim() || `${preset.label} • ${sampleServer}`
                    );

                    return (
                      <div
                        style={{
                          background: 'linear-gradient(155deg, rgba(18, 16, 38, 0.94) 0%, rgba(6, 8, 22, 0.98) 100%)',
                          border: `1px solid ${accentHex}66`,
                          borderLeft: `4px solid ${accentHex}`,
                          borderRadius: 'var(--radius-xl)',
                          overflow: 'hidden',
                          boxShadow: `0 12px 32px rgba(0, 0, 0, 0.65), 0 0 24px ${accentHex}22`
                        }}
                      >
                        <div style={{ padding: '1.25rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.9rem' }}>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
                                <img
                                  src={sampleAvatar}
                                  alt="Leaving User Avatar"
                                  style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${accentHex}` }}
                                />
                                <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>
                                  AstralTraveler meninggalkan {sampleServer}
                                </span>
                              </div>
                              <div className="font-serif" style={{ fontSize: '1.05rem', color: '#fff', fontWeight: 800, marginBottom: '0.45rem' }}>
                                {previewTitle}
                              </div>
                              <p style={{ fontSize: '0.84rem', color: 'var(--cosmic-silver)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                {previewText}
                              </p>
                            </div>

                            <img
                              src={sampleAvatar}
                              alt="Foto Profil Member Keluar"
                              style={{
                                width: '74px',
                                height: '74px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: `2px solid ${accentHex}`,
                                boxShadow: `0 0 18px ${accentHex}66`,
                                flexShrink: 0
                              }}
                            />
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem', marginBottom: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                            <div>
                              <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--cosmic-text-muted)' }}>PENGEMBARA</div>
                              <div className="font-mono" style={{ fontSize: '0.74rem', color: '#fca5a5', fontWeight: 600 }}>AstralTraveler</div>
                            </div>
                            <div>
                              <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--cosmic-text-muted)' }}>SISA WARGA</div>
                              <div className="font-mono" style={{ fontSize: '0.74rem', color: accentHex, fontWeight: 700 }}>{sampleCount} member</div>
                            </div>
                            <div>
                              <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--cosmic-text-muted)' }}>LAMA BERGABUNG</div>
                              <div className="font-mono" style={{ fontSize: '0.74rem', color: '#fff', fontWeight: 600 }}>42 hari 6 jam</div>
                            </div>
                          </div>

                          <div
                            style={{
                              height: '120px',
                              borderRadius: 'var(--radius-md)',
                              backgroundImage: `url(${bannerImg})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              border: '1px solid rgba(255,255,255,0.1)',
                              marginBottom: '0.65rem'
                            }}
                          />

                          <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--cosmic-text-muted)' }}>
                            {previewFooter}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Sub-Section 3: Instant Broadcast to Discord */}
            <div className="astral-frame">
              <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '1.25rem' }}>
                Siaran Pengumuman Langsung ke Saluran Discord
              </h3>

              <form onSubmit={handleBroadcastDiscord} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                  <div>
                    <label className="cosmic-label">Pilih Saluran Discord Tujuan</label>
                    <select
                      className="cosmic-select font-mono"
                      value={broadcastForm.channelId}
                      onChange={(e) => setBroadcastForm({ ...broadcastForm, channelId: e.target.value })}
                    >
                      {discordMetrics.channels?.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          #{ch.name} {ch.isSpecial ? '(Khusus)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="cosmic-label">Judul Pengumuman</label>
                    <input
                      type="text"
                      className="cosmic-input"
                      value={broadcastForm.title}
                      onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                      placeholder="e.g. Maklumat Penting Sektor Primordial"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="cosmic-label">Isi Pesan / Pengumuman</label>
                  <textarea
                    className="cosmic-textarea"
                    rows={3}
                    value={broadcastForm.content}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, content: e.target.value })}
                    placeholder="Tuliskan pesan yang akan dibroadcast oleh bot ke channel discord..."
                    required
                  />
                </div>

                <button type="submit" className="astral-btn astral-btn-gold astral-btn-pill" style={{ alignSelf: 'flex-start', padding: '0.75rem 1.75rem' }}>
                  <Send size={15} />
                  <span>KIRIM PENGUMUMAN KE DISCORD</span>
                </button>
              </form>
            </div>

            {/* Sub-Section 4: Scheduled Automated Messages */}
            <div className="astral-frame">
              <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '1.25rem' }}>
                Pesan Terjadwal & Pengingat Rutin Bot
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                {/* Form to add scheduled message */}
                <form onSubmit={handleAddSchedule} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label className="cosmic-label">Nama Jadwal / Peringatan</label>
                    <input
                      type="text"
                      className="cosmic-input"
                      value={newSchedule.title}
                      onChange={(e) => setNewSchedule({ ...newSchedule, title: e.target.value })}
                      placeholder="e.g. Absensi Malam Mingguan"
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <label className="cosmic-label">Waktu Kirim (WIB)</label>
                      <input
                        type="text"
                        className="cosmic-input font-mono"
                        value={newSchedule.time}
                        onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="cosmic-label">Frekuensi</label>
                      <select
                        className="cosmic-select font-mono"
                        value={newSchedule.frequency}
                        onChange={(e) => setNewSchedule({ ...newSchedule, frequency: e.target.value })}
                      >
                        <option value="Daily">Setiap Hari</option>
                        <option value="Weekly">Setiap Minggu</option>
                        <option value="Hourly">Setiap Jam</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="cosmic-label">Saluran Discord Target</label>
                    <select
                      className="cosmic-select font-mono"
                      value={newSchedule.channelId}
                      onChange={(e) => setNewSchedule({ ...newSchedule, channelId: e.target.value })}
                    >
                      {discordMetrics.channels?.map((ch) => (
                        <option key={ch.id} value={ch.id}>#{ch.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="cosmic-label">Konten Pesan</label>
                    <textarea
                      className="cosmic-textarea"
                      rows={2}
                      value={newSchedule.content}
                      onChange={(e) => setNewSchedule({ ...newSchedule, content: e.target.value })}
                      placeholder="Isi pesan otomatis yang akan dikirim bot..."
                      required
                    />
                  </div>

                  <button type="submit" className="astral-btn astral-btn-pill" style={{ padding: '0.7rem' }}>
                    <Plus size={15} />
                    <span>TAMBAH JADWAL PESAN</span>
                  </button>
                </form>

                {/* List of active schedules */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--cosmic-gold)' }}>
                    DAFTAR JADWAL AKTIF ({botSettings.scheduledMessages?.length || 0}):
                  </div>
                  {botSettings.scheduledMessages?.map((sch) => (
                    <div
                      key={sch.id}
                      style={{
                        background: 'linear-gradient(135deg, rgba(14, 26, 56, 0.7) 0%, rgba(6, 12, 30, 0.85) 100%)',
                        border: '1px solid var(--cosmic-border-dim)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '1rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.85rem'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.92rem', color: '#fff', fontWeight: 700 }}>{sch.title}</div>
                        <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)' }}>
                          {sch.frequency} pada {sch.time}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--cosmic-text-dim)', marginTop: '0.25rem' }}>
                          &ldquo;{sch.content}&rdquo;
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteSchedule(sch.id)}
                        className="astral-btn astral-btn-crimson astral-btn-pill"
                        style={{ padding: '0.4rem 0.65rem' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sub-Section 5: Channel-to-Channel Message Relay */}
            <div className="astral-frame">
              <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '0.5rem' }}>
                Relay Pesan Antar Saluran (Channel Forwarder)
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--cosmic-text-dim)', marginBottom: '1.5rem' }}>
                Meneruskan pesan secara otomatis dari satu saluran Discord ke saluran lainnya (misal dari channel pengumuman dewan ke channel satelit publik).
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                <form onSubmit={handleAddRelay} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label className="cosmic-label">Nama Relay</label>
                    <input
                      type="text"
                      className="cosmic-input"
                      value={newRelay.name}
                      onChange={(e) => setNewRelay({ ...newRelay, name: e.target.value })}
                      placeholder="e.g. Relay Berita ke Sektor Satelit"
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <label className="cosmic-label">Dari Saluran</label>
                      <select
                        className="cosmic-select font-mono"
                        value={newRelay.fromChannelId}
                        onChange={(e) => setNewRelay({ ...newRelay, fromChannelId: e.target.value })}
                      >
                        {discordMetrics.channels?.map((ch) => (
                          <option key={ch.id} value={ch.id}>#{ch.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="cosmic-label">Diteruskan Ke Saluran</label>
                      <select
                        className="cosmic-select font-mono"
                        value={newRelay.toChannelId}
                        onChange={(e) => setNewRelay({ ...newRelay, toChannelId: e.target.value })}
                      >
                        {discordMetrics.channels?.map((ch) => (
                          <option key={ch.id} value={ch.id}>#{ch.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="cosmic-label">Awalan Prefix Pesan</label>
                    <input
                      type="text"
                      className="cosmic-input font-mono"
                      value={newRelay.prefix}
                      onChange={(e) => setNewRelay({ ...newRelay, prefix: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="astral-btn astral-btn-pill" style={{ padding: '0.7rem' }}>
                    <Plus size={15} />
                    <span>AKTIFKAN RELAY SALURAN</span>
                  </button>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--cosmic-gold)' }}>
                    DAFTAR RELAY AKTIF ({botSettings.relays?.length || 0}):
                  </div>
                  {botSettings.relays?.map((rel) => (
                    <div
                      key={rel.id}
                      style={{
                        background: 'linear-gradient(135deg, rgba(14, 26, 56, 0.7) 0%, rgba(6, 12, 30, 0.85) 100%)',
                        border: '1px solid var(--cosmic-border-dim)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '1rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.85rem'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.92rem', color: '#fff', fontWeight: 700 }}>{rel.name}</div>
                        <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)' }}>
                          ID {rel.fromChannelId} ➔ ID {rel.toChannelId}
                        </div>
                        <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', marginTop: '2px' }}>
                          Prefix: {rel.prefix}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteRelay(rel.id)}
                        className="astral-btn astral-btn-crimson astral-btn-pill"
                        style={{ padding: '0.4rem 0.65rem' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sub-Section 6: Staff Promotion Announcement Dispatcher */}
            <div className="astral-frame">
              <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '1.25rem' }}>
                Pengumuman Kenaikan Pangkat Member / Staff
              </h3>

              <form onSubmit={handlePromoteSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                <div>
                  <label className="cosmic-label">Nama Anggota / Username Discord</label>
                  <input
                    type="text"
                    className="cosmic-input"
                    value={promotionForm.memberName}
                    onChange={(e) => setPromotionForm({ ...promotionForm, memberName: e.target.value })}
                    placeholder="e.g. Celestia_Wanderer"
                    required
                  />
                </div>

                <div>
                  <label className="cosmic-label">Pangkat Sebelumnya</label>
                  <input
                    type="text"
                    className="cosmic-input"
                    value={promotionForm.oldRole}
                    onChange={(e) => setPromotionForm({ ...promotionForm, oldRole: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="cosmic-label">Pangkat Baru Yang Diberikan</label>
                  <select
                    className="cosmic-select font-mono"
                    value={promotionForm.newRole}
                    onChange={(e) => setPromotionForm({ ...promotionForm, newRole: e.target.value })}
                  >
                    <option value="Titan">Titan (Eventmaker)</option>
                    <option value="Olympus">Olympus (Guardian)</option>
                    <option value="Demigod">Demigod (Information Herald)</option>
                    <option value="Godling">Godling (Trial Staff)</option>
                    <option value="Primordial">Primordial Council</option>
                  </select>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="cosmic-label">Catatan Jasa / Alasan Promosi</label>
                  <input
                    type="text"
                    className="cosmic-input"
                    value={promotionForm.note}
                    onChange={(e) => setPromotionForm({ ...promotionForm, note: e.target.value })}
                    placeholder="e.g. Atas dedikasi memimpin ekspedisi Void Citadel dan penjagaan keamanan server."
                  />
                </div>

                <button
                  type="submit"
                  className="astral-btn astral-btn-gold astral-btn-pill"
                  style={{ gridColumn: '1 / -1', padding: '0.8rem 1.6rem', justifySelf: 'start' }}
                >
                  <Award size={16} />
                  <span>TERBITKAN PROMOSI KE WEBSITE & SIARKAN DI DISCORD</span>
                </button>
              </form>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* ================================================================== */}
      {/* ALL MODAL DIALOGS WITH LUXURY ROUNDED FRAMES                       */}
      {/* ================================================================== */}

      {/* MODAL: EDIT / CREATE EVENT */}
      <CosmicModal
        isOpen={Boolean(editingEvent)}
        onClose={() => setEditingEvent(null)}
        title={editingEvent?.id ? 'Edit Acara Galaksi' : 'Tambah Acara Baru'}
      >
        {editingEvent && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveEvent(editingEvent);
              setEditingEvent(null);
              showNotification('✦ Acara berhasil disimpan ke database!');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}
          >
            <div>
              <label className="cosmic-label">Judul Acara</label>
              <input
                type="text"
                className="cosmic-input"
                value={editingEvent.title}
                onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="cosmic-label">Tagline / Subjudul</label>
              <input
                type="text"
                className="cosmic-input"
                value={editingEvent.tagline}
                onChange={(e) => setEditingEvent({ ...editingEvent, tagline: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">Tanggal (YYYY-MM-DD)</label>
                <input
                  type="date"
                  className="cosmic-input font-mono"
                  value={editingEvent.date}
                  onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Waktu (e.g. 20:00 WIB)</label>
                <input
                  type="text"
                  className="cosmic-input font-mono"
                  value={editingEvent.time}
                  onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="cosmic-label">Lokasi / Saluran Sektor</label>
              <input
                type="text"
                className="cosmic-input"
                value={editingEvent.location}
                onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="cosmic-label">URL Gambar Eksternal (Unsplash / CDN)</label>
              <input
                type="url"
                className="cosmic-input"
                value={editingEvent.imageUrl}
                onChange={(e) => setEditingEvent({ ...editingEvent, imageUrl: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="cosmic-label">Deskripsi Lengkap Acara</label>
              <textarea
                className="cosmic-textarea"
                rows={3}
                value={editingEvent.description}
                onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <input
                type="checkbox"
                id="evt-carousel-chk"
                checked={editingEvent.isCarousel}
                onChange={(e) => setEditingEvent({ ...editingEvent, isCarousel: e.target.checked })}
              />
              <label htmlFor="evt-carousel-chk" className="cosmic-label" style={{ marginBottom: 0, cursor: 'pointer' }}>
                Tampilkan di Carousel Beranda (Booming Spotlight)
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="astral-btn astral-btn-ghost astral-btn-pill"
              >
                BATAL
              </button>
              <button type="submit" className="astral-btn astral-btn-gold astral-btn-pill">
                SIMPAN ACARA
              </button>
            </div>
          </form>
        )}
      </CosmicModal>

      {/* MODAL: EDIT / CREATE AGENDA */}
      <CosmicModal
        isOpen={Boolean(editingAgenda)}
        onClose={() => setEditingAgenda(null)}
        title={editingAgenda?.id ? 'Edit Agenda Semesta' : 'Tambah Agenda Baru'}
      >
        {editingAgenda && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveAgendaItem(editingAgenda);
              setEditingAgenda(null);
              showNotification('✦ Agenda berhasil disimpan!');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">Hari / Frekuensi</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingAgenda.day}
                  onChange={(e) => setEditingAgenda({ ...editingAgenda, day: e.target.value })}
                  placeholder="e.g. Setiap Senin"
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Waktu Pelaksanaan</label>
                <input
                  type="text"
                  className="cosmic-input font-mono"
                  value={editingAgenda.time}
                  onChange={(e) => setEditingAgenda({ ...editingAgenda, time: e.target.value })}
                  placeholder="e.g. 20:00 WIB"
                  required
                />
              </div>
            </div>

            <div>
              <label className="cosmic-label">Nama Kegiatan</label>
              <input
                type="text"
                className="cosmic-input"
                value={editingAgenda.title}
                onChange={(e) => setEditingAgenda({ ...editingAgenda, title: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">Tuan Rumah / Pemimpin</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingAgenda.host}
                  onChange={(e) => setEditingAgenda({ ...editingAgenda, host: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Saluran / Sektor</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingAgenda.sector}
                  onChange={(e) => setEditingAgenda({ ...editingAgenda, sector: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="cosmic-label">Uraian Kegiatan</label>
              <textarea
                className="cosmic-textarea"
                rows={3}
                value={editingAgenda.description}
                onChange={(e) => setEditingAgenda({ ...editingAgenda, description: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setEditingAgenda(null)}
                className="astral-btn astral-btn-ghost astral-btn-pill"
              >
                BATAL
              </button>
              <button type="submit" className="astral-btn astral-btn-gold astral-btn-pill">
                SIMPAN AGENDA
              </button>
            </div>
          </form>
        )}
      </CosmicModal>

      {/* MODAL: EDIT / CREATE GALLERY */}
      <CosmicModal
        isOpen={Boolean(editingGallery)}
        onClose={() => setEditingGallery(null)}
        title={editingGallery?.id ? 'Edit Arsip Galeri' : 'Tambah Arsip Galeri'}
      >
        {editingGallery && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveGalleryItem(editingGallery);
              setEditingGallery(null);
              showNotification('✦ Karya galeri berhasil disimpan!');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}
          >
            <div>
              <label className="cosmic-label">Judul Karya / Tangkapan</label>
              <input
                type="text"
                className="cosmic-input"
                value={editingGallery.title}
                onChange={(e) => setEditingGallery({ ...editingGallery, title: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">Arsiparis / Pembuat</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingGallery.author}
                  onChange={(e) => setEditingGallery({ ...editingGallery, author: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Kategori</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingGallery.category}
                  onChange={(e) => setEditingGallery({ ...editingGallery, category: e.target.value })}
                  placeholder="Architecture / Deep Space / Art"
                  required
                />
              </div>
            </div>

            <div>
              <label className="cosmic-label">URL Eksternal Gambar (Unsplash / CDN)</label>
              <input
                type="url"
                className="cosmic-input"
                value={editingGallery.imageUrl}
                onChange={(e) => setEditingGallery({ ...editingGallery, imageUrl: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="cosmic-label">Keterangan Karya</label>
              <textarea
                className="cosmic-textarea"
                rows={3}
                value={editingGallery.description}
                onChange={(e) => setEditingGallery({ ...editingGallery, description: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="astral-btn astral-btn-ghost astral-btn-pill"
              >
                BATAL
              </button>
              <button type="submit" className="astral-btn astral-btn-gold astral-btn-pill">
                SIMPAN KARYA
              </button>
            </div>
          </form>
        )}
      </CosmicModal>

      {/* MODAL: EDIT / CREATE STAFF & BIO */}
      <CosmicModal
        isOpen={Boolean(editingStaff)}
        onClose={() => setEditingStaff(null)}
        title={editingStaff?.id ? 'Edit Profil & Bio Staff' : 'Tambah Anggota Staff'}
      >
        {editingStaff && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveStaffMember(editingStaff);
              setEditingStaff(null);
              showNotification('✦ Profil dan bio staff berhasil diperbarui!');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">Nama Lengkap / Panggilan</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingStaff.name}
                  onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Tingkat Tier</label>
                <select
                  className="cosmic-select font-mono"
                  value={editingStaff.tier === 'Honorary' || editingStaff.tier === 'Honorary Cadre' || editingStaff.tier === 'Olimpus' ? 'Olympus' : editingStaff.tier}
                  onChange={(e) => setEditingStaff({ ...editingStaff, tier: e.target.value })}
                >
                  <option value="Primordial">Primordial (Role Tertinggi)</option>
                  <option value="Titan">Titan (Eventmaker)</option>
                  <option value="Olympus">Olympus (Guardian)</option>
                  <option value="Demigod">Demigod (Information Herald)</option>
                  <option value="Godling">Godling (Trial Staff)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="cosmic-label">Bio / Kata-kata Mutiara Admin</label>
              <textarea
                className="cosmic-textarea"
                rows={2}
                value={editingStaff.bio}
                onChange={(e) => setEditingStaff({ ...editingStaff, bio: e.target.value })}
                placeholder="Kata-kata filosofis atau visi admin..."
                required
              />
            </div>

            <div>
              <label className="cosmic-label">Tugas & Otoritas di Server</label>
              <textarea
                className="cosmic-textarea"
                rows={2}
                value={editingStaff.responsibility}
                onChange={(e) => setEditingStaff({ ...editingStaff, responsibility: e.target.value })}
                placeholder="Uraian tanggung jawab operasional staff..."
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">URL Avatar Eksternal</label>
                <input
                  type="url"
                  className="cosmic-input"
                  value={editingStaff.avatarUrl}
                  onChange={(e) => setEditingStaff({ ...editingStaff, avatarUrl: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Discord Tag</label>
                <input
                  type="text"
                  className="cosmic-input font-mono"
                  value={editingStaff.discordTag}
                  onChange={(e) => setEditingStaff({ ...editingStaff, discordTag: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className="astral-btn astral-btn-ghost astral-btn-pill"
              >
                BATAL
              </button>
              <button type="submit" className="astral-btn astral-btn-gold astral-btn-pill">
                SIMPAN STAFF
              </button>
            </div>
          </form>
        )}
      </CosmicModal>

      {/* MODAL: EDIT / CREATE GAME REALM & MINECRAFT SERVER */}
      <CosmicModal
        isOpen={Boolean(editingGame)}
        onClose={() => setEditingGame(null)}
        title={
          editingGame?.id === 'minecraft'
            ? 'Konfigurasi Server Minecraft Amphoreus'
            : editingGame?.isNew
            ? 'Tambah Game Realm Baru'
            : `Edit Game Realm: ${editingGame?.name || ''}`
        }
      >
        {editingGame && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const slug = editingGame.isNew
                ? (editingGame.id || editingGame.name)
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '') || `game-${Date.now()}`
                : editingGame.id;

              const features = (editingGame.featuresText || '')
                .split(',')
                .map((f) => f.trim())
                .filter(Boolean);

              const rules = (editingGame.rulesText || '')
                .split('\n')
                .map((r) => r.trim())
                .filter(Boolean);

              const selectedChannelObj = discordMetrics.channels?.find(
                (c) => String(c.id) === String(editingGame.discordChannelId)
              );

              const payload = {
                id: slug,
                name: editingGame.name,
                genre: editingGame.genre,
                version: editingGame.version,
                status: editingGame.status,
                serverIp: editingGame.serverIp || '',
                bannerUrl: editingGame.bannerUrl || '',
                description: editingGame.description || '',
                features,
                discordChannelId: editingGame.discordChannelId || '',
                discordChannelName: selectedChannelObj?.name || editingGame.discordChannelName || '',
                discordChannel: selectedChannelObj?.name || editingGame.discordChannelName || editingGame.discordChannel || '',
                ...(slug === 'minecraft'
                  ? {
                      port: editingGame.port || '25565',
                      bedrockIp: editingGame.bedrockIp || editingGame.serverIp || '',
                      bedrockPort: editingGame.bedrockPort || '19132',
                      gamemode: editingGame.gamemode || editingGame.genre || 'Survival RPG',
                      maxPlayers: Number(editingGame.maxPlayers) || 150,
                      motd: editingGame.motd || '',
                      rules
                    }
                  : {})
              };

              await saveGame(payload);
              if (payload.discordChannelId) {
                await dispatchDiscordAction('SYNC_GAME_FEEDS', { gameId: slug });
              }
              setEditingGame(null);
              showNotification(
                slug === 'minecraft'
                  ? '✦ Informasi Server Minecraft berhasil diperbarui!'
                  : '✦ Game Realm & channel Discord official berhasil disimpan dan disinkronkan!'
              );
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">Nama Game / Realm</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingGame.name}
                  onChange={(e) => setEditingGame({ ...editingGame, name: e.target.value })}
                  placeholder="e.g. Wuthering Waves Division"
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Genre / Kategori</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingGame.genre}
                  onChange={(e) => setEditingGame({ ...editingGame, genre: e.target.value })}
                  placeholder="e.g. Open-World Action RPG"
                  required
                />
              </div>
            </div>

            {editingGame.isNew && (
              <div>
                <label className="cosmic-label">Slug URL Halaman (opsional, huruf kecil tanpa spasi)</label>
                <input
                  type="text"
                  className="cosmic-input font-mono"
                  value={editingGame.id}
                  onChange={(e) => setEditingGame({ ...editingGame, id: e.target.value })}
                  placeholder="e.g. wuthering-waves (otomatis jika dikosongkan)"
                />
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">Versi Game / Server</label>
                <input
                  type="text"
                  className="cosmic-input font-mono"
                  value={editingGame.version}
                  onChange={(e) => setEditingGame({ ...editingGame, version: e.target.value })}
                  placeholder="e.g. 1.21.x / Live Patch"
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Status</label>
                <input
                  type="text"
                  className="cosmic-input font-mono"
                  value={editingGame.status}
                  onChange={(e) => setEditingGame({ ...editingGame, status: e.target.value })}
                  placeholder="e.g. ONLINE / ACTIVE"
                  required
                />
              </div>
            </div>

            {editingGame.id === 'minecraft' ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="cosmic-label">IP Server Minecraft (Java)</label>
                    <input
                      type="text"
                      className="cosmic-input font-mono"
                      value={editingGame.serverIp || ''}
                      onChange={(e) => setEditingGame({ ...editingGame, serverIp: e.target.value })}
                      placeholder="e.g. play.amphoreus.net"
                      required
                    />
                  </div>
                  <div>
                    <label className="cosmic-label">Port Java</label>
                    <input
                      type="text"
                      className="cosmic-input font-mono"
                      value={editingGame.port || '25565'}
                      onChange={(e) => setEditingGame({ ...editingGame, port: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="cosmic-label">IP Server Bedrock / PE</label>
                    <input
                      type="text"
                      className="cosmic-input font-mono"
                      value={editingGame.bedrockIp || ''}
                      onChange={(e) => setEditingGame({ ...editingGame, bedrockIp: e.target.value })}
                      placeholder="Sama dengan IP Java jika kosong"
                    />
                  </div>
                  <div>
                    <label className="cosmic-label">Port Bedrock</label>
                    <input
                      type="text"
                      className="cosmic-input font-mono"
                      value={editingGame.bedrockPort || '19132'}
                      onChange={(e) => setEditingGame({ ...editingGame, bedrockPort: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="cosmic-label">Gamemode Utama</label>
                    <input
                      type="text"
                      className="cosmic-input"
                      value={editingGame.gamemode || ''}
                      onChange={(e) => setEditingGame({ ...editingGame, gamemode: e.target.value })}
                      placeholder="e.g. Survival Economy RPG"
                    />
                  </div>
                  <div>
                    <label className="cosmic-label">Slot Maksimal Pemain</label>
                    <input
                      type="number"
                      className="cosmic-input font-mono"
                      value={editingGame.maxPlayers || 150}
                      onChange={(e) => setEditingGame({ ...editingGame, maxPlayers: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="cosmic-label">MOTD Server Minecraft</label>
                  <input
                    type="text"
                    className="cosmic-input"
                    value={editingGame.motd || ''}
                    onChange={(e) => setEditingGame({ ...editingGame, motd: e.target.value })}
                    placeholder="Selamat datang di Minecraft Amphoreus Universe!"
                  />
                </div>

                <div>
                  <label className="cosmic-label">Aturan Server Minecraft (1 baris per aturan)</label>
                  <textarea
                    className="cosmic-textarea"
                    rows={3}
                    value={editingGame.rulesText || ''}
                    onChange={(e) => setEditingGame({ ...editingGame, rulesText: e.target.value })}
                    placeholder="Dilarang menggunakan cheat atau X-Ray&#10;Dilarang griefing bangunan pemain lain"
                  />
                </div>

                <div>
                  <label className="cosmic-label">Channel Discord Informasi Official Minecraft (untuk Official Game News)</label>
                  <select
                    className="cosmic-select font-mono"
                    value={editingGame.discordChannelId || ''}
                    onChange={(e) => {
                      const ch = discordMetrics.channels?.find((c) => String(c.id) === String(e.target.value));
                      setEditingGame({
                        ...editingGame,
                        discordChannelId: e.target.value,
                        discordChannelName: ch?.name || ''
                      });
                    }}
                  >
                    <option value="">-- Pilih Channel Informasi Minecraft di Discord --</option>
                    {discordMetrics.channels?.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        #{ch.name} ({ch.id})
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="cosmic-label">Channel Discord Feed Official (Pesan yang Diteruskan dari Server Official Game)</label>
                  <select
                    className="cosmic-select font-mono"
                    value={editingGame.discordChannelId || ''}
                    onChange={(e) => {
                      const ch = discordMetrics.channels?.find((c) => String(c.id) === String(e.target.value));
                      setEditingGame({
                        ...editingGame,
                        discordChannelId: e.target.value,
                        discordChannelName: ch?.name || ''
                      });
                    }}
                  >
                    <option value="">-- Pilih Channel Discord di Server Anda --</option>
                    {discordMetrics.channels?.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        #{ch.name} ({ch.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="cosmic-label">Server / UID Guild Komunitas (Opsional)</label>
                  <input
                    type="text"
                    className="cosmic-input font-mono"
                    value={editingGame.serverIp || ''}
                    onChange={(e) => setEditingGame({ ...editingGame, serverIp: e.target.value })}
                    placeholder="e.g. Asia Server / Guild UID"
                  />
                </div>
              </>
            )}

            <div>
              <label className="cosmic-label">URL Banner Artwork</label>
              <input
                type="url"
                className="cosmic-input"
                value={editingGame.bannerUrl || ''}
                onChange={(e) => setEditingGame({ ...editingGame, bannerUrl: e.target.value })}
              />
            </div>

            <div>
              <label className="cosmic-label">Fitur & Highlight (Pisahkan dengan koma)</label>
              <input
                type="text"
                className="cosmic-input"
                value={editingGame.featuresText || ''}
                onChange={(e) => setEditingGame({ ...editingGame, featuresText: e.target.value })}
                placeholder="e.g. Official Patch Notes, Co-op Party, Event Guide"
              />
            </div>

            <div>
              <label className="cosmic-label">Deskripsi Realm</label>
              <textarea
                className="cosmic-textarea"
                rows={3}
                value={editingGame.description || ''}
                onChange={(e) => setEditingGame({ ...editingGame, description: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setEditingGame(null)}
                className="astral-btn astral-btn-ghost astral-btn-pill"
              >
                BATAL
              </button>
              <button type="submit" className="astral-btn astral-btn-gold astral-btn-pill">
                SIMPAN REALM
              </button>
            </div>
          </form>
        )}
      </CosmicModal>

      {/* MODAL: EDIT / CREATE NEWS */}
      <CosmicModal
        isOpen={Boolean(editingNews)}
        onClose={() => setEditingNews(null)}
        title={editingNews?.id ? 'Edit Warta Resmi' : 'Terbitkan Warta Baru'}
      >
        {editingNews && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveNewsItem(editingNews, true);
              setEditingNews(null);
              showNotification('✦ Warta berhasil diterbitkan dan disiarkan ke antrian Discord!');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}
          >
            <div>
              <label className="cosmic-label">Judul Warta / Pengumuman</label>
              <input
                type="text"
                className="cosmic-input"
                value={editingNews.title}
                onChange={(e) => setEditingNews({ ...editingNews, title: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="cosmic-label">Kategori / Tag Warta</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingNews.tag}
                  onChange={(e) => setEditingNews({ ...editingNews, tag: e.target.value })}
                  placeholder="e.g. MAKLUMAT RESMI / PATCH NOTES"
                  required
                />
              </div>
              <div>
                <label className="cosmic-label">Penulis</label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={editingNews.author}
                  onChange={(e) => setEditingNews({ ...editingNews, author: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="cosmic-label">Ringkasan Singkat (Excerpt)</label>
              <input
                type="text"
                className="cosmic-input"
                value={editingNews.excerpt}
                onChange={(e) => setEditingNews({ ...editingNews, excerpt: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="cosmic-label">Isi Lengkap Pengumuman</label>
              <textarea
                className="cosmic-textarea"
                rows={4}
                value={editingNews.content}
                onChange={(e) => setEditingNews({ ...editingNews, content: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="cosmic-label">URL Eksternal Gambar Headline (Opsional)</label>
              <input
                type="url"
                className="cosmic-input"
                value={editingNews.imageUrl || ''}
                onChange={(e) => setEditingNews({ ...editingNews, imageUrl: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <input
                type="checkbox"
                id="news-carousel-chk"
                checked={editingNews.isCarousel}
                onChange={(e) => setEditingNews({ ...editingNews, isCarousel: e.target.checked })}
              />
              <label htmlFor="news-carousel-chk" className="cosmic-label" style={{ marginBottom: 0, cursor: 'pointer' }}>
                Tampilkan di Carousel Beranda (Booming Warta)
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setEditingNews(null)}
                className="astral-btn astral-btn-ghost astral-btn-pill"
              >
                BATAL
              </button>
              <button type="submit" className="astral-btn astral-btn-gold astral-btn-pill">
                TERBITKAN & SIARKAN
              </button>
            </div>
          </form>
        )}
      </CosmicModal>
    </div>
  );
}
