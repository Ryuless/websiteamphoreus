import { useCosmicData } from '../../context/CosmicDataContext';
import { Users, Bot, Shield, Radio, ExternalLink, Sparkles, Activity } from 'lucide-react';

export default function LiveDiscordBeacon() {
  const { discordMetrics, serverProfile } = useCosmicData();

  const humanTotal = discordMetrics.totalMembers ?? 0;
  const humanActive = discordMetrics.activeMembers ?? 0;
  const botTotal = discordMetrics.totalBots ?? 0;
  const botActive = discordMetrics.activeBots ?? 0;
  const staffCount = discordMetrics.staffCount ?? 0;
  const isConnected = discordMetrics.connected !== false;

  const memberOnlineRatio = humanTotal > 0 ? Math.min(100, Math.max(8, Math.round((humanActive / humanTotal) * 100))) : 0;
  const botOnlineRatio = botTotal > 0 ? Math.min(100, Math.max(12, Math.round((botActive / botTotal) * 100))) : 0;

  return (
    <div
      className="astral-frame discord-beacon-card"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--radius-2xl)',
        background: 'linear-gradient(155deg, rgba(14, 26, 58, 0.86) 0%, rgba(5, 10, 26, 0.95) 60%, rgba(10, 18, 42, 0.9) 100%)',
        border: '1px solid var(--cosmic-border-mid)',
        boxShadow: '0 20px 55px -12px rgba(0, 0, 0, 0.85), 0 0 35px -6px rgba(56, 189, 248, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.16)'
      }}
    >
      {/* Ambient Atmospheric Glow Orbs */}
      <div
        style={{
          position: 'absolute',
          top: '-80px',
          right: '-60px',
          width: '280px',
          height: '280px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.2) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-90px',
          left: '-50px',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(229, 190, 89, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />

      {/* Top Header Row */}
      <div
        className="discord-beacon-header"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(56, 189, 248, 0.16)',
          paddingBottom: '1.35rem',
          marginBottom: '1.85rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
          <div
            className="beacon-icon-badge"
            style={{
              width: '46px',
              height: '46px',
              flexShrink: 0,
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.24) 0%, rgba(12, 24, 58, 0.92) 100%)',
              border: '1px solid rgba(125, 211, 252, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 24px rgba(56, 189, 248, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.25)'
            }}
          >
            <Radio size={20} color="var(--cosmic-cyan-bright)" />
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              className="font-mono"
              style={{
                fontSize: '0.88rem',
                letterSpacing: '0.11em',
                color: '#fff',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem'
              }}
            >
              <span>DISCORD REALTIME TELEMETRY BEACON</span>
              {discordMetrics.serverName && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '0.15rem 0.6rem',
                    borderRadius: 'var(--radius-pill)',
                    background: 'rgba(229, 190, 89, 0.14)',
                    border: '1px solid rgba(229, 190, 89, 0.35)',
                    color: 'var(--cosmic-gold-bright)',
                    letterSpacing: '0.08em'
                  }}
                >
                  {discordMetrics.serverName.toUpperCase()}
                </span>
              )}
            </div>
            <div
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--cosmic-text-dim)',
                marginTop: '0.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <Activity size={12} color="var(--cosmic-cyan)" />
              <span>PROTOKOL SINKRONISASI FIRESTORE DUA ARAH // LIVE STATE</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className={`celestial-pill ${isConnected ? 'celestial-pill-emerald' : 'celestial-pill-crimson'}`}>
            <span
              className="telemetry-pulse"
              style={{
                backgroundColor: isConnected ? 'var(--cosmic-emerald)' : 'var(--cosmic-crimson)',
                boxShadow: isConnected ? '0 0 10px var(--cosmic-emerald)' : '0 0 10px var(--cosmic-crimson)'
              }}
            />
            <span>{isConnected ? 'BEACON TERSAMBUNG AKTIF' : 'BEACON TERPUTUS'}</span>
          </span>
        </div>
      </div>

      {/* Metrics Pods Grid */}
      <div
        className="discord-beacon-grid"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '1.35rem',
          marginBottom: '1.85rem'
        }}
      >
        {/* Pod 1: Warga */}
        <div
          className="discord-metric-pod discord-metric-pod-cyan"
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(145deg, rgba(14, 28, 62, 0.8) 0%, rgba(6, 12, 30, 0.94) 100%)',
            border: '1px solid rgba(56, 189, 248, 0.28)',
            borderRadius: 'var(--radius-xl)',
            padding: '1.55rem',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.14), 0 8px 24px rgba(0, 0, 0, 0.45)'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '14%',
              right: '14%',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, var(--cosmic-cyan-bright), transparent)',
              opacity: 0.85
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: 'var(--cosmic-text-dim)', fontWeight: 600 }}>
              TOTAL WARGA
            </span>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(56, 189, 248, 0.14)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Users size={16} color="var(--cosmic-cyan-bright)" />
            </div>
          </div>

          <div className="font-serif" style={{ fontSize: '2.45rem', color: '#fff', fontWeight: 800, lineHeight: 1.1, textShadow: '0 0 22px rgba(56, 189, 248, 0.35)' }}>
            {humanTotal}
          </div>

          <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-cyan-bright)', marginTop: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--cosmic-emerald)', boxShadow: '0 0 8px var(--cosmic-emerald)' }} />
              <span>{humanActive} Sedang Online</span>
            </span>
            <span style={{ opacity: 0.7 }}>{memberOnlineRatio}%</span>
          </div>

          <div className="discord-metric-bar" style={{ marginTop: '0.75rem' }}>
            <div
              style={{
                width: `${memberOnlineRatio}%`,
                height: '100%',
                borderRadius: 'var(--radius-pill)',
                background: 'linear-gradient(90deg, var(--cosmic-cyan), var(--cosmic-emerald))',
                boxShadow: '0 0 12px rgba(56, 189, 248, 0.55)',
                transition: 'width 0.6s ease'
              }}
            />
          </div>
        </div>

        {/* Pod 2: Sentinel Bot */}
        <div
          className="discord-metric-pod discord-metric-pod-gold"
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(145deg, rgba(34, 26, 12, 0.74) 0%, rgba(10, 14, 30, 0.94) 100%)',
            border: '1px solid rgba(229, 190, 89, 0.36)',
            borderRadius: 'var(--radius-xl)',
            padding: '1.55rem',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.16), 0 8px 24px rgba(0, 0, 0, 0.45)'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '14%',
              right: '14%',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, var(--cosmic-gold-bright), transparent)',
              opacity: 0.85
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: 'var(--cosmic-text-dim)', fontWeight: 600 }}>
              TOTAL BOT SENTINEL
            </span>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(229, 190, 89, 0.16)',
                border: '1px solid rgba(229, 190, 89, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Bot size={16} color="var(--cosmic-gold-bright)" />
            </div>
          </div>

          <div className="font-serif" style={{ fontSize: '2.45rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800, lineHeight: 1.1, textShadow: '0 0 22px rgba(229, 190, 89, 0.35)' }}>
            {botTotal}
          </div>

          <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-gold)', marginTop: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--cosmic-gold-bright)', boxShadow: '0 0 8px var(--cosmic-gold-bright)' }} />
              <span>{botActive} Bot Aktif Online</span>
            </span>
            <span style={{ opacity: 0.75 }}>{botOnlineRatio}%</span>
          </div>

          <div className="discord-metric-bar" style={{ marginTop: '0.75rem' }}>
            <div
              style={{
                width: `${botOnlineRatio}%`,
                height: '100%',
                borderRadius: 'var(--radius-pill)',
                background: 'linear-gradient(90deg, var(--cosmic-gold), var(--cosmic-gold-bright))',
                boxShadow: '0 0 12px rgba(229, 190, 89, 0.55)',
                transition: 'width 0.6s ease'
              }}
            />
          </div>
        </div>

        {/* Pod 3: Dewan Staff */}
        <div
          className="discord-metric-pod discord-metric-pod-purple"
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(145deg, rgba(30, 18, 54, 0.78) 0%, rgba(9, 12, 30, 0.94) 100%)',
            border: '1px solid rgba(192, 132, 252, 0.38)',
            borderRadius: 'var(--radius-xl)',
            padding: '1.55rem',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.16), 0 8px 24px rgba(0, 0, 0, 0.45)'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '14%',
              right: '14%',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, var(--cosmic-purple), transparent)',
              opacity: 0.9
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: 'var(--cosmic-text-dim)', fontWeight: 600 }}>
              DEWAN STAFF KOSMIK
            </span>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(192, 132, 252, 0.16)',
                border: '1px solid rgba(192, 132, 252, 0.42)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Shield size={16} color="var(--cosmic-purple)" />
            </div>
          </div>

          <div className="font-serif" style={{ fontSize: '2.45rem', color: '#f3e8ff', fontWeight: 800, lineHeight: 1.1, textShadow: '0 0 22px rgba(192, 132, 252, 0.4)' }}>
            {staffCount}
          </div>

          <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-purple)', marginTop: '0.7rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={13} />
            <span>Primordial • Titan • Olympus • Demigod • Godling</span>
          </div>

          <div className="discord-metric-bar" style={{ marginTop: '0.75rem' }}>
            <div
              style={{
                width: staffCount > 0 ? '100%' : '0%',
                height: '100%',
                borderRadius: 'var(--radius-pill)',
                background: 'linear-gradient(90deg, #a855f7, #e879f9)',
                boxShadow: '0 0 12px rgba(192, 132, 252, 0.5)',
                transition: 'width 0.6s ease'
              }}
            />
          </div>
        </div>
      </div>

      {/* Sleek CTA Footer */}
      <div
        className="discord-beacon-footer"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '1.25rem',
          borderTop: '1px solid rgba(56, 189, 248, 0.14)',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div
          className="font-mono"
          style={{
            fontSize: '0.74rem',
            color: 'var(--cosmic-text-dim)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem'
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: isConnected ? 'var(--cosmic-emerald)' : 'var(--cosmic-crimson)',
              boxShadow: isConnected ? '0 0 10px var(--cosmic-emerald)' : '0 0 10px var(--cosmic-crimson)',
              flexShrink: 0
            }}
          />
          <span>
            STATUS DISCORD:{' '}
            <strong style={{ color: '#fff' }}>
              {isConnected ? 'TERHUBUNG REALTIME KE AMPHOREUS SENTINEL BOT' : 'MENUNGGU KONEKSI ULANG (/connect)'}
            </strong>
          </span>
        </div>

        <a
          href={serverProfile.discordInviteUrl}
          target="_blank"
          rel="noreferrer"
          className="astral-btn astral-btn-gold astral-btn-pill discord-beacon-cta"
          style={{ padding: '0.68rem 1.65rem', fontSize: '0.8rem' }}
        >
          <span>GABUNG DISCORD SERVER</span>
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}
