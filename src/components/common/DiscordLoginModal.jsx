import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCosmicData } from '../../context/CosmicDataContext';
import { getDiscordRedirectUri } from '../../lib/discordAuth';
import CosmicModal from './CosmicModal';
import {
  ExternalLink,
  Sparkles,
  HelpCircle
} from 'lucide-react';

export default function DiscordLoginModal({ isOpen, onClose, mode = 'public' }) {
  const { loginWithDiscord } = useAuth();
  const { serverProfile } = useCosmicData();
  const [showRedirectHelp, setShowRedirectHelp] = useState(false);

  const handleOAuthLogin = () => {
    loginWithDiscord({
      returnTo: mode === 'admin' ? '/astral-gate/control/overview' : window.location.pathname,
      mode
    });
  };

  return (
    <CosmicModal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'admin' ? 'Login Staff via Discord' : 'Masuk dengan Akun Discord'}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Main OAuth2 Direct Action */}
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(16, 28, 64, 0.85) 0%, rgba(6, 12, 28, 0.94) 100%)',
            border: '1px solid var(--cosmic-border-mid)',
            borderRadius: 'var(--radius-xl)',
            padding: '1.5rem',
            textAlign: 'center'
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'rgba(88, 101, 242, 0.15)',
              border: '1px solid rgba(88, 101, 242, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.15rem',
              color: '#5865F2'
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
            </svg>
          </div>

          <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 800, marginBottom: '0.45rem' }}>
            {mode === 'admin' ? 'Otorisasi Dewan Staff' : 'Masuk Langsung via Discord'}
          </h3>

          <p style={{ fontSize: '0.86rem', color: 'var(--cosmic-silver)', lineHeight: 1.6, marginBottom: '1.35rem' }}>
            Website Amphoreus Universe menggunakan <strong>Discord OAuth2 Resmi</strong>. Masuk instan 1-klik secara aman tanpa perlu kode sesi atau menyimpan kredensial di database.
          </p>

          <button
            type="button"
            onClick={handleOAuthLogin}
            className="discord-oauth-btn"
            style={{ width: '100%', justifyContent: 'center', padding: '0.9rem 1.25rem', fontSize: '0.88rem' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
            </svg>
            <span>LANJUTKAN KE DISCORD LOGIN</span>
          </button>
        </div>

        {/* Server Discord Link */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--cosmic-border-dim)' }}>
          <button
            type="button"
            onClick={() => setShowRedirectHelp((v) => !v)}
            className="font-mono"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--cosmic-text-muted)',
              fontSize: '0.72rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <HelpCircle size={13} />
            <span>{showRedirectHelp ? 'Tutup bantuan redirect' : 'Bantuan Redirect URI'}</span>
          </button>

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
            <Sparkles size={12} />
            <span>Gabung Discord {serverProfile.name}</span>
            <ExternalLink size={12} />
          </a>
        </div>

        {showRedirectHelp && (
          <div
            className="font-mono"
            style={{
              fontSize: '0.72rem',
              color: 'var(--cosmic-text-dim)',
              background: 'rgba(8, 16, 40, 0.75)',
              border: '1px solid var(--cosmic-border-dim)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem',
              lineHeight: 1.65
            }}
          >
            Pastikan URI berikut sudah ditambahkan di Discord Developer Portal &gt; OAuth2 &gt; Redirects:
            <code style={{ display: 'block', margin: '0.45rem 0', padding: '0.35rem 0.55rem', background: '#020617', borderRadius: '4px', color: 'var(--cosmic-cyan-bright)', wordBreak: 'break-all' }}>
              {getDiscordRedirectUri()}
            </code>
          </div>
        )}
      </div>
    </CosmicModal>
  );
}
