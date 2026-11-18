import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCosmicData } from '../context/CosmicDataContext';
import MythicCarousel from '../components/common/MythicCarousel';
import LiveDiscordBeacon from '../components/common/LiveDiscordBeacon';
import { ArrowRight, ExternalLink, Sparkles, Copy, Check, Server, Newspaper, Radio } from 'lucide-react';

export default function Home() {
  const { serverProfile, eventsList, staffList, gamesList, gameFeeds, newsList, discordMetrics } = useCosmicData();
  const [copiedIp, setCopiedIp] = useState(null);

  const minecraftGame = gamesList.find((g) => g.id === 'minecraft');
  const officialNewsGames = gamesList;
  const totalOfficialFeeds = (gameFeeds || []).length;

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedIp(id);
    setTimeout(() => setCopiedIp(null), 2500);
  };

  const isWithin30Days = (d) => {
    if (!d) return false;
    const itemDate = new Date(d);
    if (isNaN(itemDate.getTime())) return false;
    const now = new Date();
    const diffDays = (now.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 30;
  };

  // Combine events and news flagged for carousel (news restricted to last 30 days)
  const carouselItems = [
    ...eventsList.filter(e => e.isCarousel),
    ...newsList.filter(n => n.isCarousel && isWithin30Days(n.timestamp || n.date))
  ];

  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      {/* 1. Monumental Dimensional Celestial Hero */}
      <section className="home-hero-section" style={{
        position: 'relative',
        minHeight: '88vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '5.5rem 1.85rem 4.5rem',
        borderBottom: '1px solid var(--cosmic-border-dim)',
        overflow: 'hidden'
      }}>
        {/* Deep space nebular backdrop */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${serverProfile.heroImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.28,
          filter: 'contrast(115%) saturate(120%)',
          pointerEvents: 'none'
        }} />

        {/* Ambient atmospheric radial glows */}
        <div style={{
          position: 'absolute',
          top: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '750px',
          height: '450px',
          background: 'radial-gradient(ellipse, rgba(56, 189, 248, 0.16) 0%, rgba(212, 175, 55, 0.08) 45%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(50px)'
        }} />

        {/* Floating Astrolabe Celestial Orbit Circles (Visual Geometry) */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '680px',
          height: '680px',
          border: '1px solid rgba(56, 189, 248, 0.08)',
          borderRadius: '50%',
          pointerEvents: 'none',
          boxShadow: '0 0 80px rgba(56, 189, 248, 0.03)'
        }}>
          <div style={{
            position: 'absolute',
            inset: '40px',
            border: '1px dashed rgba(229, 190, 89, 0.08)',
            borderRadius: '50%'
          }} />
        </div>

        <div className="celestial-container" style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '1020px' }}>
          {/* Coordinates & Heritage Header Pill */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.75rem',
            border: '1px solid var(--cosmic-border-gold)',
            background: 'linear-gradient(135deg, rgba(229, 190, 89, 0.14) 0%, rgba(8, 16, 40, 0.88) 100%)',
            backdropFilter: 'blur(14px)',
            padding: '0.45rem 1.4rem',
            fontSize: '0.76rem',
            color: 'var(--cosmic-gold-bright)',
            marginBottom: '2rem',
            boxShadow: '0 0 22px -3px var(--cosmic-gold-glow), inset 0 1px 0 rgba(255,255,255,0.2)',
            borderRadius: 'var(--radius-pill)'
          }} className="font-mono">
            <Sparkles size={14} color="var(--cosmic-gold-bright)" />
            <span>{serverProfile.astrolabeCoordinate}</span>
            <span style={{ color: 'var(--cosmic-border-dim)' }}>//</span>
            <span style={{ fontWeight: 700 }}>EST. {serverProfile.est}</span>
          </div>

          <h1 className="font-serif" style={{
            fontSize: 'clamp(2.7rem, 6.8vw, 4.8rem)',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '0.14em',
            color: '#fff',
            textTransform: 'uppercase',
            marginBottom: '1.4rem',
            textShadow: '0 0 35px rgba(255, 255, 255, 0.35), 0 0 70px rgba(56, 189, 248, 0.25), 0 0 100px rgba(212, 175, 55, 0.15)'
          }}>
            AMPHOREUS UNIVERSE
          </h1>

          <p style={{
            fontSize: 'clamp(1.05rem, 2.2vw, 1.3rem)',
            color: 'var(--cosmic-silver)',
            opacity: 0.95,
            lineHeight: 1.65,
            maxWidth: '780px',
            margin: '0 auto 2.75rem',
            fontWeight: 300,
            textShadow: '0 2px 10px rgba(0,0,0,0.8)'
          }}>
            {serverProfile.tagline}. Suaka kosmik fantasi bagi para penjelajah bintang, arsitek peradaban Minecraft, petualang Teyvat & pelintas rel galaksi.
          </p>

          {/* Action CTAs */}
          <div className="hero-cta-group" style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.4rem',
            marginBottom: '3.75rem'
          }}>
            <a
              href={serverProfile.discordInviteUrl}
              target="_blank"
              rel="noreferrer"
              className="astral-btn astral-btn-gold astral-btn-pill"
              style={{ textDecoration: 'none', padding: '0.95rem 2.2rem', fontSize: '0.92rem' }}
            >
              <span>MASUK SERVER DISCORD</span>
              <ExternalLink size={16} />
            </a>

            <Link
              to="/profile"
              className="astral-btn astral-btn-pill"
              style={{ padding: '0.95rem 2.2rem', fontSize: '0.92rem' }}
            >
              <span>TELUSURI SEJARAH SEMESTA</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Holographic Quick Telemetry HUD Bar (Rounded Non-Flat Island) */}
          <div className="hero-hud-bar" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.25rem',
            background: 'linear-gradient(145deg, rgba(12, 22, 52, 0.75) 0%, rgba(4, 9, 24, 0.9) 100%)',
            border: '1px solid var(--cosmic-border-dim)',
            borderRadius: 'var(--radius-2xl)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            padding: '1.4rem 2rem',
            boxShadow: '0 12px 40px -5px rgba(0,0,0,0.8), 0 0 25px -4px var(--cosmic-cyan-glow), inset 0 1px 1px 0 rgba(255,255,255,0.15)'
          }}>
            <div>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', marginBottom: '0.25rem' }}>WARGA TERDATA</div>
              <div className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>{discordMetrics.totalMembers}</div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-cyan-bright)' }}>● {discordMetrics.activeMembers} Aktif Online</div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', marginBottom: '0.25rem' }}>DEWAN STAFF</div>
              <div className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--cosmic-gold-bright)' }}>{discordMetrics.staffCount}</div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-gold)' }}>Dewan Staff Kosmik</div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', marginBottom: '0.25rem' }}>SENTINEL BOT</div>
              <div className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--cosmic-emerald)' }}>{discordMetrics.totalBots}</div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-emerald)' }}>Realtime Sync Active</div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', marginBottom: '0.25rem' }}>STATUS SISTEM</div>
              <div className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 800, color: '#bae6fd' }}>AURA STABIL</div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-cyan-bright)' }}>Sector Prime Online</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Booming Events & Chronicle Carousel */}
      <section className="celestial-container" style={{ padding: '4.5rem 1.85rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '2.25rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <span className="cosmic-subtitle">✦ CHRONICLE APERTURE</span>
            <h2 className="cosmic-section-title">WARTA & ACARA TERHANGAT</h2>
          </div>
          <Link to="/events" className="astral-btn astral-btn-ghost astral-btn-pill">
            <span>LIHAT SELURUH ACARA</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <MythicCarousel items={carouselItems.length > 0 ? carouselItems : eventsList} />
      </section>

      {/* 3. Live Discord Telemetry Beacon */}
      <section className="celestial-container" style={{ padding: '0 1.85rem 4.5rem' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <span className="cosmic-subtitle">✦ LIVE TELEMETRY</span>
          <h2 className="cosmic-section-title">SINKRONISASI DISCORD REALTIME</h2>
        </div>

        <LiveDiscordBeacon />
      </section>

      {/* 4. Astral Hierarchy Preview */}
      <section style={{
        background: 'linear-gradient(180deg, rgba(6, 12, 28, 0.8) 0%, rgba(3, 7, 18, 0.95) 100%)',
        borderTop: '1px solid var(--cosmic-border-dim)',
        borderBottom: '1px solid var(--cosmic-border-dim)',
        padding: '5rem 1.85rem'
      }}>
        <div className="celestial-container">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '2.75rem',
            flexWrap: 'wrap',
            gap: '1.25rem'
          }}>
            <div>
              <span className="cosmic-subtitle">✦ THE CELESTIAL ORDER</span>
              <h2 className="cosmic-section-title">HIERARKI & DEWAN KOSMIK</h2>
            </div>
            <Link to="/staff" className="astral-btn astral-btn-ghost astral-btn-pill">
              <span>LIHAT SELURUH DEWAN STAFF</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.75rem'
          }}>
            {staffList.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--cosmic-text-muted)', fontFamily: 'var(--cosmic-font-mono)' }}>
                ✦ MENYINKRONKAN PERSONEL STAFF DENGAN DISCORD GATEWAY... ✦
              </div>
            )}
            {staffList.map((staff) => {
              const tierUpper = (staff.tier || '').toUpperCase();
              const isPrimordial = tierUpper === 'PRIMORDIAL';
              const isTitan = tierUpper === 'TITAN';
              const isOlympus = tierUpper === 'OLYMPUS' || tierUpper === 'OLIMPUS' || tierUpper === 'HONORARY' || tierUpper === 'HONORARY CADRE';
              const isGodling = tierUpper === 'GODLING' || tierUpper === 'TRIAL STAFF';
              const displayTier = isOlympus
                ? 'Olympus (Guardian)'
                : isGodling
                ? 'Godling (Trial Staff)'
                : staff.tier;
              const tierColor = isPrimordial
                ? 'var(--cosmic-gold)'
                : isTitan
                ? '#f87171'
                : isOlympus
                ? '#38bdf8'
                : isGodling
                ? 'var(--cosmic-emerald)'
                : 'var(--cosmic-purple)';
              const tierGlow = isPrimordial
                ? 'var(--cosmic-gold-glow)'
                : isTitan
                ? 'rgba(248, 113, 113, 0.45)'
                : isOlympus
                ? 'rgba(56, 189, 248, 0.45)'
                : isGodling
                ? 'rgba(52, 211, 153, 0.45)'
                : 'var(--cosmic-purple-glow)';

              return (
                <div
                  key={staff.id}
                  className={`astral-frame ${isPrimordial ? 'astral-frame-gold' : ''}`}
                  style={{ display: 'flex', flexDirection: 'column' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', marginBottom: '1.4rem' }}>
                    <div style={{ position: 'relative' }}>
                      <img
                        src={staff.avatarUrl}
                        alt={staff.name}
                        style={{
                          width: '68px',
                          height: '68px',
                          objectFit: 'cover',
                          border: `2px solid ${tierColor}`,
                          boxShadow: `0 0 18px ${tierGlow}`,
                          borderRadius: 'var(--radius-pill)'
                        }}
                      />
                      <span style={{
                        position: 'absolute',
                        bottom: '-4px',
                        right: '-4px',
                        width: '22px',
                        height: '22px',
                        backgroundColor: 'var(--cosmic-void)',
                        border: `1px solid ${tierColor}`,
                        color: tierColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        borderRadius: 'var(--radius-pill)'
                      }}>
                        {staff.sigil || '✦'}
                      </span>
                    </div>

                    <div>
                      <div className="font-mono" style={{
                        fontSize: '0.72rem',
                        color: tierColor,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        fontWeight: 600
                      }}>
                        {displayTier} {staff.subRole && staff.subRole !== staff.roleTitle ? `• ${staff.subRole}` : ''}
                      </div>
                      <h3 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700, margin: '0.15rem 0' }}>
                        {staff.name}
                      </h3>
                    </div>
                  </div>

                  <p style={{
                    fontSize: '0.88rem',
                    color: 'var(--cosmic-silver)',
                    opacity: 0.9,
                    lineHeight: '1.6',
                    marginBottom: '1.4rem',
                    flex: 1
                  }}>
                    {staff.responsibility}
                  </p>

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
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Game Sites Hub Preview */}
      <section className="celestial-container" style={{ padding: '5rem 1.85rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '2.75rem',
          flexWrap: 'wrap',
          gap: '1.25rem'
        }}>
          <div>
            <span className="cosmic-subtitle">✦ GAMING REALMS & EXPEDITIONS</span>
            <h2 className="cosmic-section-title">SEKTOR PERMAINAN KOMUNITAS</h2>
          </div>
          <Link to="/games" className="astral-btn astral-btn-ghost astral-btn-pill">
            <span>PORTAL REALM LENGKAP</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '2rem'
        }}>
          {/* Portal 1: Dedicated Minecraft Server */}
          {minecraftGame && (
            <div className="astral-frame astral-frame-gold game-realm-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{
                height: '220px',
                backgroundImage: `url(${minecraftGame.bannerUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--cosmic-border-gold)',
                marginBottom: '1.4rem',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, transparent 40%, rgba(2, 5, 14, 0.92) 100%)'
                }} />
                <div style={{
                  position: 'absolute',
                  top: '0.85rem',
                  right: '0.85rem',
                  backgroundColor: 'rgba(3, 7, 18, 0.92)',
                  border: '1px solid var(--cosmic-emerald)',
                  borderRadius: 'var(--radius-pill)',
                  color: 'var(--cosmic-emerald)',
                  fontSize: '0.7rem',
                  fontFamily: 'var(--cosmic-font-mono)',
                  padding: '0.28rem 0.78rem',
                  boxShadow: '0 0 14px rgba(52, 211, 153, 0.35)'
                }}>
                  ● {minecraftGame.status}
                </div>
                <div style={{
                  position: 'absolute',
                  bottom: '0.85rem',
                  left: '0.85rem'
                }}>
                  <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.66rem', backgroundColor: 'rgba(5, 10, 26, 0.9)' }}>
                    <Server size={11} />
                    <span>SERVER MINECRAFT KHUSUS</span>
                  </span>
                </div>
              </div>

              <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold-bright)', marginBottom: '0.45rem', letterSpacing: '0.06em' }}>
                {minecraftGame.genre} • {minecraftGame.version}
              </div>

              <h3 className="font-serif" style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '0.85rem', fontWeight: 800 }}>
                {minecraftGame.name}
              </h3>

              <p style={{ fontSize: '0.9rem', color: 'var(--cosmic-silver)', opacity: 0.9, lineHeight: '1.65', marginBottom: '1.4rem', flex: 1 }}>
                {minecraftGame.description}
              </p>

              {/* Server IP with Instant Copy */}
              {minecraftGame.serverIp && (
                <div style={{
                  backgroundColor: 'rgba(6, 12, 28, 0.85)',
                  border: '1px solid var(--cosmic-border-gold)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1.15rem',
                  marginBottom: '1.35rem',
                  fontFamily: 'var(--cosmic-font-mono)',
                  fontSize: '0.82rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <span style={{ color: '#fff', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis' }}>{minecraftGame.serverIp}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(minecraftGame.id, minecraftGame.serverIp)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: copiedIp === minecraftGame.id ? 'var(--cosmic-emerald)' : 'var(--cosmic-gold)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '0.2rem 0.5rem'
                    }}
                  >
                    {copiedIp === minecraftGame.id ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedIp === minecraftGame.id ? 'TERSALIN' : 'SALIN IP'}</span>
                  </button>
                </div>
              )}

              <Link
                to="/games/minecraft"
                className="astral-btn astral-btn-gold astral-btn-pill"
                style={{ width: '100%' }}
              >
                <span>INFO SERVER MINECRAFT</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          )}

          {/* Portal 2: Official Game News Hub (All Non-Minecraft Games) */}
          <div className="astral-frame game-realm-card" style={{ display: 'flex', flexDirection: 'column', borderColor: 'var(--cosmic-border-mid)' }}>
            <div style={{
              height: '220px',
              backgroundImage: 'url(https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--cosmic-border-mid)',
              marginBottom: '1.4rem',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(4, 10, 28, 0.25) 0%, rgba(2, 5, 14, 0.94) 100%)'
              }} />
              <div style={{
                position: 'absolute',
                top: '0.85rem',
                right: '0.85rem',
                backgroundColor: 'rgba(3, 7, 18, 0.92)',
                border: '1px solid var(--cosmic-cyan)',
                borderRadius: 'var(--radius-pill)',
                color: 'var(--cosmic-cyan-bright)',
                fontSize: '0.7rem',
                fontFamily: 'var(--cosmic-font-mono)',
                padding: '0.28rem 0.78rem'
              }}>
                ✦ {officialNewsGames.length} DIVISI GAME
              </div>
              <div style={{
                position: 'absolute',
                bottom: '0.85rem',
                left: '0.85rem'
              }}>
                <span className="celestial-pill celestial-pill-emerald" style={{ fontSize: '0.66rem', backgroundColor: 'rgba(5, 10, 26, 0.9)' }}>
                  <Radio size={11} />
                  <span>{totalOfficialFeeds} UPDATE DISCORD OFFICIAL</span>
                </span>
              </div>
            </div>

            <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)', marginBottom: '0.45rem', letterSpacing: '0.06em' }}>
              PORTAL TERPADU • SELURUH DIVISI GAME
            </div>

            <h3 className="font-serif" style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '0.85rem', fontWeight: 800 }}>
              Official Game News Hub
            </h3>

            <p style={{ fontSize: '0.9rem', color: 'var(--cosmic-silver)', opacity: 0.9, lineHeight: '1.65', marginBottom: '1.15rem' }}>
              Akses seluruh menu divisi game Amphoreus Universe (termasuk berita official Minecraft) dalam satu halaman khusus, lalu pilih game untuk melihat berita & pengumuman resmi Discord masing-masing.
            </p>

            {/* Preview Game Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.4rem', flex: 1, alignContent: 'flex-start' }}>
              {officialNewsGames.map((g) => (
                <span key={g.id} className="celestial-pill" style={{ fontSize: '0.66rem', padding: '0.26rem 0.65rem' }}>
                  ✦ {g.name}
                </span>
              ))}
            </div>

            <Link
              to="/games/official-news"
              className="astral-btn astral-btn-pill"
              style={{ width: '100%' }}
            >
              <Newspaper size={15} />
              <span>MASUK KE OFFICIAL NEWS</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
