import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCosmicData } from '../context/CosmicDataContext';
import { ArrowLeft, ArrowRight, Radio, Search, Gamepad2, Hash } from 'lucide-react';

export default function OfficialGameNewsPage() {
  const { gamesList, gameFeeds } = useCosmicData();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const otherGames = useMemo(
    () => (gamesList || []).filter((g) => g.id !== 'minecraft'),
    [gamesList]
  );

  const filteredGames = otherGames.filter((game) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (game.name || '').toLowerCase().includes(q) ||
      (game.genre || '').toLowerCase().includes(q) ||
      (game.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="celestial-container" style={{ padding: '2.75rem 1.85rem 6rem' }}>
      {/* Top Back Navigation */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <Link
          to="/games"
          className="astral-btn astral-btn-ghost astral-btn-pill"
          style={{ padding: '0.5rem 1.15rem', fontSize: '0.78rem' }}
        >
          <ArrowLeft size={15} />
          <span>KEMBALI KE GAME REALMS</span>
        </Link>

        <span className="celestial-pill celestial-pill-emerald">
          <Gamepad2 size={13} />
          <span>{otherGames.length} MENU GAME TERSEDIA</span>
        </span>
      </div>

      {/* Hero Header */}
      <div style={{ textAlign: 'center', maxWidth: '880px', margin: '0 auto 2.5rem' }}>
        <span className="cosmic-subtitle">✦ OFFICIAL GAME NEWS DIRECTORY</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2rem, 4.4vw, 3.2rem)' }}>
          OFFICIAL GAME NEWS
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.98rem', lineHeight: 1.7, marginTop: '0.75rem' }}>
          Pilih salah satu game di bawah ini untuk membuka halaman berita, patch notes, dan pengumuman resmi yang diteruskan langsung dari server Discord official game tersebut.
        </p>

        {/* Search Input */}
        <div style={{ position: 'relative', maxWidth: '420px', margin: '1.65rem auto 0' }}>
          <Search
            size={15}
            color="var(--cosmic-text-muted)"
            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="cosmic-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari game (Wuthering Waves, MLBB, ZZZ, HOK...)"
            style={{ padding: '0.68rem 1rem 0.68rem 2.55rem', borderRadius: 'var(--radius-pill)', fontSize: '0.88rem' }}
          />
        </div>
      </div>

      {/* All Non-Minecraft Game Menu Cards Grid */}
      {filteredGames.length === 0 ? (
        <div className="astral-frame" style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)' }}>
          ✦ GAME TIDAK DITEMUKAN UNTUK PENCARIAN &ldquo;{searchQuery}&rdquo; ✦
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.85rem'
          }}
        >
          {filteredGames.map((game) => {
            const feedCount = (gameFeeds || []).filter((f) => f.gameId === game.id).length;

            return (
              <div
                key={game.id}
                onClick={() => navigate(`/games/official-news/${encodeURIComponent(game.id)}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/games/official-news/${encodeURIComponent(game.id)}`);
                  }
                }}
                className="astral-frame game-realm-card"
                style={{
                  padding: '1.5rem',
                  borderRadius: 'var(--radius-xl)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  {/* Banner */}
                  <div
                    style={{
                      position: 'relative',
                      height: '190px',
                      backgroundImage: `url(${game.bannerUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--cosmic-border-dim)',
                      marginBottom: '1.25rem',
                      overflow: 'hidden'
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, transparent 35%, rgba(2, 5, 14, 0.94) 100%)'
                      }}
                    />

                    <span
                      className="celestial-pill celestial-pill-emerald"
                      style={{
                        position: 'absolute',
                        top: '0.75rem',
                        right: '0.75rem',
                        fontSize: '0.64rem',
                        backgroundColor: 'rgba(3, 7, 18, 0.9)'
                      }}
                    >
                      <Radio size={10} />
                      <span>{feedCount > 0 ? `${feedCount} UPDATE` : 'OFFICIAL FEED'}</span>
                    </span>

                    <span
                      className="celestial-pill celestial-pill-gold"
                      style={{
                        position: 'absolute',
                        bottom: '0.75rem',
                        left: '0.75rem',
                        fontSize: '0.66rem',
                        backgroundColor: 'rgba(5, 10, 26, 0.92)'
                      }}
                    >
                      {game.genre}
                    </span>
                  </div>

                  <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-cyan-bright)', marginBottom: '0.3rem', fontWeight: 600 }}>
                    {game.status} • {game.version}
                  </div>

                  <h2 className="font-serif" style={{ fontSize: '1.45rem', color: '#fff', fontWeight: 800, marginBottom: '0.6rem' }}>
                    {game.name}
                  </h2>

                  <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '1.15rem' }}>
                    {game.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.25rem' }}>
                    {(game.features || []).slice(0, 3).map((feat, i) => (
                      <span key={i} className="celestial-pill" style={{ fontSize: '0.66rem', padding: '0.26rem 0.65rem' }}>
                        ✦ {feat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div
                  style={{
                    borderTop: '1px solid var(--cosmic-border-dim)',
                    paddingTop: '0.95rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    flexWrap: 'wrap'
                  }}
                >
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Hash size={12} color="var(--cosmic-cyan)" />
                    <span>{game.discordChannelName || game.discordChannel || game.serverIp || 'Official Channel'}</span>
                  </span>

                  <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold-bright)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                    <span>LIHAT INFORMASI</span>
                    <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
