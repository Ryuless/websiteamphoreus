import { useState } from 'react';
import { useCosmicData } from '../context/CosmicDataContext';
import { Calendar, ArrowRight, Sparkles, Clock, Compass } from 'lucide-react';
import CosmicModal from '../components/common/CosmicModal';

export default function NewsPage() {
  const { newsList } = useCosmicData();
  const [selectedNews, setSelectedNews] = useState(null);
  const [timeFilter, setTimeFilter] = useState('30d'); // '30d' (default) | '7d'

  // Helper to test if date is within N days (strict <= 30 days retention)
  const isWithinDays = (item, days) => {
    if (!item) return false;
    let ts = NaN;
    if (item.timestamp) {
      ts = new Date(item.timestamp).getTime();
    }
    if (isNaN(ts) && item.createdAt) {
      if (typeof item.createdAt === 'object' && typeof item.createdAt.seconds === 'number') {
        ts = item.createdAt.seconds * 1000;
      } else {
        ts = new Date(item.createdAt).getTime();
      }
    }
    if (isNaN(ts) && item.date) {
      ts = new Date(item.date).getTime();
    }
    if (isNaN(ts)) return false;

    const now = Date.now();
    const diffMs = now - ts;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    // Allow slight future clock skew (-0.5 day) and enforce maximum retention
    return diffDays >= -0.5 && diffDays <= days;
  };

  // Strictly filter news to 30 days maximum, with 7d/30d filter toggles
  const filteredNews = (newsList || []).filter((news) => {
    if (timeFilter === '7d') {
      return isWithinDays(news, 7);
    }
    // Default: 30 days maximum
    return isWithinDays(news, 30);
  });

  const featuredNews = filteredNews.length > 0 ? filteredNews[0] : null;
  const secondaryNews = filteredNews.length > 1 ? filteredNews.slice(1) : [];

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem', maxWidth: '1240px', margin: '0 auto' }}>
      {/* Title & Cosmic Header */}
      <div style={{ marginBottom: '3.5rem', textAlign: 'center', maxWidth: '860px', margin: '0 auto 3.5rem' }}>
        <span className="cosmic-subtitle">✦ CELESTIAL BROADCAST & CODEX DISPATCHES</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          WARTA & PENGUMUMAN RESMI
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '1.02rem', lineHeight: '1.75', marginTop: '0.85rem' }}>
          Saluran transmisi maklumat resmi komunitas Amphoreus Universe. Seluruh pengumuman disinkronkan secara realtime dengan server Discord dan otomatis kedaluwarsa setelah 30 hari.
        </p>
      </div>

      {/* Header Bar: Active Count & Time Filter Capsule */}
      <div style={{
        borderBottom: '1px solid var(--cosmic-border-dim)',
        paddingBottom: '1.25rem',
        marginBottom: '2.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.25rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={17} color="var(--cosmic-gold)" />
            <span className="font-mono" style={{ fontSize: '0.88rem', color: 'var(--cosmic-gold-bright)', fontWeight: 700 }}>
              KABAR & MAKLUMAT ({filteredNews.length})
            </span>
          </div>
          <span style={{
            fontSize: '0.72rem',
            padding: '0.2rem 0.65rem',
            borderRadius: '999px',
            background: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid var(--cosmic-border-dim)',
            color: 'var(--cosmic-cyan-bright)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem'
          }}>
            <Clock size={11} />
            <span>Retensi Maksimal 30 Hari</span>
          </span>
        </div>

        {/* Time Filter Capsule Bar */}
        <div className="cosmic-tab-bar" style={{ padding: '0.25rem 0.35rem' }}>
          <button
            type="button"
            onClick={() => setTimeFilter('30d')}
            className={`cosmic-tab-item ${timeFilter === '30d' ? 'active' : ''}`}
            style={{ padding: '0.4rem 1rem', fontSize: '0.76rem' }}
          >
            30 HARI TERAKHIR
          </button>
          <button
            type="button"
            onClick={() => setTimeFilter('7d')}
            className={`cosmic-tab-item ${timeFilter === '7d' ? 'active' : ''}`}
            style={{ padding: '0.4rem 1rem', fontSize: '0.76rem' }}
          >
            7 HARI TERAKHIR
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredNews.length === 0 && (
        <div className="astral-frame" style={{ textAlign: 'center', padding: '4.5rem 2rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)', borderRadius: 'var(--radius-xl)' }}>
          <Compass size={38} color="var(--cosmic-border-mid)" style={{ margin: '0 auto 1.25rem' }} />
          <div style={{ fontSize: '1.05rem', color: 'var(--cosmic-silver)', fontWeight: 600 }}>
            ✦ BELUM ADA WARTA DALAM {timeFilter === '7d' ? '7' : '30'} HARI TERAKHIR ✦
          </div>
          <div style={{ fontSize: '0.84rem', marginTop: '0.65rem', color: 'var(--cosmic-text-dim)', maxWidth: '520px', margin: '0.65rem auto 0', lineHeight: 1.6 }}>
            {timeFilter === '7d'
              ? 'Pilih filter "30 HARI TERAKHIR" untuk melihat arsip warta dalam sebulan terakhir.'
              : 'Warta yang disiarkan di server Discord Amphoreus Universe akan otomatis tersinkronisasi di sini selama masa aktif 30 hari.'}
          </div>
        </div>
      )}

      {/* Layout Content */}
      {filteredNews.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {/* Featured Hero Card (Maklumat Utama) */}
          {featuredNews && (
            <div
              className="astral-frame astral-frame-gold"
              style={{
                cursor: 'pointer',
                borderRadius: 'var(--radius-2xl)',
                padding: '2rem',
                position: 'relative',
                overflow: 'hidden'
              }}
              onClick={() => setSelectedNews(featuredNews)}
            >
              <div style={{
                display: 'grid',
                gridTemplateColumns: featuredNews.imageUrl ? 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))' : '1fr',
                gap: '2rem',
                alignItems: 'center'
              }}>
                {featuredNews.imageUrl && (
                  <div style={{
                    minHeight: '260px',
                    height: '100%',
                    backgroundImage: `url(${featuredNews.imageUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--cosmic-border-dim)',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.7)'
                  }} />
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                    <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                      ✦ MAKLUMAT TERBARU
                    </span>
                    <span className="celestial-pill" style={{ fontSize: '0.72rem', background: 'rgba(56, 189, 248, 0.1)', color: 'var(--cosmic-cyan-bright)', borderColor: 'rgba(56, 189, 248, 0.3)' }}>
                      {featuredNews.tag || 'DISCORD BROADCAST'}
                    </span>
                    <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-text-dim)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginLeft: 'auto' }}>
                      <Calendar size={13} color="var(--cosmic-cyan)" />
                      <span>{featuredNews.date}</span>
                    </div>
                  </div>

                  <h2 className="font-serif" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', color: '#fff', lineHeight: 1.25, fontWeight: 700 }}>
                    {featuredNews.title}
                  </h2>

                  <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.96rem', lineHeight: '1.75', maxHeight: '110px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {featuredNews.excerpt || featuredNews.content?.slice(0, 240)}...
                  </p>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.8rem',
                    fontFamily: 'var(--cosmic-font-mono)',
                    color: 'var(--cosmic-text-muted)',
                    borderTop: '1px solid var(--cosmic-border-dim)',
                    paddingTop: '1rem',
                    marginTop: '0.5rem',
                    flexWrap: 'wrap',
                    gap: '0.75rem'
                  }}>
                    <span>Penulis: <strong style={{ color: 'var(--cosmic-gold)' }}>{featuredNews.author}</strong></span>
                    <span style={{ color: 'var(--cosmic-gold-bright)', display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.82rem' }}>
                      <span>BACA SELENGKAPNYA</span>
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Secondary Grid Cards */}
          {secondaryNews.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <span className="font-mono" style={{ fontSize: '0.82rem', color: 'var(--cosmic-text-dim)', letterSpacing: '0.08em', fontWeight: 600 }}>
                  ✦ ARSIP MAKLUMAT LAINNYA
                </span>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 360px), 1fr))',
                gap: '2rem',
                alignItems: 'stretch'
              }}>
                {secondaryNews.map((news) => (
                  <div
                    key={news.id}
                    className="astral-frame"
                    style={{
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-xl)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'transform 0.25s ease, box-shadow 0.25s ease'
                    }}
                    onClick={() => setSelectedNews(news)}
                  >
                    <div>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderBottom: '1px solid var(--cosmic-border-dim)',
                        paddingBottom: '0.85rem',
                        marginBottom: '1.25rem',
                        flexWrap: 'wrap',
                        gap: '0.5rem'
                      }}>
                        <div className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.7rem' }}>
                          {news.tag || 'BROADCAST'}
                        </div>

                        <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <Calendar size={13} color="var(--cosmic-cyan)" />
                          <span>{news.date}</span>
                        </div>
                      </div>

                      {news.imageUrl && (
                        <div style={{
                          height: '190px',
                          backgroundImage: `url(${news.imageUrl})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          borderRadius: 'var(--radius-lg)',
                          border: '1px solid var(--cosmic-border-dim)',
                          boxShadow: '0 6px 20px rgba(0,0,0,0.6)',
                          marginBottom: '1.25rem'
                        }} />
                      )}

                      <h2 className="font-serif" style={{ fontSize: '1.35rem', color: '#fff', marginBottom: '0.75rem', lineHeight: 1.35, fontWeight: 700 }}>
                        {news.title}
                      </h2>

                      <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.88rem', lineHeight: '1.65', marginBottom: '1.4rem' }}>
                        {news.excerpt || news.content?.slice(0, 150)}...
                      </p>
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.76rem',
                      fontFamily: 'var(--cosmic-font-mono)',
                      color: 'var(--cosmic-text-muted)',
                      borderTop: '1px solid var(--cosmic-border-dim)',
                      paddingTop: '0.95rem',
                      marginTop: 'auto'
                    }}>
                      <span>Oleh: <strong style={{ color: 'var(--cosmic-gold)' }}>{news.author}</strong></span>
                      <span style={{ color: 'var(--cosmic-cyan-bright)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                        <span>BACA</span>
                        <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal Detail News Article */}
      <CosmicModal
        isOpen={Boolean(selectedNews)}
        onClose={() => setSelectedNews(null)}
        title={selectedNews?.title || 'Detail Maklumat'}
        size="lg"
      >
        {selectedNews && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.75rem' }}>
                {selectedNews.tag || 'BROADCAST'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-text-dim)' }}>
                {selectedNews.date} • Diposting oleh <strong style={{ color: 'var(--cosmic-gold)' }}>{selectedNews.author}</strong>
              </div>
            </div>

            {selectedNews.imageUrl && (
              <div style={{
                height: '280px',
                backgroundImage: `url(${selectedNews.imageUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--cosmic-border-mid)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.8)'
              }} />
            )}

            <div style={{
              fontSize: '1rem',
              color: 'var(--cosmic-silver)',
              lineHeight: '1.8',
              whiteSpace: 'pre-wrap',
              borderTop: '1px solid var(--cosmic-border-dim)',
              paddingTop: '1.25rem'
            }}>
              {selectedNews.content || selectedNews.excerpt}
            </div>
          </div>
        )}
      </CosmicModal>
    </div>
  );
}
