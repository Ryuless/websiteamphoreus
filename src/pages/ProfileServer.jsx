import { useCosmicData } from '../context/CosmicDataContext';
import { Sparkles } from 'lucide-react';

export default function ProfileServer() {
  const { serverProfile, discordMetrics } = useCosmicData();

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '3.5rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 3.5rem' }}>
        <span className="cosmic-subtitle">✦ CODEX & GENESIS CHRONICLES</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
          PROFIL & SEJARAH AMPHOREUS UNIVERSE
        </h1>
        <div className="font-mono" style={{ fontSize: '0.85rem', color: 'var(--cosmic-gold)', marginTop: '0.6rem' }}>
          DIDIRIKAN: <strong>{serverProfile.est}</strong> // SEKTOR: FANTASY GALAXY
        </div>
      </div>

      {/* Main Narrative Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '1.75rem',
        marginBottom: '3.5rem'
      }}>
        {/* Left Column: Origin Story */}
        <div className="astral-frame astral-frame-gold" style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', borderRadius: 'var(--radius-2xl)' }}>
          <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-gold-bright)', letterSpacing: '0.12em', fontWeight: 600 }}>
            BAB I // DENTUMAN PERTAMA
          </div>
          <h2 className="font-serif" style={{ fontSize: '1.9rem', color: '#fff', lineHeight: 1.25, fontWeight: 800 }}>
            Kelahiran di Bawah Kubah Bintang
          </h2>
          <p style={{ color: 'var(--cosmic-silver)', lineHeight: '1.75', fontSize: '0.96rem' }}>
            {serverProfile.lore}
          </p>
          <p style={{ color: 'var(--cosmic-text-dim)', lineHeight: '1.75', fontSize: '0.92rem' }}>
            Amphoreus Universe dirancang bukan sekadar sebagai peladen percakapan biasa, melainkan sebagai ekosistem interaktif di mana dunia game (Minecraft, Genshin Impact, Honkai Star Rail), kreativitas seni, dan pergaulan berpadu dalam narasi fantasi luar angkasa yang mendalam.
          </p>

          <div style={{
            background: 'linear-gradient(145deg, rgba(28, 22, 10, 0.8) 0%, rgba(12, 16, 32, 0.9) 100%)',
            border: '1px solid var(--cosmic-border-gold)',
            borderLeft: '4px solid var(--cosmic-gold)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.35rem',
            marginTop: '0.5rem',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
          }}>
            <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold-bright)', marginBottom: '0.35rem', fontWeight: 700 }}>
              PIAGAM DASAR AMPHOREUS (EST. JUNI 2026)
            </div>
            <p style={{ fontSize: '0.92rem', color: '#fff', fontStyle: 'italic', lineHeight: 1.6 }}>
              &ldquo;Tidak ada pengembara yang sendirian di bawah kanopi kosmis ini. Setiap suara didengar, setiap aturan ditegakkan demi kedamaian bersama.&rdquo;
            </p>
          </div>
        </div>

        {/* Right Column: Visual Codex & Telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <div className="profile-codex-visual" style={{
            position: 'relative',
            height: '270px',
            backgroundImage: `url(${serverProfile.heroImageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            borderRadius: 'var(--radius-2xl)',
            border: '1px solid var(--cosmic-border-mid)',
            boxShadow: 'var(--shadow-celestial-md)',
            overflow: 'hidden'
          }}>
            <div className="profile-codex-scrim" style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, transparent 45%, rgba(2, 5, 14, 0.95) 100%)'
            }} />
            <div className="profile-codex-coord" style={{
              position: 'absolute',
              bottom: '1rem',
              left: '1rem',
              right: '1rem',
              background: 'rgba(5, 10, 24, 0.92)',
              border: '1px solid var(--cosmic-border-dim)',
              borderRadius: 'var(--radius-md)',
              backdropFilter: 'blur(10px)',
              padding: '0.85rem 1.15rem',
              fontFamily: 'var(--cosmic-font-mono)',
              fontSize: '0.78rem',
              color: 'var(--cosmic-silver)'
            }}>
              <div>KOORDINAT KOSMIK: <span style={{ color: 'var(--cosmic-cyan-bright)', fontWeight: 600 }}>{serverProfile.astrolabeCoordinate}</span></div>
            </div>
          </div>

          <div className="astral-frame" style={{ borderRadius: 'var(--radius-2xl)' }}>
            <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={16} color="var(--cosmic-cyan)" />
              <span>Statistik Fundamental Komunitas</span>
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div style={{
                background: 'rgba(10, 18, 42, 0.6)',
                border: '1px solid var(--cosmic-border-dim)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.15rem',
                borderLeft: '3px solid var(--cosmic-cyan)'
              }}>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>TOTAL PENGEMBARA</div>
                <div className="font-serif" style={{ fontSize: '1.85rem', color: '#fff', fontWeight: 800 }}>
                  {discordMetrics.totalMembers}
                </div>
              </div>

              <div style={{
                background: 'rgba(10, 18, 42, 0.6)',
                border: '1px solid var(--cosmic-border-dim)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.15rem',
                borderLeft: '3px solid var(--cosmic-gold)'
              }}>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>DEWAN STAFF</div>
                <div className="font-serif" style={{ fontSize: '1.85rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800 }}>
                  {discordMetrics.staffCount}
                </div>
              </div>

              <div style={{
                background: 'rgba(10, 18, 42, 0.6)',
                border: '1px solid var(--cosmic-border-dim)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.15rem',
                borderLeft: '3px solid var(--cosmic-emerald)'
              }}>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>SALURAN SEKTOR</div>
                <div className="font-serif" style={{ fontSize: '1.85rem', color: 'var(--cosmic-emerald)', fontWeight: 800 }}>
                  {discordMetrics.channels?.length || 6}
                </div>
              </div>

              <div style={{
                background: 'rgba(10, 18, 42, 0.6)',
                border: '1px solid var(--cosmic-border-dim)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.15rem',
                borderLeft: '3px solid var(--cosmic-purple)'
              }}>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>REALM AKTIF</div>
                <div className="font-serif" style={{ fontSize: '1.85rem', color: '#c084fc', fontWeight: 800 }}>
                  {serverProfile.totalRealms}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Philosophy of Governance */}
      <div className="astral-frame" style={{ marginTop: '2rem', borderRadius: 'var(--radius-2xl)' }}>
        <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-gold-bright)', marginBottom: '0.5rem' }}>
          STRUKTUR KEKUASAAN & KEADILAN KOSMIK
        </div>
        <h2 className="font-serif" style={{ fontSize: '1.75rem', color: '#fff', marginBottom: '1.75rem', fontWeight: 800 }}>
          Empat Pilar Penyangga Semesta Amphoreus
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
          gap: '1.25rem'
        }}>
          <div style={{
            background: 'linear-gradient(145deg, rgba(30, 24, 10, 0.5) 0%, rgba(8, 14, 32, 0.8) 100%)',
            border: '1px solid var(--cosmic-border-gold)',
            borderTop: '3px solid var(--cosmic-gold)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.65rem'
          }}>
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: 'var(--cosmic-gold-bright)', marginBottom: '0.65rem', fontWeight: 700 }}>
              ✦ Primordial (Kedaulatan Tertinggi)
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--cosmic-silver)', lineHeight: '1.65' }}>
              Pilar kedaulatan mutlak yang mengatur arah strategis server, infrastruktur teknologi, dan keseimbangan universal. Memegang hak veto dan mandat penciptaan.
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(48, 14, 22, 0.5) 0%, rgba(8, 14, 32, 0.8) 100%)',
            border: '1px solid rgba(248, 113, 113, 0.35)',
            borderTop: '3px solid #f87171',
            borderRadius: 'var(--radius-lg)',
            padding: '1.65rem'
          }}>
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fca5a5', marginBottom: '0.65rem', fontWeight: 700 }}>
              ⚝ Titan (Eventmaker & Katalisator)
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--cosmic-silver)', lineHeight: '1.65' }}>
              Penggerak utama aktivitas semesta yang menyalakan gairah turnamen, festival galaksi, event lintas game, dan pengalaman hiburan komunitas.
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(14, 28, 60, 0.5) 0%, rgba(8, 14, 32, 0.8) 100%)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            borderTop: '3px solid #38bdf8',
            borderRadius: 'var(--radius-lg)',
            padding: '1.65rem'
          }}>
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#7dd3fc', marginBottom: '0.65rem', fontWeight: 700 }}>
              🛡 Olympus (Guardian)
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--cosmic-silver)', lineHeight: '1.65' }}>
              Penjaga keamanan dan penegak keadilan kosmik yang menjaga ketertiban rules, melindungi kenyamanan warga, dan memastikan ruang komunitas tetap harmonis.
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(28, 16, 44, 0.5) 0%, rgba(8, 14, 32, 0.8) 100%)',
            border: '1px solid rgba(192, 132, 252, 0.35)',
            borderTop: '3px solid var(--cosmic-purple)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.65rem'
          }}>
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#c084fc', marginBottom: '0.65rem', fontWeight: 700 }}>
              🜚 Demigod (Jembatan Informasi)
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--cosmic-silver)', lineHeight: '1.65' }}>
              Juru warta kosmik yang menjadi jembatan langsung ke warga. Menyampaikan pengumuman, peringatan berkala, tutorial server, dan menyambut setiap pengembara baru.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
