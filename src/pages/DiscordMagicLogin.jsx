import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, CheckCircle2, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';

export default function DiscordMagicLogin() {
  const { completeBotDiscordLogin } = useAuth();
  const navigate = useNavigate();
  const processedRef = useRef(false);

  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('Memverifikasi tautan akses cepat Admin Dashboard dari Discord...');
  const [staffUser, setStaffUser] = useState(null);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const verifyMagicToken = async () => {
      const params = new URLSearchParams(window.location.search);
      const token = (params.get('token') || '').trim();

      // Strip sensitive one-time token from browser address bar immediately
      if (window.location.search) {
        window.history.replaceState(null, '', window.location.pathname);
      }

      if (!token) {
        setStatus('error');
        setMessage('Token akses `/dashboard` tidak ditemukan. Silakan jalankan ulang perintah `/dashboard` di Discord.');
        return;
      }

      try {
        const sessionRef = doc(db, 'discord_login_sessions', token);
        const snap = await getDoc(sessionRef);

        if (!snap.exists()) {
          setStatus('error');
          setMessage('Tautan `/dashboard` sudah pernah digunakan atau tidak valid. Jalankan `/dashboard` lagi di Discord untuk mendapatkan tautan baru.');
          return;
        }

        const data = snap.data();

        // Always delete immediately so the magic token is strictly single-use
        await deleteDoc(sessionRef).catch(() => {});

        if (data.expiresAt && Date.now() > data.expiresAt) {
          setStatus('error');
          setMessage('Tautan `/dashboard` sudah kedaluwarsa (batas waktu 3 menit). Jalankan `/dashboard` lagi di Discord.');
          return;
        }

        if (data.type !== 'dashboard_magic' || !data.user?.isStaff) {
          setStatus('error');
          setMessage('Otoritas Dewan Staff tidak terverifikasi untuk tautan ini.');
          return;
        }

        completeBotDiscordLogin(data.user);
        setStaffUser(data.user);
        setStatus('success');
        setMessage(`Otoritas ${data.user.staffTier || 'Staff'} terverifikasi! Mengarahkan ke Admin Dashboard...`);

        setTimeout(() => {
          navigate('/astral-gate/control/overview', { replace: true });
        }, 700);
      } catch (err) {
        setStatus('error');
        setMessage(err.message || 'Gagal memverifikasi token akses dari Discord.');
      }
    };

    verifyMagicToken();
  }, [completeBotDiscordLogin, navigate]);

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
          borderRadius: 'var(--radius-2xl)',
          position: 'relative',
          zIndex: 2
        }}
      >
        {status === 'loading' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Loader2 size={42} color="var(--cosmic-gold-bright)" className="cosmic-spin" />
            </div>
            <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-gold)', letterSpacing: '0.18em', marginBottom: '0.5rem' }}>
              ASTRAL CONTROL NEXUS // /DASHBOARD
            </div>
            <h1 className="font-serif" style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 800, marginBottom: '0.7rem' }}>
              MEMBUKA GERBANG ADMIN
            </h1>
            <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.9rem', lineHeight: 1.65 }}>
              {message}
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            {staffUser?.avatarUrl ? (
              <img
                src={staffUser.avatarUrl}
                alt={staffUser.displayName}
                style={{
                  width: '76px',
                  height: '76px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--cosmic-gold)',
                  boxShadow: '0 0 24px var(--cosmic-gold-glow)',
                  margin: '0 auto 1rem',
                  display: 'block'
                }}
              />
            ) : (
              <CheckCircle2 size={44} color="var(--cosmic-emerald)" style={{ margin: '0 auto 1rem' }} />
            )}
            <div className="celestial-pill celestial-pill-gold" style={{ marginBottom: '0.8rem' }}>
              <ShieldCheck size={13} />
              <span>DEWAN STAFF TERVERIFIKASI</span>
            </div>
            <h1 className="font-serif" style={{ fontSize: '1.45rem', color: '#fff', fontWeight: 800, marginBottom: '0.55rem' }}>
              Selamat Datang, {staffUser?.displayName || 'Staff'}!
            </h1>
            <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.88rem', lineHeight: 1.65 }}>
              {message}
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertTriangle size={42} color="var(--cosmic-crimson)" style={{ margin: '0 auto 1rem' }} />
            <h1 className="font-serif" style={{ fontSize: '1.4rem', color: '#fff', fontWeight: 800, marginBottom: '0.75rem' }}>
              Tautan Dashboard Tidak Berlaku
            </h1>
            <p style={{ color: '#fecdd3', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.75rem' }}>
              {message}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/astral-gate/login" className="astral-btn astral-btn-gold astral-btn-pill">
                <span>BUKA HALAMAN LOGIN ADMIN</span>
              </Link>
              <Link to="/" className="astral-btn astral-btn-ghost astral-btn-pill">
                <ArrowLeft size={14} />
                <span>BERANDA</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
