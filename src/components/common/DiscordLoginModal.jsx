import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, setDoc, onSnapshot, deleteDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCosmicData } from '../../context/CosmicDataContext';
import { getDiscordRedirectUri } from '../../lib/discordAuth';
import CosmicModal from './CosmicModal';
import {
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  AlertTriangle
} from 'lucide-react';

function generateLoginCode() {
  const digits = new Uint32Array(1);
  window.crypto.getRandomValues(digits);
  const num = (digits[0] % 9000) + 1000;
  return `AMP-${num}`;
}

export default function DiscordLoginModal({ isOpen, onClose, mode = 'public' }) {
  const { completeBotDiscordLogin, loginWithDiscord } = useAuth();
  const { serverProfile } = useCosmicData();
  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [status, setStatus] = useState('creating'); // 'creating' | 'waiting' | 'verified' | 'non_staff' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [showOAuthHelp, setShowOAuthHelp] = useState(false);

  const createSession = useCallback(async () => {
    setStatus('creating');
    setErrorMsg('');
    setVerifiedUser(null);

    const newCode = generateLoginCode();
    try {
      await setDoc(doc(db, 'discord_login_sessions', newCode), {
        code: newCode,
        mode,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        expiresAt: Date.now() + 5 * 60 * 1000
      });
      setCode(newCode);
      setStatus('waiting');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message || 'Gagal membuat sesi login di Firestore.');
    }
  }, [mode]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const initCode = generateLoginCode();
    setDoc(doc(db, 'discord_login_sessions', initCode), {
      code: initCode,
      mode,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      expiresAt: Date.now() + 5 * 60 * 1000
    })
      .then(() => {
        if (!cancelled) {
          setCode(initCode);
          setStatus('waiting');
          setErrorMsg('');
          setVerifiedUser(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setStatus('error');
          setErrorMsg(err.message || 'Gagal membuat sesi login di Firestore.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, mode]);

  // Realtime Firestore listener waiting for the Discord Bot /login command
  useEffect(() => {
    if (!isOpen || !code || status !== 'waiting') return;

    const sessionRef = doc(db, 'discord_login_sessions', code);
    const unsub = onSnapshot(
      sessionRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        if (data.status === 'VERIFIED' && data.user) {
          const res = completeBotDiscordLogin(data.user);
          setVerifiedUser(data.user);
          // Clean up consumed session doc
          deleteDoc(sessionRef).catch(() => {});

          if (mode === 'admin' && !res.isStaff) {
            setStatus('non_staff');
            return;
          }

          setStatus('verified');
          setTimeout(() => {
            onClose();
            if (mode === 'admin' && res.isStaff) {
              navigate('/astral-gate/control/overview');
            }
          }, 1100);
        }
      },
      (err) => {
        setStatus('error');
        setErrorMsg(err.message || 'Koneksi realtime terputus.');
      }
    );

    return () => unsub();
  }, [isOpen, code, status, mode, completeBotDiscordLogin, onClose, navigate]);

  const handleCopy = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <CosmicModal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'admin' ? 'Login Staff via Discord' : 'Masuk dengan Akun Discord'}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {status === 'verified' && verifiedUser ? (
          <div style={{ textAlign: 'center', padding: '1.25rem 0.5rem' }}>
            <img
              src={verifiedUser.avatarUrl}
              alt={verifiedUser.displayName}
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid var(--cosmic-emerald)',
                boxShadow: '0 0 24px rgba(52, 211, 153, 0.5)',
                margin: '0 auto 1rem',
                display: 'block'
              }}
            />
            <div className="celestial-pill celestial-pill-emerald" style={{ marginBottom: '0.75rem' }}>
              <CheckCircle2 size={13} />
              <span>LOGIN BERHASIL!</span>
            </div>
            <h3 className="font-serif" style={{ fontSize: '1.4rem', color: '#fff', fontWeight: 800 }}>
              Selamat Datang, {verifiedUser.displayName}!
            </h3>
            <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.86rem', marginTop: '0.45rem' }}>
              {verifiedUser.isStaff
                ? `Terverifikasi sebagai Dewan Staff (${verifiedUser.staffTier}). Mengarahkan...`
                : 'Terverifikasi sebagai Warga Amphoreus Universe.'}
            </p>
          </div>
        ) : status === 'non_staff' && verifiedUser ? (
          <div style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
            <img
              src={verifiedUser.avatarUrl}
              alt={verifiedUser.displayName}
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid var(--cosmic-gold)',
                margin: '0 auto 0.9rem',
                display: 'block'
              }}
            />
            <div className="celestial-pill celestial-pill-gold" style={{ marginBottom: '0.75rem' }}>
              <ShieldCheck size={13} />
              <span>AKSES KHUSUS STAFF</span>
            </div>
            <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              Halo <strong>{verifiedUser.displayName}</strong>, akun Discord kamu sudah login sebagai <strong>Warga</strong>, namun belum terdaftar sebagai Dewan Staff untuk membuka Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/');
              }}
              className="astral-btn astral-btn-gold astral-btn-pill"
            >
              KEMBALI KE BERANDA
            </button>
          </div>
        ) : (
          <>
            {/* Step-by-step Discord Bot Instant Verification */}
            <div
              style={{
                background: 'linear-gradient(145deg, rgba(16, 28, 64, 0.85) 0%, rgba(6, 12, 28, 0.94) 100%)',
                border: '1px solid var(--cosmic-border-mid)',
                borderRadius: 'var(--radius-xl)',
                padding: '1.35rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
                <span className="celestial-pill celestial-pill-emerald" style={{ fontSize: '0.66rem' }}>
                  <span className="telemetry-pulse" />
                  <span>VERIFIKASI INSTAN VIA BOT DISCORD</span>
                </span>
                <button
                  type="button"
                  onClick={createSession}
                  className="font-mono"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--cosmic-cyan-bright)',
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <RefreshCw size={12} />
                  <span>Buat Kode Baru</span>
                </button>
              </div>

              <p style={{ fontSize: '0.86rem', color: 'var(--cosmic-silver)', lineHeight: 1.6, marginBottom: '1rem' }}>
                Ketik perintah <strong style={{ color: '#fff' }}>/login</strong> di server Discord <strong>Amphoreus Universe</strong> lalu masukkan kode di bawah ini. Website akan otomatis login dalam 1 detik!
              </p>

              {status === 'error' ? (
                <div style={{ color: '#fecdd3', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <AlertTriangle size={16} color="var(--cosmic-crimson)" />
                  <span>{errorMsg}</span>
                </div>
              ) : (
                <div
                  style={{
                    background: 'rgba(3, 7, 18, 0.92)',
                    border: '1px solid var(--cosmic-border-gold)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1rem 1.15rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.85rem',
                    marginBottom: '1rem'
                  }}
                >
                  <div>
                    <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--cosmic-text-muted)', letterSpacing: '0.12em' }}>
                      KODE VERIFIKASI DISCORD
                    </div>
                    <div
                      className="font-mono"
                      style={{
                        fontSize: '1.6rem',
                        fontWeight: 800,
                        color: 'var(--cosmic-gold-bright)',
                        letterSpacing: '0.14em',
                        marginTop: '0.15rem'
                      }}
                    >
                      {code || 'MEMUAT...'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => handleCopy('code', code)}
                      disabled={!code}
                      className="astral-btn astral-btn-gold astral-btn-pill"
                      style={{ padding: '0.48rem 1rem', fontSize: '0.74rem' }}
                    >
                      {copiedKey === 'code' ? <><Check size={13} /><span>TERSALIN!</span></> : <><Copy size={13} /><span>SALIN KODE</span></>}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy('cmd', `/login ${code}`)}
                      disabled={!code}
                      className="astral-btn astral-btn-ghost astral-btn-pill"
                      style={{ padding: '0.48rem 0.9rem', fontSize: '0.72rem' }}
                    >
                      {copiedKey === 'cmd' ? <><Check size={13} /><span>TERSALIN!</span></> : <span>SALIN /login</span>}
                    </button>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-cyan-bright)', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Loader2 size={13} className="cosmic-spin" />
                  <span>Menunggu verifikasi /login dari Discord...</span>
                </div>

                <a
                  href={serverProfile.discordInviteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono"
                  style={{
                    fontSize: '0.74rem',
                    color: 'var(--cosmic-gold-bright)',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontWeight: 600
                  }}
                >
                  <span>Buka Server Discord</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--cosmic-border-dim)' }} />
              <span className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--cosmic-text-muted)' }}>
                ATAU OAUTH2 REDIRECT
              </span>
              <div style={{ flex: 1, height: '1px', background: 'var(--cosmic-border-dim)' }} />
            </div>

            {/* Secondary: Direct Discord OAuth2 Redirect */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <button
                type="button"
                onClick={() =>
                  loginWithDiscord({
                    returnTo: mode === 'admin' ? '/astral-gate/control/overview' : window.location.pathname,
                    mode
                  })
                }
                className="discord-oauth-btn"
                style={{ width: '100%', justifyContent: 'center', padding: '0.78rem 1rem' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
                <span>Lanjutkan via Discord OAuth2 Redirect</span>
              </button>

              <button
                type="button"
                onClick={() => setShowOAuthHelp((v) => !v)}
                className="font-mono"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--cosmic-text-muted)',
                  fontSize: '0.68rem',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                {showOAuthHelp ? 'Sembunyikan info Redirect URI' : 'OAuth2 muncul Invalid redirect_uri? Lihat cara aktifkannya'}
              </button>

              {showOAuthHelp && (
                <div
                  className="font-mono"
                  style={{
                    fontSize: '0.7rem',
                    color: 'var(--cosmic-text-dim)',
                    background: 'rgba(8, 16, 40, 0.75)',
                    border: '1px solid var(--cosmic-border-dim)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.85rem',
                    lineHeight: 1.65,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem'
                  }}
                >
                  <div>
                    1. Buka{' '}
                    <a
                      href="https://discord.com/developers/applications/1563855771563991050/oauth2"
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--cosmic-gold-bright)', textDecoration: 'underline' }}
                    >
                      Discord Developer Portal → OAuth2
                    </a>
                  </div>
                  <div>2. Cari bagian <strong>Redirects</strong> lalu klik <strong>Add Redirect</strong></div>
                  <div>3. Tempel URL di bawah lalu klik <strong>Save Changes</strong>:</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', background: 'rgba(2, 5, 14, 0.8)', padding: '0.45rem 0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--cosmic-border-mid)' }}>
                    <span style={{ color: 'var(--cosmic-cyan-bright)', wordBreak: 'break-all', fontWeight: 700 }}>
                      {getDiscordRedirectUri()}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('redirect', getDiscordRedirectUri())}
                      className="astral-btn astral-btn-ghost astral-btn-pill"
                      style={{ padding: '0.25rem 0.6rem', fontSize: '0.66rem', minHeight: '28px', flexShrink: 0 }}
                    >
                      {copiedKey === 'redirect' ? 'Tersalin!' : 'Salin'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </CosmicModal>
  );
}
