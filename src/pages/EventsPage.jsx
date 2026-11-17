import { useState } from 'react';
import { useCosmicData } from '../context/CosmicDataContext';
import { Calendar, MapPin, Sparkles } from 'lucide-react';
import MythicCarousel from '../components/common/MythicCarousel';

export default function EventsPage() {
  const { eventsList } = useCosmicData();
  const [filter, setFilter] = useState('ALL');

  const filteredEvents = filter === 'CAROUSEL'
    ? eventsList.filter(e => e.isCarousel)
    : eventsList;

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Page Title */}
      <div style={{ marginBottom: '3.5rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 3.5rem' }}>
        <span className="cosmic-subtitle">✦ CELESTIAL ASSEMBLIES & CONQUESTS</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          ACARA & FESTIVAL GALAKSI
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '1rem', lineHeight: '1.7', marginTop: '0.85rem' }}>
          Dari turnamen Minecraft Void Conquest hingga expedition night Honkai: Star Rail dan malam gala ulang tahun server, seluruh acara dirancang oleh Titan Eventmaker untuk kebersamaan komunitas.
        </p>
      </div>

      {/* Featured Carousel */}
      <div style={{ marginBottom: '4.5rem' }}>
        <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={16} color="var(--cosmic-gold)" />
          <span className="cosmic-subtitle" style={{ marginBottom: 0 }}>ACARA YANG SEDANG BOOMING (CAROUSEL CURATION)</span>
        </div>
        <MythicCarousel items={eventsList} />
      </div>

      {/* Filter Tabs Menu (Redesigned with Pill Segmented Bar) */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--cosmic-border-dim)',
        paddingBottom: '1.5rem',
        marginBottom: '3rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div className="cosmic-tab-bar" style={{ padding: '0.35rem 0.5rem' }}>
          <button
            type="button"
            onClick={() => setFilter('ALL')}
            className={`cosmic-tab-item ${filter === 'ALL' ? 'active' : ''}`}
            style={{ borderRadius: 'var(--radius-pill)' }}
          >
            SEMUA ACARA ({eventsList.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('CAROUSEL')}
            className={`cosmic-tab-item ${filter === 'CAROUSEL' ? 'active' : ''}`}
            style={{ borderRadius: 'var(--radius-pill)' }}
          >
            BOOMING / CAROUSEL ONLY ({eventsList.filter(e => e.isCarousel).length})
          </button>
        </div>

        <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-text-muted)' }}>
          ✦ STATUS KOSMIK: JADWAL RESMI TERVERIFIKASI
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 && (
        <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)' }}>
          <p style={{ fontSize: '1.1rem', color: 'var(--cosmic-silver)', marginBottom: '0.5rem' }}>✦ BELUM ADA ACARA ASTRAL YANG DIJADWALKAN ✦</p>
          <span style={{ fontSize: '0.85rem' }}>Acara baru yang dibuat di Portal Admin akan langsung muncul di sini secara realtime.</span>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '2.25rem'
      }}>
        {filteredEvents.map((evt) => (
          <div key={evt.id} className="astral-frame" style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Visual Image Header */}
            <div style={{
              height: '210px',
              backgroundImage: `url(${evt.imageUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--cosmic-border-dim)',
              position: 'relative',
              marginBottom: '1.4rem',
              overflow: 'hidden',
              boxShadow: '0 6px 20px rgba(0,0,0,0.6)'
            }}>
              {evt.isCarousel && (
                <div style={{
                  position: 'absolute',
                  top: '0.85rem',
                  left: '0.85rem',
                  backgroundColor: 'rgba(3, 7, 18, 0.92)',
                  border: '1px solid var(--cosmic-gold)',
                  borderRadius: 'var(--radius-pill)',
                  color: 'var(--cosmic-gold-bright)',
                  padding: '0.3rem 0.75rem',
                  fontSize: '0.7rem',
                  fontFamily: 'var(--cosmic-font-mono)',
                  boxShadow: '0 0 14px var(--cosmic-gold-glow)'
                }}>
                  ✦ BOOMING SPOTLIGHT
                </div>
              )}

              <div style={{
                position: 'absolute',
                top: '0.85rem',
                right: '0.85rem',
                backgroundColor: 'rgba(3, 7, 18, 0.92)',
                border: '1px solid var(--cosmic-cyan)',
                borderRadius: 'var(--radius-pill)',
                color: 'var(--cosmic-cyan-bright)',
                padding: '0.3rem 0.75rem',
                fontSize: '0.7rem',
                fontFamily: 'var(--cosmic-font-mono)',
                boxShadow: '0 0 14px var(--cosmic-cyan-glow)'
              }}>
                {evt.status || 'Active'}
              </div>
            </div>

            {/* Badges & Meta */}
            <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold)', marginBottom: '0.4rem', fontWeight: 600 }}>
              {evt.featuredBadge || 'AMPHOREUS CELESTIAL EVENT'}
            </div>

            <h3 className="font-serif" style={{ fontSize: '1.4rem', color: '#fff', fontWeight: 700, marginBottom: '0.55rem', lineHeight: 1.3 }}>
              {evt.title}
            </h3>

            {evt.tagline && (
              <div style={{ fontSize: '0.88rem', color: 'var(--cosmic-cyan-bright)', fontStyle: 'italic', marginBottom: '0.95rem' }}>
                {evt.tagline}
              </div>
            )}

            <p style={{ fontSize: '0.88rem', color: 'var(--cosmic-text-dim)', lineHeight: '1.65', marginBottom: '1.6rem', flex: 1 }}>
              {evt.description}
            </p>

            {/* Time and Location Footprint */}
            <div style={{
              borderTop: '1px solid var(--cosmic-border-dim)',
              padding: '1.15rem 1.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
              fontSize: '0.82rem',
              fontFamily: 'var(--cosmic-font-mono)',
              color: 'var(--cosmic-silver)',
              background: 'rgba(6, 12, 28, 0.45)',
              margin: '0 -2rem -2rem',
              borderRadius: '0 0 var(--radius-xl) var(--radius-xl)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Calendar size={14} color="var(--cosmic-cyan-bright)" />
                <span>{evt.date} • {evt.time}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <MapPin size={14} color="var(--cosmic-gold)" />
                <span style={{ color: 'var(--cosmic-text-dim)' }}>{evt.location}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
