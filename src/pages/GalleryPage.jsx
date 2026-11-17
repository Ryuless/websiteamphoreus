import { useState } from 'react';
import { useCosmicData } from '../context/CosmicDataContext';
import CosmicModal from '../components/common/CosmicModal';
import { Eye, ExternalLink } from 'lucide-react';

export default function GalleryPage() {
  const { galleryList } = useCosmicData();
  const [selectedItem, setSelectedItem] = useState(null);
  const [filterCategory, setFilterCategory] = useState('ALL');

  const categories = ['ALL', ...new Set(galleryList.map(g => g.category || 'General'))];

  const filteredItems = filterCategory === 'ALL'
    ? galleryList
    : galleryList.filter(g => g.category === filterCategory);

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Title */}
      <div style={{ marginBottom: '4rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 4rem' }}>
        <span className="cosmic-subtitle">✦ VISUAL CODEX & ASTRAL ARCHIVE</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          GALERI ASTRAL & ARSIP KARYA
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '1rem', lineHeight: '1.7', marginTop: '0.85rem' }}>
          Dokumentasi visual tangkapan teleskopik kosmik, mahakarya arsitektur Minecraft Citadel, dan ilustrasi estetika persembahan komunitas Amphoreus Universe.
        </p>
      </div>

      {/* Category Filter Pills (Redesigned with Segmented Pill Menu) */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '3.5rem'
      }}>
        <div className="cosmic-tab-bar" style={{ padding: '0.35rem 0.65rem' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`cosmic-tab-item ${filterCategory === cat ? 'active' : ''}`}
              style={{ borderRadius: 'var(--radius-pill)' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      {filteredItems.length === 0 && (
        <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)' }}>
          <p style={{ fontSize: '1.1rem', color: 'var(--cosmic-silver)', marginBottom: '0.5rem' }}>✦ BELUM ADA KARYA GALERI ASTRAL ✦</p>
          <span style={{ fontSize: '0.85rem' }}>Dokumentasi karya dan tangkapan visual komunal dapat diunggah melalui Portal Admin.</span>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '2.25rem'
      }}>
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="astral-frame"
            style={{
              padding: '1rem',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 'var(--radius-xl)'
            }}
            onClick={() => setSelectedItem(item)}
          >
            <div style={{
              height: '240px',
              backgroundImage: `url(${item.imageUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              position: 'relative',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--cosmic-border-dim)',
              overflow: 'hidden',
              boxShadow: '0 6px 20px rgba(0,0,0,0.6)'
            }}>
              <div style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(3, 7, 18, 0.55)',
                backdropFilter: 'blur(3px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: 0,
                transition: 'opacity 0.25s ease'
              }}
              className="gallery-hover-aperture"
              >
                <div className="astral-btn astral-btn-gold astral-btn-pill" style={{ padding: '0.65rem 1.4rem', fontSize: '0.8rem' }}>
                  <Eye size={15} />
                  <span>TELITI ARSIP</span>
                </div>
              </div>
            </div>

            <div style={{ padding: '1.2rem 0.6rem 0.6rem' }}>
              <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)', marginBottom: '0.35rem', fontWeight: 600 }}>
                {item.category}
              </div>
              <h3 className="font-serif" style={{ fontSize: '1.3rem', color: '#fff', marginBottom: '0.45rem', fontWeight: 700 }}>
                {item.title}
              </h3>
              <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-text-dim)' }}>
                Arsiparis: <strong style={{ color: 'var(--cosmic-gold)' }}>{item.author}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .astral-frame:hover .gallery-hover-aperture {
          opacity: 1 !important;
        }
      `}</style>

      {/* Detail Modal Aperture */}
      <CosmicModal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title || 'Arsip Astral'}
      >
        {selectedItem && (
          <div>
            <div style={{
              maxHeight: '440px',
              overflow: 'hidden',
              marginBottom: '1.4rem',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--cosmic-border-mid)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.8)'
            }}>
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.title}
                style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '440px', objectFit: 'contain' }}
              />
            </div>

            <div className="font-mono" style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.8rem',
              color: 'var(--cosmic-gold)',
              borderBottom: '1px solid var(--cosmic-border-dim)',
              paddingBottom: '0.75rem',
              marginBottom: '1.25rem'
            }}>
              <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.7rem' }}>KATEGORI: {selectedItem.category}</span>
              <span className="celestial-pill" style={{ fontSize: '0.7rem' }}>KARYA: {selectedItem.author}</span>
            </div>

            <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.96rem', lineHeight: '1.7', marginBottom: '1.75rem' }}>
              {selectedItem.description}
            </p>

            <div style={{
              background: 'rgba(6, 12, 28, 0.85)',
              border: '1px solid var(--cosmic-border-mid)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1.15rem',
              fontFamily: 'var(--cosmic-font-mono)',
              fontSize: '0.78rem',
              wordBreak: 'break-all',
              color: 'var(--cosmic-text-dim)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem'
            }}>
              <span>URL: {selectedItem.imageUrl}</span>
              <a
                href={selectedItem.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="celestial-pill"
                style={{ color: 'var(--cosmic-cyan-bright)', textDecoration: 'none' }}
              >
                <span>Buka</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}
      </CosmicModal>
    </div>
  );
}
