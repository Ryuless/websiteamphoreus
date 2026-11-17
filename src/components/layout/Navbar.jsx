import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, Sparkles } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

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
        </ul>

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

      <style>{`
        @media (max-width: 1024px) {
          .mobile-toggle-btn {
            display: flex !important;
          }
        }
      `}</style>
    </nav>
  );
}
