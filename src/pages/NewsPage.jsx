import { useState } from 'react';
import { useCosmicData } from '../context/CosmicDataContext';
import { Calendar, Award, Radio, ArrowRight, Sparkles } from 'lucide-react';
import CosmicModal from '../components/common/CosmicModal';

export default function NewsPage() {
  const { newsList, botSettings } = useCosmicData();
  const [selectedNews, setSelectedNews] = useState(null);
  const [timeFilter, setTimeFilter] = useState('30d'); // '30d' (default) | '7d'

  const promotions = botSettings.promotionsLog || [];

  // Helper to test if date is within N days
  const isWithinDays = (dateInput, days) => {
    if (!dateInput) return false;
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= days;
  };

  // Strictly filter news to 30 days maximum, with 7d/30d filter toggles
  const filteredNews = newsList.filter((news) => {
    const dateVal = news.timestamp || news.date;
    if (timeFilter === '7d') {
      return isWithinDays(dateVal, 7);
    }
    // Default: 30 days
    return isWithinDays(dateVal, 30);
  });

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Title */}
      <div style={{ marginBottom: '4rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 4rem' }}>
        <span className="cosmic-subtitle">✦ CELESTIAL BROADCAST & CODEX DISPATCHES</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          WARTA & PENGUMUMAN RESMI
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '1rem', lineHeight: '1.7', marginTop: '0.85rem' }}>
          Saluran transmisi dua arah resmi antara Discord Bot Amphoreus dan website. Menampilkan warta aktif dalam rentang 30 hari terakhir secara realtime.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '2.75rem',
        alignItems: 'start'
      }}>
        {/* Left Column: News Dispatches */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.25rem' }}>
          {/* Header & 7hr / 30hr Filter Bar */}
          <div style={{
            borderBottom: '1px solid var(--cosmic-border-dim)',
            paddingBottom: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={16} color="var(--cosmic-gold)" />
              <span className="font-mono" style={{ fontSize: '0.82rem', color: 'var(--cosmic-gold-bright)', fontWeight: 700 }}>
                KABAR & MAKLUMAT ({filteredNews.length})
              </span>
            </div>

            {/* Time Filter Capsule Bar */}
            <div className="cosmic-tab-bar" style={{ padding: '0.25rem 0.35rem' }}>
              <button
                type="button"
                onClick={() => setTimeFilter('30d')}
                className={`cosmic-tab-item ${timeFilter === '30d' ? 'active' : ''}`}
                style={{ padding: '0.35rem 0.85rem', fontSize: '0.74rem' }}
              >
                30 HARI TERAKHIR
              </button>
              <button
                type="button"
                onClick={() => setTimeFilter('7d')}
                className={`cosmic-tab-item ${timeFilter === '7d' ? 'active' : ''}`}
                style={{ padding: '0.35rem 0.85rem', fontSize: '0.74rem' }}
              >
                7 HARI TERAKHIR
              </button>
            </div>
          </div>

          {filteredNews.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)' }}>
              ✦ BELUM ADA WARTA DALAM {timeFilter === '7d' ? '7' : '30'} HARI TERAKHIR ✦
              <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: 'var(--cosmic-text-dim)' }}>
                {timeFilter === '7d' ? 'Pilih filter "30 HARI TERAKHIR" untuk melihat warta bulan ini.' : 'Warta baru yang disiarkan di Discord akan otomatis tampil di sini.'}
              </div>
            </div>
          )}

          {filteredNews.map((news) => (
            <div
              key={news.id}
              className="astral-frame"
              style={{ cursor: 'pointer', borderRadius: 'var(--radius-xl)' }}
              onClick={() => setSelectedNews(news)}
            >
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
                <div className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.72rem' }}>
                  {news.tag || 'BROADCAST'}
                </div>

                <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-text-dim)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Calendar size={13} color="var(--cosmic-cyan)" />
                  <span>{news.date}</span>
                </div>
              </div>

              {news.imageUrl && (
                <div style={{
                  height: '210px',
                  backgroundImage: `url(${news.imageUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--cosmic-border-dim)',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.6)',
                  marginBottom: '1.4rem'
                }} />
              )}

              <h2 className="font-serif" style={{ fontSize: '1.45rem', color: '#fff', marginBottom: '0.75rem', lineHeight: 1.3, fontWeight: 700 }}>
                {news.title}
              </h2>

              <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.92rem', lineHeight: '1.65', marginBottom: '1.4rem' }}>
                {news.excerpt || news.content?.slice(0, 160)}...
              </p>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.78rem',
                fontFamily: 'var(--cosmic-font-mono)',
                color: 'var(--cosmic-text-muted)',
                borderTop: '1px solid var(--cosmic-border-dim)',
                paddingTop: '0.95rem'
              }}>
                <span>Penulis: <strong style={{ color: 'var(--cosmic-gold)' }}>{news.author}</strong></span>
                <span style={{ color: 'var(--cosmic-cyan-bright)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                  <span>BACA ARTIKEL</span>
                  <ArrowRight size={13} />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Promotion Log / Astral Decree */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="astral-frame astral-frame-gold" style={{ borderRadius: 'var(--radius-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--cosmic-border-gold)', paddingBottom: '0.85rem' }}>
              <Award size={20} color="var(--cosmic-gold)" />
              <h2 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700 }}>
                LOG MUTASI & KENAIKAN PANGKAT
              </h2>
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--cosmic-text-dim)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              Daftar dewan staff dan pengembara yang dianugerahi mandat baru oleh Primordial Sovereign.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {promotions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--cosmic-text-muted)', fontSize: '0.85rem' }}>
                  Belum ada log mutasi pangkat resmi yang diterbitkan.
                </div>
              ) : (
                promotions.map((prm) => (
                  <div
                    key={prm.id}
                    style={{
                      background: 'rgba(8, 16, 42, 0.7)',
                      border: '1px solid var(--cosmic-border-dim)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--cosmic-gold)', marginBottom: '0.35rem', fontWeight: 600 }}>
                      <span>✦ DEKRIT PANGKAT</span>
                      <span>{prm.date}</span>
                    </div>
                    <div style={{ fontSize: '0.94rem', color: '#fff', fontWeight: 700 }}>
                      {prm.targetUser}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--cosmic-cyan-bright)', margin: '0.2rem 0' }}>
                      {prm.oldRole ? `${prm.oldRole} ➔ ` : ''}{prm.newRole}
                    </div>
                    {prm.reason && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--cosmic-text-dim)', fontStyle: 'italic', marginTop: '0.4rem' }}>
                        &ldquo;{prm.reason}&rdquo;
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Discord Relay Widget Info */}
          <div className="astral-frame" style={{ borderRadius: 'var(--radius-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
              <Radio size={16} color="var(--cosmic-cyan)" />
              <h3 className="font-mono" style={{ fontSize: '0.85rem', color: 'var(--cosmic-cyan-bright)', fontWeight: 700 }}>
                STATUS RELAY DISCORD
              </h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--cosmic-text-dim)', lineHeight: 1.6 }}>
              Saluran terintegrasi dengan <code style={{ color: 'var(--cosmic-gold)' }}>#official-announce</code> dan <code style={{ color: 'var(--cosmic-gold)' }}>#admin-broadcast</code> di server Discord Amphoreus Universe.
            </p>
          </div>
        </div>
      </div>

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
                {selectedNews.tag}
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
