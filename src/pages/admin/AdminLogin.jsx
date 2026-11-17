import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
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
    </div>
  );
}
