import { useState } from 'react';
import { useCosmicData } from '../../context/CosmicDataContext';
import { X, ArrowRight, Radio } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CelestialNotification() {
  const { newsList } = useCosmicData();
  const [visible, setVisible] = useState(true);

  if (!visible || !newsList || newsList.length === 0) return null;

  const latest = newsList[0];

  return (
    <div
      style={{
        padding: '0.65rem 1.75rem 0.25rem',
        position: 'relative',
        zIndex: 45
      }}
    >
      <div
        className="celestial-notification-bar"
        style={{
          maxWidth: '1420px',
          margin: '0 auto',
          background: 'linear-gradient(135deg, rgba(16, 28, 64, 0.85) 0%, rgba(8, 14, 34, 0.92) 100%)',
          border: '1px solid var(--cosmic-border-mid)',
          borderRadius: 'var(--radius-pill)',
          padding: '0.45rem 1.25rem',
          boxShadow: '0 8px 25px -4px rgba(0, 0, 0, 0.6), 0 0 20px -5px var(--cosmic-cyan-glow), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 0 }}>
          <div
            className="celestial-pill celestial-pill-gold"
            style={{ fontSize: '0.68rem', padding: '0.2rem 0.65rem' }}
          >
            <Radio size={11} className="telemetry-pulse" />
            <span>WARTA TERBARU</span>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'var(--cosmic-silver)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <strong style={{ color: '#fff', marginRight: '0.5rem' }}>{latest.title}:</strong>
            <span style={{ color: 'var(--cosmic-text-dim)' }}>{latest.excerpt || latest.content?.slice(0, 80)}...</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <Link
            to="/news"
            style={{
              color: 'var(--cosmic-cyan-bright)',
              textDecoration: 'none',
              fontSize: '0.78rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontFamily: 'var(--cosmic-font-mono)',
              padding: '0.25rem 0.75rem',
              borderRadius: 'var(--radius-pill)',
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid var(--cosmic-border-dim)',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(56, 189, 248, 0.2)';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(56, 189, 248, 0.1)';
              e.currentTarget.style.color = 'var(--cosmic-cyan-bright)';
            }}
          >
            <span>BACA CODEX</span>
            <ArrowRight size={12} />
          </Link>

          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label="Tutup warta pengumuman"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--cosmic-text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.25rem',
              borderRadius: 'var(--radius-pill)',
              transition: 'color 0.2s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--cosmic-text-muted)'}
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
