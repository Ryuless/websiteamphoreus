import { useState } from 'react';
import { useCosmicData } from '../context/CosmicDataContext';
import { Copy, Check, Users } from 'lucide-react';

export default function GameSite() {
  const { gamesList } = useCosmicData();
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyIp = (id, ip) => {
    navigator.clipboard.writeText(ip);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Title */}
      <div style={{ marginBottom: '4rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 4rem' }}>
        <span className="cosmic-subtitle">✦ GAMING SECTORS & EXPEDITION REALMS</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          GAME SITES & REALM KOMUNITAS
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '1rem', lineHeight: '1.7', marginTop: '0.85rem' }}>
          Portal resmi realm gaming Amphoreus Universe. Terhubung dengan server Minecraft terdedikasi serta armada ekspedisi Honkai: Star Rail dan Genshin Impact.
        </p>
      </div>

      {/* Game Hub Cards with rich non-flat depth */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
        {gamesList.map((game) => (
          <div key={game.id} className="astral-frame" style={{ padding: '2.5rem', borderRadius: 'var(--radius-2xl)' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '2.75rem',
              alignItems: 'center'
            }}>
              {/* Visual Banner */}
              <div style={{
                position: 'relative',
                height: '290px',
                backgroundImage: `url(${game.bannerUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--cosmic-border-mid)',
                boxShadow: '0 12px 35px rgba(0,0,0,0.8)',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, transparent 40%, rgba(2, 5, 14, 0.95) 100%)'
                }} />

                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  backgroundColor: 'rgba(3, 7, 18, 0.92)',
                  border: '1px solid var(--cosmic-emerald)',
                  borderRadius: 'var(--radius-pill)',
                  color: 'var(--cosmic-emerald)',
                  padding: '0.35rem 0.85rem',
                  fontSize: '0.74rem',
                  fontFamily: 'var(--cosmic-font-mono)',
                  boxShadow: '0 0 16px rgba(52, 211, 153, 0.35)',
                  fontWeight: 600
                }}>
                  ● STATUS: {game.status}
                </div>

                <div style={{
                  position: 'absolute',
                  bottom: '1rem',
                  left: '1rem',
                  backgroundColor: 'rgba(5, 10, 26, 0.92)',
                  border: '1px solid var(--cosmic-border-gold)',
                  borderRadius: 'var(--radius-pill)',
                  color: 'var(--cosmic-gold-bright)',
                  padding: '0.35rem 0.95rem',
                  fontSize: '0.78rem',
                  fontFamily: 'var(--cosmic-font-mono)',
                  boxShadow: '0 0 14px var(--cosmic-gold-glow)'
                }}>
                  {game.genre}
                </div>
              </div>

              {/* Game Metadata & Actions */}
              <div>
                <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-cyan-bright)', marginBottom: '0.5rem', fontWeight: 600, letterSpacing: '0.08em' }}>
                  VERSI REALM: {game.version}
                </div>

                <h2 className="font-serif" style={{ fontSize: '2.1rem', color: '#fff', marginBottom: '0.85rem', fontWeight: 800 }}>
                  {game.name}
                </h2>

                <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.96rem', lineHeight: '1.65', marginBottom: '1.75rem' }}>
                  {game.description}
                </p>

                {/* Server IP / Address Copy Box */}
                <div style={{
                  background: 'linear-gradient(145deg, rgba(16, 28, 64, 0.85) 0%, rgba(6, 12, 28, 0.95) 100%)',
                  border: '1px solid var(--cosmic-border-mid)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.6), inset 0 1px 1px 0 rgba(255,255,255,0.15)',
                  padding: '1.1rem 1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1.75rem',
                  flexWrap: 'wrap',
                  gap: '0.85rem'
                }}>
                  <div>
                    <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', letterSpacing: '0.06em' }}>
                      SERVER ADDRESS / GUILD IDENTIFIER:
                    </div>
                    <div className="font-mono" style={{ fontSize: '1.05rem', color: '#fff', fontWeight: 700, marginTop: '0.2rem' }}>
                      {game.serverIp}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyIp(game.id, game.serverIp)}
                    className="astral-btn astral-btn-gold astral-btn-pill"
                    style={{ padding: '0.55rem 1.25rem', fontSize: '0.78rem' }}
                  >
                    {copiedId === game.id ? (
                      <>
                        <Check size={14} />
                        <span>TERSALIN!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>SALIN ALAMAT</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Features List */}
                <div style={{ marginBottom: '1.75rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold)', marginBottom: '0.65rem', fontWeight: 600 }}>
                    FITUR & SISTEM UNIK:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                    {game.features?.map((feat, i) => (
                      <span
                        key={i}
                        className="font-mono celestial-pill"
                        style={{ fontSize: '0.74rem', padding: '0.35rem 0.8rem' }}
                      >
                        ✦ {feat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom stats */}
                <div className="font-mono" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.75rem',
                  fontSize: '0.82rem',
                  color: 'var(--cosmic-text-dim)',
                  borderTop: '1px solid var(--cosmic-border-dim)',
                  paddingTop: '1.15rem'
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Users size={15} color="var(--cosmic-cyan-bright)" />
                    Pemain Aktif: <strong style={{ color: '#fff' }}>{game.activePlayers}</strong> / {game.maxPlayers}
                  </span>
                  <span>SLA KONEKSI: <strong style={{ color: 'var(--cosmic-emerald)' }}>99.9% UPTIME</strong></span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
