import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  parseDiscordCallbackParams,
  consumeDiscordOAuthState,
  getDiscordRedirectUri
} from '../lib/discordAuth';
import { AlertTriangle, CheckCircle2, ArrowLeft, ShieldCheck, Loader2 } from 'lucide-react';

export default function DiscordCallback() {
  const { completeDiscordLogin } = useAuth();
  const navigate = useNavigate();
  const processedRef = useRef(false);

  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'non_staff' | 'error'
  const [message, setMessage] = useState('Memverifikasi token otorisasi dengan Discord Gateway...');
  const [userSummary, setUserSummary] = useState(null);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const runCallback = async () => {
      const { accessToken, expiresIn, state, error, errorDescription } =
        parseDiscordCallbackParams(window.location.hash, window.location.search);

      // Immediately strip sensitive token hash from browser address bar
      if (window.location.hash || window.location.search) {
        window.history.replaceState(null, '', window.location.pathname);
      }

      if (error) {
        setStatus('error');
        setMessage(
          error === 'access_denied'
            ? 'Otorisasi Discord dibatalkan oleh pengguna.'
            : errorDescription || `Terjadi kesalahan otorisasi Discord: ${error}`
        );
        return;
      }

      const stateInfo = consumeDiscordOAuthState(state);
      if (!stateInfo.valid) {
        setStatus('error');
        setMessage('Sesi keamanan OAuth2 (state) tidak valid atau kedaluwarsa. Silakan coba login ulang.');
        return;
      }

      if (!accessToken) {
        setStatus('error');
        setMessage('Token akses Discord tidak ditemukan pada callback. Pastikan Redirect URI sudah sesuai.');
        return;
      }

      try {
        setMessage('Mengambil profil Discord & memeriksa keanggotaan Amphoreus Universe...');
        const res = await completeDiscordLogin(accessToken, expiresIn);

        if (!res?.success) {
          setStatus('error');
          setMessage('Gagal memverifikasi akun Discord Anda.');
          return;
        }

        setUserSummary(res.user);

        if (stateInfo.mode === 'admin') {
          if (res.isStaff) {
            setStatus('success');
            setMessage(`Selamat datang kembali, ${res.user.displayName}! Mengalihkan ke Admin Dashboard...`);
            setTimeout(() => navigate('/astral-gate/control/overview', { replace: true }), 900);
          } else {
            setStatus('non_staff');
            setMessage(
              `Halo ${res.user.displayName}, akun Discord kamu berhasil login sebagai Warga, namun belum terdaftar sebagai Dewan Staff untuk mengakses Admin Dashboard.`
            );
          }
          return;
        }

        setStatus('success');
        setMessage(`Selamat datang, ${res.user.displayName}! Mengalihkan kembali ke portal...`);
        const safeTarget =
          stateInfo.returnTo && !stateInfo.returnTo.startsWith('/auth/')
            ? stateInfo.returnTo
            : '/';
        setTimeout(() => navigate(safeTarget, { replace: true }), 900);
      } catch (err) {
        setStatus('error');
        setMessage(err.message || 'Gagal menyelesaikan login Discord.');
      }
    };

    runCallback();
  }, [completeDiscordLogin, navigate]);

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
          maxWidth: '500px',
          width: '100%',
          textAlign: 'center',
          padding: '2.75rem 2rem',
          borderRadius: 'var(--radius-2xl)',
          position: 'relative',
          zIndex: 2
        }}
      >
        {status === 'loading' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Loader2 size={42} color="var(--cosmic-cyan-bright)" className="cosmic-spin" />
            </div>
            <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-gold)', letterSpacing: '0.18em', marginBottom: '0.5rem' }}>
              DISCORD OAUTH2 GATEWAY
            </div>
            <h1 className="font-serif" style={{ fontSize: '1.55rem', color: '#fff', fontWeight: 800, marginBottom: '0.75rem' }}>
              MENYINKRONKAN IDENTITAS
            </h1>
            <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.9rem', lineHeight: 1.65 }}>
              {message}
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            {userSummary?.avatarUrl ? (
              <img
                src={userSummary.avatarUrl}
                alt={userSummary.displayName}
                style={{
                  width: '76px',
                  height: '76px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--cosmic-emerald)',
                  boxShadow: '0 0 24px rgba(52, 211, 153, 0.45)',
                  margin: '0 auto 1.1rem',
                  display: 'block'
                }}
              />
            ) : (
              <CheckCircle2 size={44} color="var(--cosmic-emerald)" style={{ margin: '0 auto 1rem' }} />
            )}
            <div className="celestial-pill celestial-pill-emerald" style={{ marginBottom: '0.85rem' }}>
              <CheckCircle2 size={13} />
              <span>OTENTIKASI DISCORD BERHASIL</span>
            </div>
            <h1 className="font-serif" style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 800, marginBottom: '0.6rem' }}>
              {userSummary?.displayName || 'Selamat Datang!'}
            </h1>
            <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.88rem', lineHeight: 1.65 }}>
              {message}
            </p>
          </>
        )}

        {status === 'non_staff' && (
          <>
            {userSummary?.avatarUrl && (
              <img
                src={userSummary.avatarUrl}
                alt={userSummary.displayName}
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--cosmic-gold)',
                  margin: '0 auto 1rem',
                  display: 'block'
                }}
              />
            )}
            <div className="celestial-pill celestial-pill-gold" style={{ marginBottom: '0.85rem' }}>
              <ShieldCheck size={13} />
              <span>AKSES KHUSUS DEWAN STAFF</span>
            </div>
            <h1 className="font-serif" style={{ fontSize: '1.4rem', color: '#fff', fontWeight: 800, marginBottom: '0.75rem' }}>
              Login Berhasil Sebagai Warga
            </h1>
            <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.75rem' }}>
              {message}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/" className="astral-btn astral-btn-gold astral-btn-pill">
                <ArrowLeft size={14} />
                <span>KE BERANDA WEBSITE</span>
              </Link>
              <Link to="/astral-gate/login" className="astral-btn astral-btn-ghost astral-btn-pill">
                <span>LOGIN EMAIL ADMIN</span>
              </Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertTriangle size={42} color="var(--cosmic-crimson)" style={{ margin: '0 auto 1rem' }} />
            <h1 className="font-serif" style={{ fontSize: '1.45rem', color: '#fff', fontWeight: 800, marginBottom: '0.75rem' }}>
              Login Discord Gagal
            </h1>
            <p style={{ color: '#fecdd3', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              {message}
            </p>
            <div
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--cosmic-text-muted)',
                background: 'rgba(8, 16, 40, 0.7)',
                border: '1px solid var(--cosmic-border-dim)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem',
                marginBottom: '1.5rem',
                wordBreak: 'break-all'
              }}
            >
              Redirect URI aktif: <strong style={{ color: 'var(--cosmic-cyan-bright)' }}>{getDiscordRedirectUri()}</strong>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/" className="astral-btn astral-btn-gold astral-btn-pill">
                <ArrowLeft size={14} />
                <span>KEMBALI KE BERANDA</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
