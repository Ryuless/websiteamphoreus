import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCosmicData } from '../context/CosmicDataContext';
import CosmicModal from '../components/common/CosmicModal';
import {
  ArrowLeft,
  Radio,
  Calendar,
  ExternalLink,
  Sparkles,
  Hash,
  Copy,
  Check,
  Search,
  ArrowRight,
  Server
} from 'lucide-react';

export default function GameRealmDetailPage() {
  const { gameId } = useParams();
  const { gamesList, gameFeeds } = useCosmicData();
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [timeFilter, setTimeFilter] = useState('all'); // 'all' | '30d' | '7d'
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [nowTimestamp] = useState(() => new Date().getTime());

  const game = gamesList.find((g) => g.id === gameId);

  if (!game) {
    return (
      <div className="celestial-container" style={{ padding: '5rem 1.85rem', textAlign: 'center' }}>
        <div className="astral-frame" style={{ maxWidth: '620px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-gold)', marginBottom: '0.75rem' }}>
            ✦ SECTOR NOT FOUND
          </div>
          <h1 className="font-serif" style={{ fontSize: '1.8rem', color: '#fff', marginBottom: '1rem' }}>
            Realm Game Tidak Ditemukan
          </h1>
          <p style={{ color: 'var(--cosmic-text-dim)', marginBottom: '2rem', lineHeight: 1.65 }}>
            Realm game yang kamu cari belum terdaftar atau telah dipindahkan oleh Dewan Staff.
          </p>
          <Link to="/games/official-news" className="astral-btn astral-btn-gold astral-btn-pill">
            <ArrowLeft size={15} />
            <span>KEMBALI KE OFFICIAL GAME NEWS</span>
          </Link>
        </div>
      </div>
    );
  }

  const isWithinDays = (dateInput, days) => {
    if (!dateInput) return false;
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return false;
    const diffDays = (nowTimestamp - d.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= days;
  };

  const feedsForGame = (gameFeeds || [])
    .filter((f) => f.gameId === game.id)
    .filter((f) => {
      if (timeFilter === '7d') return isWithinDays(f.timestamp || f.date, 7);
      if (timeFilter === '30d') return isWithinDays(f.timestamp || f.date, 30);
      return true;
    })
    .filter((f) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (f.title || '').toLowerCase().includes(q) ||
        (f.content || '').toLowerCase().includes(q) ||
        (f.authorName || '').toLowerCase().includes(q)
      );
    });

  const handleCopyAddress = () => {
    if (!game.serverIp) return;
    navigator.clipboard.writeText(game.serverIp);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const formatDateTime = (ts, fallbackDate) => {
    const d = new Date(ts || fallbackDate);
    if (isNaN(d.getTime())) return fallbackDate || '-';
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="celestial-container" style={{ padding: '2.5rem 1.85rem 6rem' }}>
      {/* Back Button */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <Link
          to="/games/official-news"
          className="astral-btn astral-btn-ghost astral-btn-pill"
          style={{ padding: '0.5rem 1.15rem', fontSize: '0.78rem' }}
        >
          <ArrowLeft size={15} />
          <span>KEMBALI KE OFFICIAL GAME NEWS</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          {game.id === 'minecraft' && (
            <Link
              to="/games/minecraft"
              className="astral-btn astral-btn-gold astral-btn-pill"
              style={{ padding: '0.45rem 1rem', fontSize: '0.74rem' }}
            >
              <Server size={13} />
              <span>INFO SERVER MINECRAFT</span>
            </Link>
          )}
          {(game.discordChannelName || game.discordChannel) && (
            <span className="celestial-pill celestial-pill-emerald">
              <Hash size={13} />
              <span>CHANNEL FEED: {game.discordChannelName || game.discordChannel}</span>
            </span>
          )}
        </div>
      </div>

      {/* Hero Banner */}
      <div
        className="astral-frame"
        style={{
          padding: 0,
          borderRadius: 'var(--radius-2xl)',
          overflow: 'hidden',
          marginBottom: '2.75rem'
        }}
      >
        <div
          style={{
            position: 'relative',
            minHeight: '280px',
            backgroundImage: `url(${game.bannerUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: '2.5rem'
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(2, 5, 14, 0.32) 0%, rgba(2, 5, 14, 0.8) 55%, rgba(2, 5, 14, 0.98) 100%)'
            }}
          />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
              <span className="celestial-pill celestial-pill-gold">
                <Sparkles size={12} />
                <span>{game.genre}</span>
              </span>
              <span className="celestial-pill celestial-pill-emerald">
                ● {game.status || 'ACTIVE'}
              </span>
              <span className="celestial-pill">
                <Radio size={12} />
                <span>OFFICIAL DISCORD FEED LIVE</span>
              </span>
            </div>

            <h1 className="font-serif" style={{ fontSize: 'clamp(1.85rem, 4vw, 3rem)', color: '#fff', fontWeight: 900, marginBottom: '0.7rem' }}>
              {game.name}
            </h1>

            <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.96rem', lineHeight: 1.7, maxWidth: '820px', marginBottom: '1.25rem' }}>
              {game.description}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
              {game.serverIp && (
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="astral-btn astral-btn-ghost astral-btn-pill"
                  style={{ padding: '0.45rem 1rem', fontSize: '0.76rem' }}
                >
                  {copied ? <Check size={13} color="var(--cosmic-emerald)" /> : <Copy size={13} />}
                  <span>{copied ? 'TERSALIN!' : game.serverIp}</span>
                </button>
              )}
              {(game.features || []).map((feat, i) => (
                <span key={i} className="celestial-pill" style={{ fontSize: '0.7rem' }}>
                  ✦ {feat}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Feed Header & Filter Controls */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '2rem',
          borderBottom: '1px solid var(--cosmic-border-dim)',
          paddingBottom: '1.25rem'
        }}
      >
        <div>
          <span className="cosmic-subtitle">✦ OFFICIAL DISCORD TRANSMISSION</span>
          <h2 className="cosmic-section-title" style={{ fontSize: '1.75rem' }}>
            INFORMASI & UPDATE RESMI ({feedsForGame.length})
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', minWidth: '210px' }}>
            <Search size={14} color="var(--cosmic-text-muted)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="cosmic-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari update / patch..."
              style={{ padding: '0.5rem 0.9rem 0.5rem 2.3rem', fontSize: '0.82rem', borderRadius: 'var(--radius-pill)' }}
            />
          </div>

          <div className="cosmic-tab-bar" style={{ padding: '0.25rem 0.35rem' }}>
            {[
              { id: 'all', label: 'SEMUA' },
              { id: '30d', label: '30 HARI' },
              { id: '7d', label: '7 HARI' }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeFilter(opt.id)}
                className={`cosmic-tab-item ${timeFilter === opt.id ? 'active' : ''}`}
                style={{ padding: '0.35rem 0.85rem', fontSize: '0.74rem' }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {feedsForGame.length === 0 ? (
        <div className="astral-frame" style={{ textAlign: 'center', padding: '4rem 1.75rem' }}>
          <Radio size={32} color="var(--cosmic-cyan)" style={{ margin: '0 auto 1rem', opacity: 0.8 }} />
          <h3 className="font-serif" style={{ fontSize: '1.35rem', color: '#fff', marginBottom: '0.65rem' }}>
            {game.discordChannelId
              ? 'Belum Ada Transmisi Update dari Channel Discord'
              : 'Channel Discord Official Belum Dihubungkan'}
          </h3>
          <p style={{ color: 'var(--cosmic-text-dim)', maxWidth: '580px', margin: '0 auto', lineHeight: 1.7, fontSize: '0.9rem' }}>
            {game.discordChannelId
              ? `Setiap pengumuman resmi dari server Discord official ${game.name} yang diteruskan ke channel #${game.discordChannelName || game.discordChannelId} akan otomatis muncul di halaman ini secara realtime.`
              : `Admin dapat menghubungkan channel Discord tujuan (tempat pengumuman official ${game.name} di-follow/diteruskan) melalui Admin Dashboard ➔ Tab Game Realms & MC.`}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '1.75rem'
          }}
        >
          {feedsForGame.map((feed) => (
            <article
              key={feed.id}
              className="astral-frame"
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderRadius: 'var(--radius-xl)'
              }}
              onClick={() => setSelectedFeed(feed)}
            >
              <div>
                {/* Header Metadata */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                  <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.66rem' }}>
                    <Radio size={11} />
                    <span>{feed.sourceLabel || 'OFFICIAL DISCORD FEED'}</span>
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={12} color="var(--cosmic-cyan)" />
                    <span>{formatDateTime(feed.timestamp, feed.date)}</span>
                  </span>
                </div>

                {/* Image */}
                {feed.imageUrl && (
                  <div
                    style={{
                      height: '190px',
                      backgroundImage: `url(${feed.imageUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--cosmic-border-dim)',
                      marginBottom: '1.15rem'
                    }}
                  />
                )}

                <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700, lineHeight: 1.35, marginBottom: '0.65rem' }}>
                  {feed.title}
                </h3>

                <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                  {feed.excerpt}
                </p>
              </div>

              {/* Footer */}
              <div
                style={{
                  borderTop: '1px solid var(--cosmic-border-dim)',
                  paddingTop: '0.85rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.65rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {feed.authorAvatar && (
                    <img
                      src={feed.authorAvatar}
                      alt={feed.authorName}
                      style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--cosmic-border-mid)' }}
                    />
                  )}
                  <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)' }}>
                    {feed.authorName}
                  </span>
                </div>

                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                  <span>BACA DETAIL</span>
                  <ArrowRight size={13} />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full Announcement Detail Modal */}
      <CosmicModal
        isOpen={Boolean(selectedFeed)}
        onClose={() => setSelectedFeed(null)}
        title={selectedFeed?.title || 'Detail Informasi Official'}
      >
        {selectedFeed && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                {selectedFeed.authorAvatar && (
                  <img
                    src={selectedFeed.authorAvatar}
                    alt={selectedFeed.authorName}
                    style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--cosmic-gold)' }}
                  />
                )}
                <div>
                  <div style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 700 }}>{selectedFeed.authorName}</div>
                  <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>
                    #{selectedFeed.channelName || game.discordChannelName} • {formatDateTime(selectedFeed.timestamp, selectedFeed.date)}
                  </div>
                </div>
              </div>

              <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.66rem' }}>
                {selectedFeed.sourceLabel || 'OFFICIAL DISCORD FEED'}
              </span>
            </div>

            {selectedFeed.imageUrl && (
              <img
                src={selectedFeed.imageUrl}
                alt={selectedFeed.title}
                style={{
                  width: '100%',
                  maxHeight: '340px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--cosmic-border-mid)'
                }}
              />
            )}

            <div
              style={{
                whiteSpace: 'pre-wrap',
                color: 'var(--cosmic-silver)',
                fontSize: '0.94rem',
                lineHeight: 1.75,
                background: 'rgba(6, 12, 28, 0.7)',
                border: '1px solid var(--cosmic-border-dim)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.25rem'
              }}
            >
              {selectedFeed.content}
            </div>

            {selectedFeed.externalUrl && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <a
                  href={selectedFeed.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="astral-btn astral-btn-gold astral-btn-pill"
                  style={{ fontSize: '0.78rem' }}
                >
                  <span>BUKA SUMBER DI DISCORD</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            )}
          </div>
        )}
      </CosmicModal>
    </div>
  );
}
