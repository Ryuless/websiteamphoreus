import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, ArrowRight, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MythicCarousel({ items = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Filter only items flagged for carousel
  const carouselItems = items.filter(i => i.isCarousel);
  const activeItems = carouselItems.length > 0 ? carouselItems : items.slice(0, 3);

  useEffect(() => {
    if (activeItems.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeItems.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeItems.length, isPaused]);

  if (activeItems.length === 0) return null;

  const current = activeItems[currentIndex] || activeItems[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeItems.length) % activeItems.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeItems.length);
  };

  return (
    <div
      className="astral-carousel-wrapper"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      style={{
        position: 'relative',
        minHeight: '460px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderRadius: 'var(--radius-2xl)',
        overflow: 'hidden'
      }}
    >
      {/* Background Image with Cinematic Contrast */}
      <div
        key={current.id || currentIndex}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${current.imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.38,
          transform: 'scale(1.02)',
          transition: 'all 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
          filter: 'contrast(110%) saturate(115%)'
        }}
      />

      {/* Multi-layered Vignette & Soft Gradient Mesh */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(3, 7, 18, 0.7) 0%, rgba(6, 12, 32, 0.85) 55%, rgba(2, 5, 14, 0.96) 100%)',
          pointerEvents: 'none'
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 85% 30%, rgba(56, 189, 248, 0.16), transparent 60%)',
          pointerEvents: 'none'
        }}
      />

      {/* Top Header Row of Carousel */}
      <div
        className="carousel-header-row"
        style={{
          position: 'relative',
          zIndex: 3,
          padding: '1.75rem 2rem 1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="celestial-pill celestial-pill-gold">
            <Sparkles size={12} />
            <span>{current.category || 'BOOMING SEKTOR'}</span>
          </span>
          <span className="celestial-pill" style={{ fontSize: '0.68rem' }}>
            KURASI SEMESTA #{currentIndex + 1} DARI {activeItems.length}
          </span>
        </div>

        {/* Previous / Next Circular Navigation Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Item Sebelumnya"
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-pill)',
              background: 'rgba(8, 16, 38, 0.75)',
              border: '1px solid var(--cosmic-border-mid)',
              color: 'var(--cosmic-silver)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.15)',
              transition: 'all 0.25s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(56, 189, 248, 0.25)';
              e.currentTarget.style.borderColor = 'var(--cosmic-cyan)';
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.transform = 'scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(8, 16, 38, 0.75)';
              e.currentTarget.style.borderColor = 'var(--cosmic-border-mid)';
              e.currentTarget.style.color = 'var(--cosmic-silver)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Item Berikutnya"
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-pill)',
              background: 'rgba(8, 16, 38, 0.75)',
              border: '1px solid var(--cosmic-border-mid)',
              color: 'var(--cosmic-silver)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.15)',
              transition: 'all 0.25s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(56, 189, 248, 0.25)';
              e.currentTarget.style.borderColor = 'var(--cosmic-cyan)';
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.transform = 'scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(8, 16, 38, 0.75)';
              e.currentTarget.style.borderColor = 'var(--cosmic-border-mid)';
              e.currentTarget.style.color = 'var(--cosmic-silver)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div
        className="carousel-main-content"
        style={{
          position: 'relative',
          zIndex: 3,
          padding: '2rem',
          maxWidth: '850px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
          {current.date && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.82rem', color: 'var(--cosmic-gold-bright)', fontFamily: 'var(--cosmic-font-mono)' }}>
              <Calendar size={13} />
              <span>{current.date}</span>
            </span>
          )}
          {current.location && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.82rem', color: 'var(--cosmic-cyan-bright)', fontFamily: 'var(--cosmic-font-mono)' }}>
              <MapPin size={13} />
              <span>{current.location}</span>
            </span>
          )}
        </div>

        <h3
          className="font-serif"
          style={{
            fontSize: 'clamp(1.75rem, 3.8vw, 2.6rem)',
            color: '#fff',
            fontWeight: 800,
            lineHeight: 1.2,
            letterSpacing: '0.06em',
            marginBottom: '1rem',
            textShadow: '0 0 25px rgba(255, 255, 255, 0.3)'
          }}
        >
          {current.title}
        </h3>

        <p
          style={{
            color: 'var(--cosmic-silver)',
            fontSize: 'clamp(0.92rem, 1.6vw, 1.05rem)',
            lineHeight: 1.65,
            marginBottom: '1.75rem',
            maxWidth: '720px'
          }}
        >
          {current.description || current.excerpt || current.content?.slice(0, 160)}
        </p>

        {/* Action Link Button */}
        <Link
          to={current.location ? '/events' : '/news'}
          className="astral-btn astral-btn-gold astral-btn-pill"
          style={{ padding: '0.65rem 1.6rem', fontSize: '0.82rem' }}
        >
          <span>LIHAT DETAIL LENGKAP</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Bottom Floating Bar with Segmented Dots Indicator */}
      <div
        style={{
          position: 'relative',
          zIndex: 3,
          padding: '1rem 2rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}
      >
        {activeItems.map((item, idx) => (
          <button
            key={item.id || idx}
            type="button"
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Slide ke ${idx + 1}`}
            style={{
              height: '8px',
              width: currentIndex === idx ? '36px' : '10px',
              borderRadius: 'var(--radius-pill)',
              background: currentIndex === idx
                ? 'linear-gradient(90deg, var(--cosmic-gold-bright), var(--cosmic-gold))'
                : 'rgba(255, 255, 255, 0.25)',
              border: 'none',
              cursor: 'pointer',
              boxShadow: currentIndex === idx ? '0 0 12px var(--cosmic-gold-glow)' : 'none',
              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          />
        ))}
      </div>
    </div>
  );
}
