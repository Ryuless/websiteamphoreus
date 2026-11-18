import { useCosmicData } from '../../context/CosmicDataContext';
import { Users, Bot, Shield, Sparkles, Activity } from 'lucide-react';

export default function TelemetryBar() {
  const { discordMetrics, syncStatus } = useCosmicData();

  return (
    <div className="telemetry-ticker">
      <div className="telemetry-inner">
        <div className="telemetry-left">
          <div className="telemetry-pill telemetry-pill-live" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            background: 'rgba(56, 189, 248, 0.1)',
            padding: '0.2rem 0.65rem',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid rgba(56, 189, 248, 0.2)'
          }}>
            <span className="telemetry-pulse"></span>
            <span style={{ color: 'var(--cosmic-cyan-bright)', fontWeight: 600 }}>TELEMETRY</span>
            <span style={{ color: 'var(--cosmic-border-bright)' }}>//</span>
            <span style={{ color: '#fff' }}>LIVE</span>
          </div>

          <div className="telemetry-pill telemetry-pill-members" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(15, 26, 56, 0.6)',
            padding: '0.2rem 0.65rem',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--cosmic-border-dim)'
          }}>
            <Users size={12} color="var(--cosmic-cyan)" />
            <span>WARGA ONLINE:</span>
            <strong style={{ color: '#fff' }}>{discordMetrics.activeMembers ?? 0}</strong>
            <span style={{ color: 'var(--cosmic-text-muted)' }}>/ {discordMetrics.totalMembers ?? 0}</span>
          </div>

          <div className="telemetry-pill telemetry-pill-bot" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(28, 22, 10, 0.6)',
            padding: '0.2rem 0.65rem',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--cosmic-border-gold)'
          }}>
            <Bot size={12} color="var(--cosmic-gold)" />
            <span>SENTINEL BOT:</span>
            <strong style={{ color: 'var(--cosmic-gold-bright)' }}>{discordMetrics.activeBots ?? 0}</strong>
            <span style={{ color: 'var(--cosmic-text-muted)' }}>/ {discordMetrics.totalBots ?? 0}</span>
          </div>

          <div className="telemetry-pill telemetry-pill-staff" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(24, 15, 40, 0.6)',
            padding: '0.2rem 0.65rem',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid rgba(192, 132, 252, 0.25)'
          }}>
            <Shield size={12} color="var(--cosmic-purple)" />
            <span>DEWAN STAFF:</span>
            <strong style={{ color: '#f3e8ff' }}>{discordMetrics.staffCount ?? 0}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--cosmic-gold)' }}>
            <Sparkles size={11} />
            <span>EST. JUNI 2026</span>
          </span>

          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '0.18rem 0.65rem',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: syncStatus.mode === 'firestore_live' ? 'rgba(52, 211, 153, 0.12)' : 'rgba(56, 189, 248, 0.12)',
            border: `1px solid ${syncStatus.mode === 'firestore_live' ? 'rgba(52, 211, 153, 0.35)' : 'rgba(56, 189, 248, 0.35)'}`,
            color: syncStatus.mode === 'firestore_live' ? 'var(--cosmic-emerald)' : 'var(--cosmic-cyan-bright)'
          }}>
            <Activity size={11} />
            <span>{syncStatus.mode === 'firestore_live' ? 'FIRESTORE CLOUD' : 'LOCAL CACHE'}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
