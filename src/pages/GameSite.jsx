import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCosmicData } from '../context/CosmicDataContext';
import { Copy, Check, Users, ArrowRight, Radio, Server, Sparkles, Newspaper, Gamepad2 } from 'lucide-react';

export default function GameSite() {
  const { gamesList, gameFeeds } = useCosmicData();
  const [copiedId, setCopiedId] = useState(null);
  const navigate = useNavigate();

  const minecraftGame = gamesList.find((g) => g.id === 'minecraft');
  const otherGames = gamesList.filter((g) => g.id !== 'minecraft');
  const totalOfficialFeeds = (gameFeeds || []).filter((f) => f.gameId !== 'minecraft').length;

  const handleCopyIp = (e, id, ip) => {
    e.stopPropagation();
    navigator.clipboard.writeText(ip);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Title */}
      <div style={{ marginBottom: '3.75rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 3.75rem' }}>
        <span className="cosmic-subtitle">✦ GAMING SECTORS & EXPEDITION REALMS</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          GAME REALMS KOMUNITAS
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '1rem', lineHeight: '1.7', marginTop: '0.85rem' }}>
          Pilih portal **Minecraft Amphoreus Universe** untuk informasi server terdedikasi, atau buka **Official Game News** untuk mengakses seluruh daftar divisi game beserta pengumuman resmi Discord masing-masing.
        </p>
      </div>

      {/* Two Main Realm Portals */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
        {/* PORTAL 1: DEDICATED MINECRAFT SERVER */}
        {minecraftGame && (
          <div
            onClick={() => navigate('/games/minecraft')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate('/games/minecraft');
              }
            }}
            className="astral-frame astral-frame-gold game-realm-card"
            style={{ padding: '2.35rem', borderRadius: 'var(--radius-2xl)', cursor: 'pointer' }}
          >
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '2.5rem',
              alignItems: 'center'
            }}>
              {/* Visual Banner */}
              <div style={{
                position: 'relative',
                height: '285px',
                backgroundImage: `url(${minecraftGame.bannerUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--cosmic-border-gold)',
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
                  fontWeight: 600
                }}>
                  ● STATUS: {minecraftGame.status}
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
                  fontSize: '0.76rem',
                  fontFamily: 'var(--cosmic-font-mono)'
                }}>
                  {minecraftGame.genre}
                </div>
              </div>

              {/* Metadata */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                  <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.68rem' }}>
                    <Server size={12} />
                    <span>SERVER MINECRAFT KHUSUS</span>
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-cyan-bright)', fontWeight: 600 }}>
                    VERSI: {minecraftGame.version}
                  </span>
                </div>

                <h2 className="font-serif" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.15rem)', color: '#fff', marginBottom: '0.75rem', fontWeight: 800 }}>
                  {minecraftGame.name}
                </h2>

                <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '1.4rem' }}>
                  {minecraftGame.description}
                </p>

                {minecraftGame.serverIp && (
                  <div style={{
                    background: 'linear-gradient(145deg, rgba(16, 28, 64, 0.85) 0%, rgba(6, 12, 28, 0.95) 100%)',
                    border: '1px solid var(--cosmic-border-gold)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '0.95rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1.35rem',
                    flexWrap: 'wrap',
                    gap: '0.8rem'
                  }}>
                    <div>
                      <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-text-dim)' }}>
                        ALAMAT SERVER MINECRAFT:
                      </div>
                      <div className="font-mono" style={{ fontSize: '1.05rem', color: '#fff', fontWeight: 700 }}>
                        {minecraftGame.serverIp}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleCopyIp(e, minecraftGame.id, minecraftGame.serverIp)}
                      className="astral-btn astral-btn-ghost astral-btn-pill"
                      style={{ padding: '0.45rem 1rem', fontSize: '0.74rem' }}
                    >
                      {copiedId === minecraftGame.id ? <><Check size={14} color="var(--cosmic-emerald)" /><span>TERSALIN!</span></> : <><Copy size={14} /><span>SALIN IP</span></>}
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--cosmic-border-dim)', paddingTop: '1rem' }}>
                  <span className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', color: 'var(--cosmic-text-dim)' }}>
                    <Users size={15} color="var(--cosmic-cyan-bright)" />
                    Kapasitas: <strong style={{ color: '#fff' }}>{minecraftGame.activePlayers ?? 0}</strong> / {minecraftGame.maxPlayers ?? 150}
                  </span>
                  <Link
                    to="/games/minecraft"
                    onClick={(e) => e.stopPropagation()}
                    className="astral-btn astral-btn-gold astral-btn-pill"
                    style={{ padding: '0.62rem 1.4rem', fontSize: '0.78rem' }}
                  >
                    <span>BUKA PORTAL MINECRAFT</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PORTAL 2: OFFICIAL GAME NEWS (ALL NON-MINECRAFT GAME MENUS IN 1 DEDICATED PAGE) */}
        <div
          onClick={() => navigate('/games/official-news')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/games/official-news');
            }
          }}
          className="astral-frame game-realm-card"
          style={{
            padding: '2.35rem',
            borderRadius: 'var(--radius-2xl)',
            cursor: 'pointer',
            background: 'linear-gradient(150deg, rgba(16, 30, 68, 0.88) 0%, rgba(5, 10, 26, 0.96) 100%)',
            border: '1px solid var(--cosmic-border-bright)'
          }}
        >
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center'
          }}>
            {/* Visual Collage Banner */}
            <div style={{
              position: 'relative',
              height: '285px',
              backgroundImage: 'url(https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80)',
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
                background: 'linear-gradient(180deg, rgba(4, 10, 28, 0.25) 0%, rgba(2, 5, 14, 0.96) 100%)'
              }} />
              <div style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                backgroundColor: 'rgba(3, 7, 18, 0.92)',
                border: '1px solid var(--cosmic-cyan)',
                borderRadius: 'var(--radius-pill)',
                color: 'var(--cosmic-cyan-bright)',
                padding: '0.35rem 0.85rem',
                fontSize: '0.72rem',
                fontFamily: 'var(--cosmic-font-mono)',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}>
                <Gamepad2 size={13} />
                <span>{otherGames.length} DIVISI GAME</span>
              </div>
              <div style={{
                position: 'absolute',
                bottom: '1rem',
                left: '1rem',
                right: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap'
              }}>
                <span className="celestial-pill celestial-pill-emerald" style={{ backgroundColor: 'rgba(3, 7, 18, 0.9)', fontSize: '0.7rem' }}>
                  <Radio size={12} />
                  <span>{totalOfficialFeeds} TRANSMISI OFFICIAL TERSINKRON</span>
                </span>
              </div>
            </div>

            {/* Right Metadata */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                <span className="celestial-pill" style={{ fontSize: '0.68rem' }}>
                  <Newspaper size={12} />
                  <span>PORTAL OFFICIAL NEWS</span>
                </span>
                <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.68rem' }}>
                  <Sparkles size={11} />
                  <span>SELURUH GAME NON-MINECRAFT</span>
                </span>
              </div>

              <h2 className="font-serif" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.15rem)', color: '#fff', marginBottom: '0.75rem', fontWeight: 800 }}>
                OFFICIAL GAME NEWS HUB
              </h2>

              <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '1.35rem' }}>
                Seluruh menu divisi game selain Minecraft dikumpulkan dalam satu halaman khusus <strong>Official News</strong>. Buka halaman ini lalu pilih game yang ingin Anda lihat untuk membaca seluruh update resmi langsung dari Discord official game tersebut.
              </p>

              {/* Preview Chips of Included Games */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-gold)', marginBottom: '0.55rem', fontWeight: 700, letterSpacing: '0.08em' }}>
                  DAFTAR GAME DI DALAM PORTAL INI:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {otherGames.map((g) => (
                    <span
                      key={g.id}
                      className="celestial-pill"
                      style={{ fontSize: '0.7rem', padding: '0.3rem 0.75rem' }}
                    >
                      ✦ {g.name}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--cosmic-border-dim)', paddingTop: '1rem' }}>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-text-dim)' }}>
                  Pilih game di dalam halaman Official News
                </span>
                <Link
                  to="/games/official-news"
                  onClick={(e) => e.stopPropagation()}
                  className="astral-btn astral-btn-pill"
                  style={{ padding: '0.65rem 1.45rem', fontSize: '0.78rem' }}
                >
                  <span>MASUK KE OFFICIAL NEWS</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
