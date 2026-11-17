import { useCosmicData } from '../context/CosmicDataContext';
import { User, Radio } from 'lucide-react';

export default function AgendaPage() {
  const { agendaList } = useCosmicData();

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Title */}
      <div style={{ marginBottom: '4rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 4rem' }}>
        <span className="cosmic-subtitle">✦ CELESTIAL TIMETABLE & EPHEMERIS</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          AGENDA & JADWAL RUTIN SEMESTA
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '1rem', lineHeight: '1.7', marginTop: '0.85rem' }}>
          Jadwal tetap perputaran aktivitas mingguan Amphoreus Universe. Seluruh waktu disinkronkan dalam Waktu Indonesia Barat (WIB).
        </p>
      </div>

      {/* Ephemeris Timeline Stela */}
      <div style={{ maxWidth: '960px', margin: '0 auto', position: 'relative' }}>
        {/* Continuous Central Constellation Transit Line with subtle glow */}
        <div className="agenda-timeline-line" style={{
          position: 'absolute',
          top: '25px',
          bottom: '25px',
          left: '31px',
          width: '2px',
          background: 'linear-gradient(180deg, var(--cosmic-cyan), var(--cosmic-gold), var(--cosmic-purple))',
          boxShadow: '0 0 14px var(--cosmic-cyan-glow)',
          zIndex: 1
        }} />

        {agendaList.length === 0 && (
          <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)' }}>
            <p style={{ fontSize: '1.1rem', color: 'var(--cosmic-silver)', marginBottom: '0.5rem' }}>✦ BELUM ADA AGENDA KOSMIK YANG DIJADWALKAN ✦</p>
            <span style={{ fontSize: '0.85rem' }}>Jadwal kegiatan berkala dapat dikonfigurasi melalui Portal Admin.</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {agendaList.map((item, idx) => (
            <div
              key={item.id}
              className="agenda-timeline-item"
              style={{
                position: 'relative',
                display: 'flex',
                gap: '2.25rem',
                alignItems: 'flex-start',
                zIndex: 2
              }}
            >
              {/* Node Transit Marker with glow halo (Rounded Pill / Circle) */}
              <div className="agenda-timeline-node" style={{
                width: '64px',
                height: '64px',
                background: 'linear-gradient(135deg, rgba(16, 28, 64, 0.95) 0%, rgba(6, 12, 28, 0.98) 100%)',
                border: '2px solid var(--cosmic-cyan)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                color: 'var(--cosmic-cyan-bright)',
                fontFamily: 'var(--cosmic-font-mono)',
                fontSize: '0.94rem',
                fontWeight: 800,
                boxShadow: '0 0 22px var(--cosmic-cyan-glow), inset 0 0 12px rgba(56, 189, 248, 0.35)',
                borderRadius: 'var(--radius-pill)'
              }}>
                {String(idx + 1).padStart(2, '0')}
              </div>

              {/* Agenda Stela Content Box */}
              <div className="astral-frame" style={{ flex: 1, borderRadius: 'var(--radius-xl)' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid var(--cosmic-border-dim)',
                  paddingBottom: '0.95rem',
                  marginBottom: '1.25rem',
                  flexWrap: 'wrap',
                  gap: '0.65rem'
                }}>
                  <div className="font-mono" style={{ fontSize: '0.84rem', color: 'var(--cosmic-gold-bright)', letterSpacing: '0.08em', fontWeight: 700 }}>
                    ✦ {item.day}
                  </div>
                  <div className="font-mono celestial-pill celestial-pill-gold" style={{ fontSize: '0.74rem' }}>
                    {item.time}
                  </div>
                </div>

                <h3 className="font-serif" style={{ fontSize: '1.45rem', color: '#fff', marginBottom: '0.85rem', fontWeight: 700 }}>
                  {item.title}
                </h3>

                <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.94rem', lineHeight: '1.65', marginBottom: '1.4rem' }}>
                  {item.description}
                </p>

                <div style={{
                  display: 'flex',
                  gap: '1.75rem',
                  flexWrap: 'wrap',
                  fontSize: '0.82rem',
                  fontFamily: 'var(--cosmic-font-mono)',
                  color: 'var(--cosmic-text-dim)',
                  borderTop: '1px solid var(--cosmic-border-dim)',
                  paddingTop: '1rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User size={14} color="var(--cosmic-gold)" />
                    <span>Tuan Rumah: <strong style={{ color: '#fff' }}>{item.host}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Radio size={14} color="var(--cosmic-cyan-bright)" />
                    <span>Saluran / Sektor: <strong style={{ color: '#fff' }}>{item.sector}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
