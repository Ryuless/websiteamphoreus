import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Loader2 } from 'lucide-react';

export default function DiscordMagicLogin() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/admin/login', { replace: true });
    }, 600);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className="admin-login-page"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1.25rem',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div
        className="astral-frame astral-frame-gold admin-login-card"
        style={{
          maxWidth: '480px',
          width: '100%',
          textAlign: 'center',
          padding: '2.75rem 2rem',
          borderRadius: 'var(--radius-2xl)'
        }}
      >
        <div className="brand-sigil" style={{ margin: '0 auto 1.25rem', width: '56px', height: '56px', fontSize: '1.6rem' }}>
          ✦
        </div>

        <div className="celestial-pill celestial-pill-gold" style={{ marginBottom: '1rem' }}>
          <ShieldCheck size={14} />
          <span>PORTAL DISCORD OAUTH2</span>
        </div>

        <h2 className="font-serif" style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 800, marginBottom: '0.75rem' }}>
          Mengalihkan ke Gerbang Dewan...
        </h2>

        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.86rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          Sistem autentikasi kini menggunakan protokol Discord OAuth2 langsung tanpa menyimpan kode sesi di database.
        </p>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--cosmic-gold)' }}>
          <Loader2 size={16} className="cosmic-spin" />
          <span className="font-mono" style={{ fontSize: '0.78rem' }}>Membuka Gerbang Kendali...</span>
        </div>
      </div>
    </div>
  );
}
