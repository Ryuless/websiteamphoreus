import { useState, useRef, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, Sparkles, LogOut, ShieldCheck, ChevronDown, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DiscordLoginModal from '../common/DiscordLoginModal';

function DiscordLogo({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { discordUser, currentUser, logoutDiscord, logout } = useAuth();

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
    { to: '/profile', label: 'Profil Server' },
    { to: '/staff', label: 'Dewan Staff' },
    { to: '/events', label: 'Galactic Events' },
    { to: '/agenda', label: 'Agenda Semesta' },
    { to: '/gallery', label: 'Galeri Astral' },
    { to: '/games', label: 'Game Realms' },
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
    return { color: 'var(--cosmic-purple)', border: 'rgba(192, 132, 252, 0.45)', bg: 'rgba(192, 132, 252, 0.16)', label: tier || 'Demigod' };
  };

  const activeAccount = discordUser || (currentUser ? {
    displayName: currentUser.displayName || 'Administrator',
    username: currentUser.email || 'admin',
    avatarUrl: currentUser.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png',
    isStaff: true,
    staffTier: currentUser.staffTier || 'Primordial',
    isServerMember: true
  } : null);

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
                    <div className="font-mono" style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.7rem' }}>@{activeAccount.username}</div>
                  </div>
                </div>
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

        {/* Right Controls: Discord Auth Pill + Mobile Hamburger */}
        <div className="nav-auth-group" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', position: 'relative' }} ref={dropdownRef}>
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
                      background: 'var(--cosmic-emerald)',
                      border: '1.5px solid #040918'
                    }}
                  />
                </span>
                <span className="nav-user-name">{activeAccount.displayName}</span>
                <ChevronDown size={14} style={{ opacity: 0.75, transform: profileMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
              </button>

              {profileMenuOpen && (
                <div className="nav-user-dropdown">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--cosmic-border-dim)', marginBottom: '0.85rem' }}>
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
                    <div style={{ minWidth: 0 }}>
                      <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {activeAccount.displayName}
                      </div>
                      <div className="font-mono" style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.72rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        @{activeAccount.username}
                      </div>
                    </div>
                  </div>

                  {/* Membership / Staff Badge */}
                  <div style={{ marginBottom: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {activeAccount.isStaff ? (() => {
                      const badge = getTierBadgeStyle(activeAccount.staffTier);
                      return (
                        <div
                          className="font-mono"
                          style={{
                            fontSize: '0.7rem',
                            padding: '0.4rem 0.75rem',
                            borderRadius: 'var(--radius-md)',
                            background: badge.bg,
                            border: `1px solid ${badge.border}`,
                            color: badge.color,
                            display: 'flex',
                            alignItems: 'center',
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
                          fontSize: '0.7rem',
                          padding: '0.4rem 0.75rem',
                          borderRadius: 'var(--radius-md)',
                          background: activeAccount.isServerMember ? 'rgba(52, 211, 153, 0.14)' : 'rgba(56, 189, 248, 0.12)',
                          border: `1px solid ${activeAccount.isServerMember ? 'rgba(52, 211, 153, 0.4)' : 'var(--cosmic-border-mid)'}`,
                          color: activeAccount.isServerMember ? 'var(--cosmic-emerald)' : 'var(--cosmic-cyan-bright)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          fontWeight: 600
                        }}
                      >
                        <CheckCircle2 size={13} />
                        <span>{activeAccount.isServerMember ? 'WARGA AMPHOREUS UNIVERSE' : 'AKUN DISCORD TERHUBUNG'}</span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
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
        @media (max-width: 1024px) {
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
