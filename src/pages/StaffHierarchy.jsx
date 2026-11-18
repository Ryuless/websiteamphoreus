import { useCosmicData } from '../context/CosmicDataContext';

export default function StaffHierarchy() {
  const { staffList } = useCosmicData();

  const normalizeTier = (t) => {
    if (!t) return 'Demigod';
    const upper = t.toUpperCase();
    if (upper === 'HONORARY' || upper === 'HONORARY CADRE' || upper === 'OLIMPUS' || upper === 'OLYMPUS') return 'Olympus';
    if (upper === 'GODLING' || upper === 'TRIAL STAFF') return 'Godling';
    return t;
  };

  const primordials = staffList.filter(s => normalizeTier(s.tier) === 'Primordial');
  const titans = staffList.filter(s => normalizeTier(s.tier) === 'Titan');
  const olympus = staffList.filter(s => normalizeTier(s.tier) === 'Olympus');
  const demigods = staffList.filter(s => normalizeTier(s.tier) === 'Demigod');
  const godlings = staffList.filter(s => normalizeTier(s.tier) === 'Godling');
  const others = staffList.filter(s => !['Primordial', 'Titan', 'Olympus', 'Demigod', 'Godling'].includes(normalizeTier(s.tier)));

  const renderStaffSection = (title, subtitle, tierColor, tierGlow, list) => {
    if (list.length === 0) return null;

    return (
      <div style={{ marginBottom: '4.5rem' }}>
        <div style={{
          borderBottom: `1px solid ${tierColor}`,
          paddingBottom: '1.25rem',
          marginBottom: '2.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '0.85rem',
          position: 'relative'
        }}>
          <div>
            <div className="font-mono" style={{ fontSize: '0.76rem', color: tierColor, letterSpacing: '0.18em', textShadow: `0 0 10px ${tierGlow}`, fontWeight: 700 }}>
              ✦ {subtitle}
            </div>
            <h2 className="font-serif" style={{ fontSize: '1.85rem', color: '#fff', letterSpacing: '0.08em', fontWeight: 800 }}>
              {title}
            </h2>
          </div>
          <div className="font-mono celestial-pill" style={{
            fontSize: '0.74rem',
            borderColor: tierColor,
            color: tierColor
          }}>
            KORPS: {list.length} PERSONEL
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
          gap: '2.25rem'
        }}>
          {list.map((staff) => (
            <div
              key={staff.id}
              className={`astral-frame ${staff.tier === 'Primordial' ? 'astral-frame-gold' : ''}`}
              style={{ display: 'flex', flexDirection: 'column', borderRadius: 'var(--radius-xl)' }}
            >
              {/* Header with Avatar & Tier Emblem */}
              <div style={{ display: 'flex', gap: '1.25rem', marginBottom: '1.5rem', alignItems: 'center' }}>
                <div style={{ position: 'relative' }}>
                  <img
                    src={staff.avatarUrl}
                    alt={staff.name}
                    style={{
                      width: '78px',
                      height: '78px',
                      objectFit: 'cover',
                      border: `2px solid ${tierColor}`,
                      boxShadow: `0 0 20px -2px ${tierGlow}`,
                      borderRadius: 'var(--radius-pill)'
                    }}
                  />
                  <span style={{
                    position: 'absolute',
                    bottom: '-4px',
                    right: '-4px',
                    width: '24px',
                    height: '24px',
                    backgroundColor: 'var(--cosmic-void)',
                    border: `1px solid ${tierColor}`,
                    color: tierColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.74rem',
                    fontWeight: 'bold',
                    boxShadow: `0 0 10px ${tierGlow}`,
                    borderRadius: 'var(--radius-pill)'
                  }}>
                    {staff.sigil || '✦'}
                  </span>
                </div>

                <div>
                  <div className="font-mono" style={{
                    fontSize: '0.72rem',
                    color: tierColor,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    fontWeight: 700
                  }}>
                    {normalizeTier(staff.tier) === 'Olympus'
                      ? 'Olympus (Guardian)'
                      : normalizeTier(staff.tier) === 'Godling'
                      ? 'Godling (Trial Staff)'
                      : staff.tier} {staff.subRole && staff.subRole !== staff.roleTitle ? `• ${staff.subRole}` : ''}
                  </div>
                  <h3 className="font-serif" style={{ fontSize: '1.35rem', color: '#fff', fontWeight: 800, margin: '0.2rem 0' }}>
                    {staff.name}
                  </h3>
                </div>
              </div>

              {/* Responsibilities Pod */}
              <div style={{
                background: 'linear-gradient(145deg, rgba(14, 24, 52, 0.7) 0%, rgba(6, 12, 28, 0.85) 100%)',
                border: '1px solid var(--cosmic-border-dim)',
                borderLeftWidth: '3px',
                borderLeftColor: tierColor,
                borderRadius: 'var(--radius-lg)',
                padding: '1rem 1.15rem',
                marginBottom: '1.25rem'
              }}>
                <div className="font-mono" style={{ fontSize: '0.7rem', color: tierColor, textTransform: 'uppercase', marginBottom: '0.35rem', fontWeight: 700 }}>
                  TUGAS & OTORITAS:
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--cosmic-silver)', lineHeight: '1.6' }}>
                  {staff.responsibility}
                </p>
              </div>

              {/* Bio Quote */}
              <div style={{
                fontStyle: 'italic',
                fontSize: '0.88rem',
                color: 'var(--cosmic-text-dim)',
                lineHeight: '1.65',
                marginBottom: '1.5rem',
                flex: 1,
                position: 'relative',
                paddingLeft: '1rem',
                borderLeft: '2px dashed var(--cosmic-border-dim)'
              }}>
                &ldquo;{staff.bio}&rdquo;
              </div>

              {/* Footer Meta */}
              <div style={{
                borderTop: '1px solid var(--cosmic-border-dim)',
                paddingTop: '0.95rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.76rem'
              }} className="font-mono">
                <span style={{ color: 'var(--cosmic-text-muted)' }}>{staff.discordTag}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Title */}
      <div style={{ marginBottom: '4rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 4rem' }}>
        <span className="cosmic-subtitle">✦ THE CELESTIAL PANTHEON</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          HIERARKI & DEWAN KEPEMIMPINAN STAFF
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '1rem', lineHeight: '1.7', marginTop: '0.85rem' }}>
          Struktur kepemimpinan Amphoreus Universe tersusun secara presisi demi menjaga kenyamanan warga, orkestrasi acara akbar, dan tegaknya keadilan di seluruh realm.
        </p>
      </div>

      {staffList.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 1.85rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)' }}>
          ✦ MENYINKRONKAN DEWAN STAFF DENGAN DISCORD GATEWAY... ✦
        </div>
      )}

      {/* Tier I: Primordial */}
      {renderStaffSection(
        'Dewan Primordial (Tingkat I - Penguasa Tertinggi)',
        'SOVEREIGN ARCHITECTS',
        'var(--cosmic-gold)',
        'var(--cosmic-gold-glow)',
        primordials
      )}

      {/* Tier II: Titan (Merah — tanpa Guardian) */}
      {renderStaffSection(
        'Dewan Titan (Tingkat II - Eventmaker & Katalisator)',
        'ASTRAL EVENTMAKERS',
        '#f87171',
        'rgba(248, 113, 113, 0.45)',
        titans
      )}

      {/* Tier III: Olympus (Guardian — Biru) */}
      {renderStaffSection(
        'Dewan Olympus (Guardian - Penegak Keadilan & Keamanan)',
        'OLYMPUS GUARDIANS',
        '#38bdf8',
        'rgba(56, 189, 248, 0.45)',
        olympus
      )}

      {/* Tier IV: Demigod */}
      {renderStaffSection(
        'Dewan Demigod (Jembatan Informasi & Pemandu)',
        'HERALDS OF PROPHECY',
        'var(--cosmic-purple)',
        'var(--cosmic-purple-glow)',
        demigods
      )}

      {/* Tier V: Godling (Trial Staff) */}
      {renderStaffSection(
        'Dewan Godling (Trial Staff)',
        'TRIAL STAFF CORPS',
        '#34d399',
        'rgba(52, 211, 153, 0.45)',
        godlings
      )}

      {/* Others if any */}
      {renderStaffSection(
        'Korps Khusus & Staff Lainnya',
        'SPECIAL CORPS',
        'var(--cosmic-silver)',
        'rgba(226, 232, 240, 0.2)',
        others
      )}
    </div>
  );
}
