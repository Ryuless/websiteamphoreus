import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DiscordLoginModal from '../../components/common/DiscordLoginModal';
import { AlertTriangle, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [discordModalOpen, setDiscordModalOpen] = useState(false);
  const { login, currentUser } = useAuth();
  const navigate = useNavigate();

  if (currentUser) {
    navigate('/astral-gate/control');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Mohon isi email dan kata sandi otorisasi.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    const res = await login(email, password);
    setIsSubmitting(false);

    if (res.success) {
      navigate('/astral-gate/control');
    } else {
      setErrorMsg(res.error || 'Autentikasi gagal. Periksa kredensial Firebase Anda.');
    }
  };

  return (
    <div className="admin-login-page" style={{
      minHeight: '88vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '4rem 1.85rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Ambient background glow orb */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(560px, 100vw)',
        height: 'min(560px, 100vw)',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(229, 190, 89, 0.14) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 70%)',
        pointerEvents: 'none',
        filter: 'blur(60px)'
      }} />

      <div className="astral-frame astral-frame-gold admin-login-card" style={{ maxWidth: '500px', width: '100%', position: 'relative', zIndex: 2, padding: '3rem 2.5rem', borderRadius: 'var(--radius-2xl)' }}>
        {/* Back Link */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            to="/"
            style={{
              color: 'var(--cosmic-text-dim)',
              textDecoration: 'none',
              fontSize: '0.8rem',
              fontFamily: 'var(--cosmic-font-mono)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'color 0.2s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--cosmic-gold-bright)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--cosmic-text-dim)'}
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* Top Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div className="brand-sigil" style={{ margin: '0 auto 1.25rem', width: '48px', height: '48px', fontSize: '1.4rem' }}>
            ✦
          </div>
          <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold-bright)', letterSpacing: '0.2em', fontWeight: 700 }}>
            ASTRAL GATE // SANCTUM OTORISASI
          </div>
          <h1 className="font-serif" style={{ fontSize: '1.9rem', color: '#fff', marginTop: '0.45rem', fontWeight: 800 }}>
            GERBANG KENDALI DEWAN
          </h1>
          <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.88rem', marginTop: '0.65rem', lineHeight: '1.6' }}>
            Masuk dengan kredensial Firebase Email/Password terverifikasi untuk mengakses konsol administrator dan editor bot.
          </p>
        </div>

        {errorMsg && (
          <div style={{
            backgroundColor: 'rgba(251, 113, 133, 0.12)',
            border: '1px solid var(--cosmic-crimson)',
            borderRadius: 'var(--radius-md)',
            color: '#fecdd3',
            padding: '0.9rem 1.15rem',
            fontSize: '0.82rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            boxShadow: '0 0 16px rgba(251, 113, 133, 0.25)'
          }}>
            <AlertTriangle size={18} color="var(--cosmic-crimson)" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick Discord Staff Login */}
        <button
          type="button"
          onClick={() => setDiscordModalOpen(true)}
          className="discord-oauth-btn"
          style={{ width: '100%', justifyContent: 'center', padding: '0.95rem 1.25rem', fontSize: '0.86rem', marginBottom: '1.4rem' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
          </svg>
          <span>MASUK DENGAN DISCORD (DEWAN STAFF)</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.4rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--cosmic-border-dim)' }} />
          <span className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-text-muted)', letterSpacing: '0.12em' }}>
            ATAU EMAIL FIREBASE
          </span>
          <div style={{ flex: 1, height: '1px', background: 'var(--cosmic-border-dim)' }} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
          <div>
            <label className="cosmic-label">Email Administrator Firebase</label>
            <input
              type="email"
              className="cosmic-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@amphoreusuniverse.com"
              required
            />
          </div>

          <div>
            <label className="cosmic-label">Kata Sandi / Kunci Kosmik</label>
            <input
              type="password"
              className="cosmic-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="astral-btn astral-btn-gold astral-btn-pill"
            style={{ width: '100%', marginTop: '0.85rem', padding: '1rem', fontSize: '0.86rem' }}
          >
            {isSubmitting ? (
              <span>MEMVERIFIKASI KREDENSIAL...</span>
            ) : (
              <>
                <ShieldCheck size={16} />
                <span>BUKA GERBANG KENDALI</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        <div style={{
          marginTop: '2.25rem',
          borderTop: '1px solid var(--cosmic-border-dim)',
          paddingTop: '1.25rem',
          fontSize: '0.74rem',
          color: 'var(--cosmic-text-muted)',
          textAlign: 'center',
          fontFamily: 'var(--cosmic-font-mono)'
        }}>
          ✦ KEAMANAN TERENKRIPSI // PROTOKOL FIRESTORE AUTH v11
        </div>
      </div>
      <DiscordLoginModal
        isOpen={discordModalOpen}
        onClose={() => setDiscordModalOpen(false)}
        mode="admin"
      />
    </div>
  );
}
