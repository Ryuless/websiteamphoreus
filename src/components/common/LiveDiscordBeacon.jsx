import { useCosmicData } from '../../context/CosmicDataContext';
import { Users, Bot, Shield, Hash, Radio, ExternalLink } from 'lucide-react';

export default function LiveDiscordBeacon({ compact = false }) {
  const { discordMetrics, serverProfile } = useCosmicData();

  const humanTotal = discordMetrics.totalMembers ?? 0;
  const humanActive = discordMetrics.activeMembers ?? 0;
  const botTotal = discordMetrics.totalBots ?? 0;
  const botActive = discordMetrics.activeBots ?? 0;
  const staffCount = discordMetrics.staffCount ?? 0;
  const channels = discordMetrics.channels || [];
  const roles = discordMetrics.roles || [];

  return (
    <div className="astral-frame" style={{ position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-2xl)' }}>
      {/* Ambient background light beam */}
      <div style={{
        position: 'absolute',
        top: '-50px',
        right: '-50px',
        width: '240px',
        height: '240px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      {/* Top Banner Tag */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--cosmic-border-dim)',
        paddingBottom: '1.25rem',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '0.85rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(56, 189, 248, 0.16)',
            border: '1px solid var(--cosmic-border-mid)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px var(--cosmic-cyan-glow)'
          }}>
            <Radio size={18} color="var(--cosmic-cyan-bright)" />
          </div>
          <div>
            <div className="font-mono" style={{ fontSize: '0.86rem', letterSpacing: '0.12em', color: '#fff', fontWeight: 700 }}>
              DISCORD REALTIME TELEMETRY BEACON {discordMetrics.serverName ? `// ${discordMetrics.serverName.toUpperCase()}` : ''}
            </div>
            <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-muted)' }}>
              PROTOKOL SINKRONISASI FIRESTORE DUA ARAH // LIVE STATE
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="celestial-pill celestial-pill-emerald">
            <span className="telemetry-pulse"></span>
            <span>BEACON TERSAMBUNG AKTIF</span>
          </span>
        </div>
      </div>

      {/* Metrics Pods Grid with Rounded Aesthetic Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        {/* Metric 1: Warga */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(14, 26, 56, 0.75) 0%, rgba(6, 12, 30, 0.9) 100%)',
          border: '1px solid var(--cosmic-border-dim)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.5rem',
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.1), 0 4px 18px rgba(0, 0, 0, 0.4)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>TOTAL WARGA</span>
            <Users size={16} color="var(--cosmic-cyan)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.2rem', color: '#fff', fontWeight: 800 }}>
            {humanTotal}
          </div>
          <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-cyan-bright)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--cosmic-emerald)' }}></span>
            <span>{humanActive} Sedang Online</span>
          </div>
        </div>

        {/* Metric 2: Bot */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(28, 22, 10, 0.7) 0%, rgba(12, 16, 32, 0.9) 100%)',
          border: '1px solid var(--cosmic-border-gold)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.5rem',
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.15), 0 4px 18px rgba(0, 0, 0, 0.4)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>TOTAL BOT SENTINEL</span>
            <Bot size={16} color="var(--cosmic-gold)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.2rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800 }}>
            {botTotal}
          </div>
          <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-gold)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--cosmic-gold-bright)' }}></span>
            <span>{botActive} Bot Aktif Online</span>
          </div>
        </div>

        {/* Metric 3: Staff */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(26, 16, 46, 0.7) 0%, rgba(10, 12, 32, 0.9) 100%)',
          border: '1px solid rgba(192, 132, 252, 0.35)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.5rem',
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.15), 0 4px 18px rgba(0, 0, 0, 0.4)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>DEWAN STAFF KOSMIK</span>
            <Shield size={16} color="var(--cosmic-purple)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.2rem', color: '#f3e8ff', fontWeight: 800 }}>
            {staffCount}
          </div>
          <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-purple)', marginTop: '0.5rem' }}>
            Primordial, Titan, Demigod
          </div>
        </div>
      </div>

      {/* Expanded Sections (when not compact) */}
      {!compact && (
        <div>
          {/* Roles Tags */}
          {roles.length > 0 && (
            <div style={{ marginBottom: '1.75rem' }}>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-gold)', marginBottom: '0.75rem', letterSpacing: '0.1em' }}>
                ✦ ROLES & KASTA DISCORD UTAMA
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {roles.map((r, i) => (
                  <span
                    key={i}
                    className="celestial-pill"
                    style={{
                      borderColor: r.color ? `${r.color}55` : 'var(--cosmic-border-dim)',
                      color: r.color || 'var(--cosmic-silver)',
                      backgroundColor: r.color ? `${r.color}15` : 'rgba(56, 189, 248, 0.08)'
                    }}
                  >
                    <span>{r.name}</span>
                    <span style={{ opacity: 0.6 }}>({r.count})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Active Channels */}
          {channels.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-cyan)', marginBottom: '0.75rem', letterSpacing: '0.1em' }}>
                ✦ SALURAN FREKUENSI DISCORD TERHUBUNG
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.65rem' }}>
                {channels.slice(0, 6).map((c, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'rgba(10, 18, 42, 0.65)',
                      border: '1px solid var(--cosmic-border-dim)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.65rem 0.95rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.82rem',
                      color: 'var(--cosmic-silver)'
                    }}
                  >
                    <Hash size={14} color="var(--cosmic-cyan)" />
                    <span style={{ fontWeight: 600 }}>{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CTA Footer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: '1.25rem',
        borderTop: '1px solid var(--cosmic-border-dim)',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-text-muted)' }}>
          ✦ STATUS DISCORD: TERHUBUNG REALTIME KE BOT AMPHOREUS SENTINEL
        </div>
        <a
          href={serverProfile.discordInviteUrl}
          target="_blank"
          rel="noreferrer"
          className="astral-btn astral-btn-gold astral-btn-pill"
          style={{ padding: '0.55rem 1.4rem', fontSize: '0.8rem' }}
        >
          <span>GABUNG DISCORD SERVER</span>
          <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}
