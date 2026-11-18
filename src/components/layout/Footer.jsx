import { Link } from 'react-router-dom';
import { useCosmicData } from '../../context/CosmicDataContext';
import { ExternalLink, Sparkles, Shield, Compass, Radio, Terminal } from 'lucide-react';

export default function Footer() {
  const { serverProfile, discordMetrics } = useCosmicData();

  return (
    <footer className="cosmic-footer" style={{
      backgroundColor: 'rgba(2, 5, 14, 0.95)',
      borderTop: '1px solid var(--cosmic-border-dim)',
      marginTop: 'auto',
      position: 'relative',
      zIndex: 10,
      padding: '4rem 1.85rem 2.5rem'
    }}>
      <div className="celestial-container" style={{ padding: 0 }}>
        {/* Upper Grid of Rounded Information Hubs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2rem',
          marginBottom: '3.5rem'
        }}>
          {/* Column 1: Lore & Heritage Card */}
          <div className="astral-frame" style={{ padding: '1.75rem', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.15rem' }}>
              <div className="brand-sigil" style={{ width: '36px', height: '36px', fontSize: '1.1rem' }}>✦</div>
              <div>
                <span className="font-serif" style={{ fontSize: '1.2rem', fontWeight: '800', letterSpacing: '0.1em', color: '#fff' }}>
                  {serverProfile.name}
                </span>
                <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-gold)' }}>
                  GALAXY PORTAL
                </div>
              </div>
            </div>
            <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.88rem', lineHeight: '1.65', marginBottom: '1.25rem' }}>
              {serverProfile.lore}
            </p>
            <div className="celestial-pill celestial-pill-gold">
              <Sparkles size={12} />
              <span>BERDIRI SEJAK {serverProfile.est}</span>
            </div>
          </div>

          {/* Column 2: Hierarki Semesta Card */}
          <div className="astral-frame" style={{ padding: '1.75rem', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.15rem' }}>
              <Shield size={18} color="var(--cosmic-gold)" />
              <div className="font-mono cosmic-subtitle" style={{ marginBottom: 0 }}>DEWAN HIERARKI KOSMIK</div>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.84rem' }}>
              <li style={{
                background: 'rgba(229, 190, 89, 0.08)',
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(229, 190, 89, 0.2)',
                display: 'flex',
                gap: '0.65rem'
              }}>
                <span style={{ color: 'var(--cosmic-gold-bright)' }}>✦</span>
                <div>
                  <strong style={{ color: 'var(--cosmic-gold-bright)' }}>Primordial:</strong> Otoritas tertinggi & pencipta konstelasi semesta.
                </div>
              </li>
              <li style={{
                background: 'rgba(248, 113, 113, 0.08)',
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(248, 113, 113, 0.25)',
                display: 'flex',
                gap: '0.65rem'
              }}>
                <span style={{ color: '#f87171' }}>⚝</span>
                <div>
                  <strong style={{ color: '#fca5a5' }}>Titan:</strong> Eksekutor turnamen, eventmaker, & penggerak acara komunitas.
                </div>
              </li>
              <li style={{
                background: 'rgba(56, 189, 248, 0.08)',
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                display: 'flex',
                gap: '0.65rem'
              }}>
                <span style={{ color: '#38bdf8' }}>🛡</span>
                <div>
                  <strong style={{ color: '#7dd3fc' }}>Olympus (Guardian):</strong> Penjaga keamanan, ketertiban, & keadilan server.
                </div>
              </li>
              <li style={{
                background: 'rgba(192, 132, 252, 0.08)',
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(192, 132, 252, 0.2)',
                display: 'flex',
                gap: '0.65rem'
              }}>
                <span style={{ color: 'var(--cosmic-purple)' }}>🜚</span>
                <div>
                  <strong style={{ color: 'var(--cosmic-purple)' }}>Demigod:</strong> Pemandu warga baru, moderator obrolan, & jembatan aspirasi.
                </div>
              </li>
            </ul>
          </div>

          {/* Column 3: Navigasi Cepat Card */}
          <div className="astral-frame" style={{ padding: '1.75rem', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.15rem' }}>
              <Compass size={18} color="var(--cosmic-cyan)" />
              <div className="font-mono cosmic-subtitle" style={{ marginBottom: 0 }}>NAVIGASI SEKTOR</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', fontSize: '0.85rem' }}>
              {[
                { to: '/', label: 'Beranda' },
                { to: '/profile', label: 'Profil Server' },
                { to: '/staff', label: 'Dewan Staff' },
                { to: '/events', label: 'Galactic Events' },
                { to: '/agenda', label: 'Agenda Semesta' },
                { to: '/gallery', label: 'Galeri Astral' },
                { to: '/games', label: 'Game Realms' },
                { to: '/leaderboard', label: 'Leaderboard' },
                { to: '/news', label: 'Warta' }
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{
                    color: 'var(--cosmic-silver)',
                    textDecoration: 'none',
                    padding: '0.35rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(14, 25, 54, 0.5)',
                    border: '1px solid var(--cosmic-border-dim)',
                    transition: 'all 0.2s ease',
                    textAlign: 'center'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--cosmic-cyan)';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--cosmic-border-dim)';
                    e.currentTarget.style.color = 'var(--cosmic-silver)';
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Discreet Admin Login Access Link in Footer */}
            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--cosmic-border-dim)', textAlign: 'center' }}>
              <Link
                to="/astral-gate/login"
                style={{
                  color: 'var(--cosmic-text-muted)',
                  textDecoration: 'none',
                  fontSize: '0.74rem',
                  fontFamily: 'var(--cosmic-font-mono)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'color 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--cosmic-gold)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--cosmic-text-muted)'}
              >
                <Terminal size={12} />
                <span>Astral Gate Sanctum [Staff Auth]</span>
              </Link>
            </div>
          </div>

          {/* Column 4: Koneksi Discord Bot Card */}
          <div className="astral-frame astral-frame-gold" style={{ padding: '1.75rem', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.15rem' }}>
              <Radio size={18} color="var(--cosmic-gold)" />
              <div className="font-mono cosmic-subtitle" style={{ marginBottom: 0, color: 'var(--cosmic-gold-bright)' }}>
                DISCORD BEACON
              </div>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--cosmic-silver)', marginBottom: '1.25rem', lineHeight: '1.6' }}>
              Terhubung langsung dengan Amphoreus Sentinel Bot via Firestore Cloud Realtime Synchronization.
            </p>
            <div style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div className="celestial-pill" style={{ justifyContent: 'center', width: '100%' }}>
                <span>{discordMetrics.activeMembers || 0} Warga Sedang Online</span>
              </div>
            </div>
            <a
              href={serverProfile.discordInviteUrl}
              target="_blank"
              rel="noreferrer"
              className="astral-btn astral-btn-gold astral-btn-pill"
              style={{ width: '100%', textDecoration: 'none', gap: '0.5rem' }}
            >
              <span>GABUNG REALM DISCORD</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>

        <div className="cosmic-divider" style={{ margin: '2.5rem 0 1.5rem' }}></div>

        {/* Bottom Credits with Pill */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.78rem',
          color: 'var(--cosmic-text-muted)',
          fontFamily: 'var(--cosmic-font-mono)'
        }}>
          <div>
            © 2026 {serverProfile.name}. Hak Cipta Terpelihara di Seluruh Kuadran Kosmik.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="celestial-pill" style={{ fontSize: '0.68rem', padding: '0.2rem 0.65rem' }}>
              AMPHOREUS 2.0 CELESTIAL ENGINE
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
