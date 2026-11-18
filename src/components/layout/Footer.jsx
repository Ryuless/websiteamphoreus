import { Link } from 'react-router-dom';
import { useCosmicData } from '../../context/CosmicDataContext';
import { Terminal } from 'lucide-react';

export default function Footer() {
  const { serverProfile } = useCosmicData();

  return (
    <>
      {/* Transparent Empty Celestial Space above Copyright Bar */}
      <div className="cosmic-footer-spacer" aria-hidden="true" />

      <footer
        className="cosmic-footer"
        style={{
          backgroundColor: 'rgba(2, 5, 14, 0.95)',
          borderTop: '1px solid var(--cosmic-border-dim)',
          marginTop: 'auto',
          position: 'relative',
          zIndex: 10,
          padding: '1.35rem 1.85rem'
        }}
      >
        <div className="celestial-container" style={{ padding: 0 }}>
          {/* Compact Bottom Credits Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              fontSize: '0.78rem',
              color: 'var(--cosmic-text-muted)',
              fontFamily: 'var(--cosmic-font-mono)'
            }}
          >
            <div>
              © 2026 {serverProfile.name}. Hak Cipta Terpelihara di Seluruh Kuadran Kosmik.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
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
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--cosmic-gold)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--cosmic-text-muted)';
                }}
              >
                <Terminal size={12} />
                <span>Staff Auth</span>
              </Link>
              <span className="celestial-pill" style={{ fontSize: '0.68rem', padding: '0.2rem 0.65rem' }}>
                AMPHOREUS 2.0 CELESTIAL ENGINE
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
