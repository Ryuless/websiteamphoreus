import { useState, useRef, useEffect, useMemo } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Menu,
  X,
  Sparkles,
  LogOut,
  ShieldCheck,
  ChevronDown,
  CheckCircle2,
  MessageSquare,
  Mic,
  Volume2,
  VolumeX,
  Trophy,
  Crown,
  User,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCosmicData } from '../../context/CosmicDataContext';
import { useTheme } from '../../context/ThemeContext';
import { isExcludedVoiceChannel } from '../../utils/voiceFilters';
import DiscordLoginModal from '../common/DiscordLoginModal';

function DiscordLogo({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function formatDurationShort(totalSeconds = 0) {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}j ${m}m`;
  if (m > 0) return `${m}m ${s}d`;
  return `${s}d`;
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { discordUser, currentUser, logoutDiscord, logout } = useAuth();
  const { memberActivity } = useCosmicData();
  const { isLight, toggleTheme } = useTheme();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { to: '/', label: 'Beranda' },
    { to: '/profile', label: 'Profil' },
    { to: '/staff', label: 'Staff' },
    { to: '/events', label: 'Events' },
    { to: '/agenda', label: 'Agenda' },
    { to: '/gallery', label: 'Galeri' },
    { to: '/games', label: 'Games' },
    { to: '/leaderboard', label: 'Leaderboard' },
    { to: '/news', label: 'Warta' }
  ];

  const handleDiscordLogin = () => {
    setMobileOpen(false);
    setLoginModalOpen(true);
  };

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    if (discordUser && !currentUser) {
      logoutDiscord();
    } else {
      await logout();
    }
  };

  const getTierBadgeStyle = (tier) => {
    const upper = (tier || '').toUpperCase();
    if (upper === 'PRIMORDIAL') return { color: 'var(--cosmic-gold-bright)', border: 'var(--cosmic-border-gold)', bg: 'rgba(229, 190, 89, 0.16)', label: 'Primordial' };
    if (upper === 'TITAN') return { color: '#fca5a5', border: 'rgba(248, 113, 113, 0.45)', bg: 'rgba(248, 113, 113, 0.16)', label: 'Titan' };
    if (upper === 'OLYMPUS' || upper === 'OLIMPUS' || upper === 'HONORARY') return { color: '#7dd3fc', border: 'rgba(56, 189, 248, 0.45)', bg: 'rgba(56, 189, 248, 0.16)', label: 'Olympus (Guardian)' };
    if (upper === 'GODLING' || upper === 'TRIAL STAFF') return { color: 'var(--cosmic-emerald)', border: 'rgba(52, 211, 153, 0.45)', bg: 'rgba(52, 211, 153, 0.16)', label: 'Godling (Trial Staff)' };
    return { color: 'var(--cosmic-purple)', border: 'rgba(192, 132, 252, 0.45)', bg: 'rgba(192, 132, 252, 0.16)', label: tier || 'Demigod' };
  };

  const activeAccount = useMemo(() => {
    if (discordUser) return discordUser;
    if (currentUser) {
      return {
        id: currentUser.discordId || currentUser.uid,
        displayName: currentUser.displayName || 'Administrator',
        username: currentUser.email || 'admin',
        avatarUrl: currentUser.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png',
        isStaff: true,
        staffTier: currentUser.staffTier || 'Primordial',
        isServerMember: true
      };
    }
    return null;
  }, [discordUser, currentUser]);

  // Realtime activity lookup for logged-in user + all 3 leaderboard ranks + #1 Top Active Member
  const {
    myActivity,
    myRank,
    myChatRank,
    myVoiceRank,
    totalRankedCount,
    topActiveMember
  } = useMemo(() => {
    const normalized = (memberActivity || []).map((m) => {
      const msgs = Number(m.totalMessages || 0);
      const vSecs = Number(m.totalVoiceSeconds || 0);
      return {
        ...m,
        userId: m.userId || m.id,
        totalMessages: msgs,
        totalVoiceSeconds: vSecs,
        score: msgs + Math.floor(vSecs / 60) * 2
      };
    });

    const rankedCombined = [...normalized]
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score);
    const rankedChat = [...normalized]
      .filter((m) => m.totalMessages > 0)
      .sort((a, b) => b.totalMessages - a.totalMessages);
    const rankedVoice = [...normalized]
      .filter((m) => m.totalVoiceSeconds > 0)
      .sort((a, b) => b.totalVoiceSeconds - a.totalVoiceSeconds);

    const topOne = rankedCombined[0] || null;

    if (!activeAccount) {
      return {
        myActivity: null,
        myRank: null,
        myChatRank: null,
        myVoiceRank: null,
        totalRankedCount: rankedCombined.length,
        topActiveMember: topOne
      };
    }

    const isMatch = (m) =>
      (activeAccount.id && String(m.userId) === String(activeAccount.id)) ||
      (activeAccount.username &&
        m.username &&
        m.username.toLowerCase() === activeAccount.username.toLowerCase());

    const foundActivity = normalized.find(isMatch) || null;
    const combinedIdx = rankedCombined.findIndex(isMatch);
    const chatIdx = rankedChat.findIndex(isMatch);
    const voiceIdx = rankedVoice.findIndex(isMatch);

    return {
      myActivity: foundActivity,
      myRank: combinedIdx >= 0 ? combinedIdx + 1 : null,
      myChatRank: chatIdx >= 0 ? chatIdx + 1 : null,
      myVoiceRank: voiceIdx >= 0 ? voiceIdx + 1 : null,
      totalRankedCount: rankedCombined.length,
      topActiveMember: topOne
    };
  }, [memberActivity, activeAccount]);

  const userTotalChat = myActivity?.totalMessages || 0;
  const userTotalVoiceSecs = myActivity?.totalVoiceSeconds || 0;
  const isJoinedVoice = Boolean(
    myActivity?.inVoiceNow &&
      myActivity?.currentVoiceChannel &&
      !isExcludedVoiceChannel(myActivity?.currentVoiceChannelId, myActivity?.currentVoiceChannel)
  );

  return (
    <nav className="astral-nav">
      <div className="astral-nav-inner">
        {/* Brand Crest with Rounded Holographic Sigil */}
        <Link to="/" className="brand-crest" onClick={() => setMobileOpen(false)}>
          <div className="brand-sigil">
            <span>✦</span>
          </div>
          <div className="brand-title">
            <span>AMPHOREUS</span>
            <span className="brand-subtitle">
              <Sparkles size={10} style={{ display: 'inline', marginRight: '3px' }} />
              Fantasy Galaxy Universe
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <ul className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
          {navLinks.map((link) => (
            <li key={link.to} className="nav-item">
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => (isActive ? 'active' : '')}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </NavLink>
            </li>
          ))}

          {/* Mobile Drawer Auth Action */}
          <li className="nav-item mobile-auth-item" style={{ display: 'none', marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--cosmic-border-dim)' }}>
            {activeAccount ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.35rem 0.5rem' }}>
                  <img
                    src={activeAccount.avatarUrl}
                    alt={activeAccount.displayName}
                    style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--cosmic-cyan)' }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>{activeAccount.displayName}</div>
                    <div className="font-mono" style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.7rem' }}>
                      @{activeAccount.username} • {myRank ? `Rank #${myRank}` : 'Unranked'} • 💬 {userTotalChat} • 🎙️ {formatDurationShort(userTotalVoiceSecs)}
                    </div>
                  </div>
                </div>
                {isJoinedVoice && (
                  <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-emerald)', padding: '0.35rem 0.65rem', borderRadius: 'var(--radius-md)', background: 'rgba(52, 211, 153, 0.12)', border: '1px solid rgba(52, 211, 153, 0.35)' }}>
                    🔊 Voice Aktif: {myActivity.currentVoiceChannel}
                  </div>
                )}
                <Link
                  to="/my-profile"
                  onClick={() => setMobileOpen(false)}
                  className="astral-btn astral-btn-cyan astral-btn-pill"
                  style={{ width: '100%', padding: '0.62rem 1rem', fontSize: '0.78rem' }}
                >
                  <User size={14} />
                  <span>BUKA USER PROFILE</span>
                </Link>
                {(activeAccount.isStaff || currentUser) && (
                  <Link
                    to="/astral-gate/control/overview"
                    onClick={() => setMobileOpen(false)}
                    className="astral-btn astral-btn-gold astral-btn-pill"
                    style={{ width: '100%', padding: '0.65rem 1rem', fontSize: '0.78rem' }}
                  >
                    <ShieldCheck size={14} />
                    <span>BUKA ADMIN DASHBOARD</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="astral-btn astral-btn-crimson astral-btn-pill"
                  style={{ width: '100%', padding: '0.6rem 1rem', fontSize: '0.78rem' }}
                >
                  <LogOut size={14} />
                  <span>KELUAR AKUN</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleDiscordLogin}
                className="discord-oauth-btn"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <DiscordLogo size={16} />
                <span>Masuk dengan Discord</span>
              </button>
            )}
          </li>
        </ul>

        {/* Right Controls: Theme Toggle + Discord Auth Pill + Mobile Hamburger */}
        <div className="nav-auth-group" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', position: 'relative' }} ref={dropdownRef}>
          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label={isLight ? 'Ubah ke Mode Gelap' : 'Ubah ke Mode Terang'}
            title={isLight ? 'Mode Gelap (Dark Mode)' : 'Mode Terang (Light Mode)'}
          >
            {isLight ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {activeAccount ? (
            <>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="nav-user-pill"
                aria-label="Menu akun Discord"
              >
                <span style={{ position: 'relative', display: 'inline-flex' }}>
                  <img
                    src={activeAccount.avatarUrl}
                    alt={activeAccount.displayName}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1.5px solid var(--cosmic-cyan-bright)'
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '-1px',
                      right: '-1px',
                      width: '9px',
                      height: '9px',
                      borderRadius: '50%',
                      background: isJoinedVoice ? '#fde047' : 'var(--cosmic-emerald)',
                      border: '1.5px solid #040918'
                    }}
                  />
                </span>
                <span className="nav-user-name">{activeAccount.displayName}</span>
                <ChevronDown size={14} style={{ opacity: 0.75, transform: profileMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
              </button>

              {profileMenuOpen && (
                <div className="nav-user-dropdown">
                  {/* Profile Header (clickable to open User Profile Page) */}
                  <Link
                    to="/my-profile"
                    onClick={() => setProfileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      paddingBottom: '0.85rem',
                      borderBottom: '1px solid var(--cosmic-border-dim)',
                      marginBottom: '0.8rem',
                      textDecoration: 'none'
                    }}
                  >
                    <img
                      src={activeAccount.avatarUrl}
                      alt={activeAccount.displayName}
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid var(--cosmic-cyan)'
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {activeAccount.displayName}
                      </div>
                      <div className="font-mono" style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.72rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        @{activeAccount.username}
                      </div>
                    </div>
                    <span className="font-mono" style={{ fontSize: '0.62rem', color: 'var(--cosmic-cyan-bright)', flexShrink: 0 }}>
                      Profil ↗
                    </span>
                  </Link>

                  {/* Membership / Staff Badge */}
                  <div style={{ marginBottom: '0.8rem' }}>
                    {activeAccount.isStaff ? (() => {
                      const badge = getTierBadgeStyle(activeAccount.staffTier);
                      return (
                        <div
                          className="font-mono"
                          style={{
                            fontSize: '0.68rem',
                            padding: '0.38rem 0.75rem',
                            borderRadius: 'var(--radius-pill)',
                            background: badge.bg,
                            border: `1px solid ${badge.border}`,
                            color: badge.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.45rem',
                            fontWeight: 700
                          }}
                        >
                          <ShieldCheck size={13} />
                          <span>DEWAN STAFF • {badge.label.toUpperCase()}</span>
                        </div>
                      );
                    })() : (
                      <div
                        className="font-mono"
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.38rem 0.75rem',
                          borderRadius: 'var(--radius-pill)',
                          background: activeAccount.isServerMember ? 'rgba(52, 211, 153, 0.14)' : 'rgba(56, 189, 248, 0.12)',
                          border: `1px solid ${activeAccount.isServerMember ? 'rgba(52, 211, 153, 0.4)' : 'var(--cosmic-border-mid)'}`,
                          color: activeAccount.isServerMember ? 'var(--cosmic-emerald)' : 'var(--cosmic-cyan-bright)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                          fontWeight: 600
                        }}
                      >
                        <CheckCircle2 size={13} />
                        <span>{activeAccount.isServerMember ? 'WARGA AMPHOREUS UNIVERSE' : 'AKUN DISCORD TERHUBUNG'}</span>
                      </div>
                    )}
                  </div>

                  {/* Realtime Activity Stats: Total Chat & Total Voice */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem', marginBottom: '0.65rem' }}>
                    <div style={{
                      background: 'rgba(8, 16, 40, 0.78)',
                      border: '1px solid var(--cosmic-border-dim)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.55rem 0.65rem'
                    }}>
                      <div className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--cosmic-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MessageSquare size={10} color="var(--cosmic-cyan)" />
                        <span>TOTAL CHAT</span>
                      </div>
                      <div className="font-mono" style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 800, marginTop: '0.15rem' }}>
                        {userTotalChat.toLocaleString('id-ID')}
                      </div>
                    </div>

                    <div style={{
                      background: 'rgba(8, 16, 40, 0.78)',
                      border: '1px solid var(--cosmic-border-dim)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.55rem 0.65rem'
                    }}>
                      <div className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--cosmic-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Mic size={10} color="var(--cosmic-gold)" />
                        <span>TOTAL VOICE</span>
                      </div>
                      <div className="font-mono" style={{ fontSize: '0.88rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800, marginTop: '0.15rem' }}>
                        {formatDurationShort(userTotalVoiceSecs)}
                      </div>
                    </div>
                  </div>

                  {/* Live Joined Voice Channel Indicator */}
                  <div
                    className="font-mono"
                    style={{
                      fontSize: '0.69rem',
                      padding: '0.5rem 0.7rem',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '0.65rem',
                      background: isJoinedVoice ? 'rgba(52, 211, 153, 0.12)' : 'rgba(8, 16, 38, 0.65)',
                      border: `1px solid ${isJoinedVoice ? 'rgba(52, 211, 153, 0.4)' : 'var(--cosmic-border-dim)'}`,
                      color: isJoinedVoice ? 'var(--cosmic-emerald)' : 'var(--cosmic-text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem'
                    }}
                  >
                    {isJoinedVoice ? (
                      <>
                        <Volume2 size={13} color="var(--cosmic-emerald)" style={{ flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          Joined VC: <strong style={{ color: '#fff' }}>{myActivity.currentVoiceChannel}</strong>
                        </span>
                      </>
                    ) : (
                      <>
                        <VolumeX size={13} style={{ flexShrink: 0 }} />
                        <span>Tidak sedang di Voice Channel</span>
                      </>
                    )}
                  </div>

                  {/* My Leaderboard Position Box (Overall / Chat / Voice) */}
                  <Link
                    to="/leaderboard"
                    onClick={() => setProfileMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '0.6rem 0.72rem',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '0.65rem',
                      background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12) 0%, rgba(10, 18, 42, 0.88) 100%)',
                      border: '1px solid var(--cosmic-border-mid)',
                      textDecoration: 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', marginBottom: '0.45rem' }}>
                      <span className="font-mono" style={{ fontSize: '0.58rem', color: 'var(--cosmic-cyan-bright)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700, letterSpacing: '0.04em' }}>
                        <Trophy size={10} />
                        <span>POSISI SAYA DI LEADERBOARD</span>
                      </span>
                      <span className="font-mono" style={{ fontSize: '0.62rem', color: myRank ? 'var(--cosmic-gold-bright)' : 'var(--cosmic-text-muted)', fontWeight: 700 }}>
                        {myRank ? `#${myRank} / ${totalRankedCount}` : 'Belum masuk'}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                      <div style={{ background: 'rgba(5, 11, 28, 0.75)', borderRadius: 'var(--radius-sm)', padding: '0.32rem 0.4rem', textAlign: 'center', border: '1px solid rgba(56, 189, 248, 0.18)' }}>
                        <div className="font-mono" style={{ fontSize: '0.54rem', color: 'var(--cosmic-text-muted)' }}>OVERALL</div>
                        <div className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 800, color: myRank ? '#fff' : 'var(--cosmic-text-muted)' }}>
                          {myRank ? `#${myRank}` : '-'}
                        </div>
                      </div>
                      <div style={{ background: 'rgba(5, 11, 28, 0.75)', borderRadius: 'var(--radius-sm)', padding: '0.32rem 0.4rem', textAlign: 'center', border: '1px solid rgba(56, 189, 248, 0.18)' }}>
                        <div className="font-mono" style={{ fontSize: '0.54rem', color: 'var(--cosmic-text-muted)' }}>CHAT</div>
                        <div className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 800, color: myChatRank ? 'var(--cosmic-cyan-bright)' : 'var(--cosmic-text-muted)' }}>
                          {myChatRank ? `#${myChatRank}` : '-'}
                        </div>
                      </div>
                      <div style={{ background: 'rgba(5, 11, 28, 0.75)', borderRadius: 'var(--radius-sm)', padding: '0.32rem 0.4rem', textAlign: 'center', border: '1px solid rgba(229, 190, 89, 0.2)' }}>
                        <div className="font-mono" style={{ fontSize: '0.54rem', color: 'var(--cosmic-text-muted)' }}>VOICE</div>
                        <div className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 800, color: myVoiceRank ? 'var(--cosmic-gold-bright)' : 'var(--cosmic-text-muted)' }}>
                          {myVoiceRank ? `#${myVoiceRank}` : '-'}
                        </div>
                      </div>
                    </div>
                  </Link>

                  {/* Top Active Member Highlight + Leaderboard Link */}
                  <Link
                    to="/leaderboard"
                    onClick={() => setProfileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      padding: '0.55rem 0.7rem',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '0.85rem',
                      background: 'linear-gradient(135deg, rgba(229, 190, 89, 0.12) 0%, rgba(12, 20, 44, 0.85) 100%)',
                      border: '1px solid var(--cosmic-border-gold)',
                      textDecoration: 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div className="font-mono" style={{ fontSize: '0.58rem', color: 'var(--cosmic-gold)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                        <Crown size={10} />
                        <span>TOP ACTIVE MEMBER</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '1px' }}>
                        {topActiveMember ? `#1 ${topActiveMember.displayName}` : 'Lihat Leaderboard'}
                      </div>
                    </div>
                    <span className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--cosmic-gold-bright)', display: 'inline-flex', alignItems: 'center', gap: '3px', flexShrink: 0, fontWeight: 700 }}>
                      <Trophy size={11} />
                      <span>Top ↗</span>
                    </span>
                  </Link>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <Link
                      to="/my-profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="astral-btn astral-btn-cyan astral-btn-pill"
                      style={{ width: '100%', padding: '0.55rem 1rem', fontSize: '0.74rem' }}
                    >
                      <User size={14} />
                      <span>USER PROFILE</span>
                    </Link>

                    {(activeAccount.isStaff || currentUser) && (
                      <Link
                        to="/astral-gate/control/overview"
                        onClick={() => setProfileMenuOpen(false)}
                        className="astral-btn astral-btn-gold astral-btn-pill"
                        style={{ width: '100%', padding: '0.55rem 1rem', fontSize: '0.74rem' }}
                      >
                        <ShieldCheck size={14} />
                        <span>ADMIN DASHBOARD</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="astral-btn astral-btn-crimson astral-btn-pill"
                      style={{ width: '100%', padding: '0.52rem 1rem', fontSize: '0.74rem' }}
                    >
                      <LogOut size={14} />
                      <span>KELUAR AKUN</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={handleDiscordLogin}
              className="discord-oauth-btn nav-desktop-discord-btn"
            >
              <DiscordLogo size={15} />
              <span>Login Discord</span>
            </button>
          )}

          {/* Mobile Hamburger Toggle Button */}
          <button
            type="button"
            aria-label="Toggle navigasi menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="mobile-toggle-btn"
            style={{
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(10, 22, 54, 0.8) 100%)',
              border: '1px solid var(--cosmic-border-mid)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--cosmic-silver)',
              cursor: 'pointer',
              display: 'none',
              padding: '0.55rem',
              boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {mobileOpen ? <X size={22} color="var(--cosmic-gold)" /> : <Menu size={22} color="var(--cosmic-cyan)" />}
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 1120px) {
          .mobile-toggle-btn {
            display: flex !important;
          }
          .mobile-auth-item {
            display: block !important;
          }
        }
      `}</style>

      <DiscordLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        mode="public"
      />
    </nav>
  );
}
