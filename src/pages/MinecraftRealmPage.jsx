import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useCosmicData } from '../context/CosmicDataContext';
import {
  ArrowLeft,
  Copy,
  Check,
  Users,
  Server,
  RefreshCw,
  Shield,
  Sparkles,
  Cpu,
  Globe,
  Terminal,
  BookOpen,
  Compass
} from 'lucide-react';

export default function MinecraftRealmPage() {
  const { gamesList, serverProfile } = useCosmicData();

  const mcGame = gamesList.find((g) => g.id === 'minecraft') || {
    id: 'minecraft',
    name: 'Minecraft: Amphoreus Universe',
    genre: 'Astral Survival & Mythic Realm',
    version: '1.21.x (Java & Bedrock Cross-Play)',
    serverIp: 'play.amphoreus.net',
    port: '25565',
    bedrockIp: 'play.amphoreus.net',
    bedrockPort: '19132',
    status: 'ONLINE',
    activePlayers: 0,
    maxPlayers: 150,
    motd: 'Selamat datang di Amphoreus Universe Minecraft Realm — Jelajahi galaksi blok tanpa batas!',
    bannerUrl: 'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=1400&q=80',
    description:
      'Realm survival multiplayer terdedikasi milik komunitas Amphoreus Universe. Dilengkapi custom enchantments, ekonomi galaksi, sistem klaim lahan anti-grief, dan event dungeon berkala.',
    features: [
      'Cross-Play Java & Bedrock',
      'Astral Economy & Trade Hub',
      'Land Claim Anti-Grief',
      'Custom Dungeons & Bosses',
      'Guild Citadel War',
      'High-Tickrate Dedicated Node'
    ],
    rules: [
      'Dilarang menggunakan cheat, X-Ray, hacked client, atau eksploitasi bug.',
      'Hormati bangunan dan lahan klaim pemain lain — anti-griefing mutlak.',
      'Jaga etika obrolan di in-game chat sesuai Piagam Amphoreus Universe.',
      'Laporkan bug atau anomali server kepada Dewan Staff atau Olympus Guardians.'
    ]
  };

  const [liveStatus, setLiveStatus] = useState(null);
  const [checking, setChecking] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  const queryAddress = mcGame.port && mcGame.port !== '25565'
    ? `${mcGame.serverIp}:${mcGame.port}`
    : mcGame.serverIp;

  const fetchLiveServerStatus = useCallback(async () => {
    if (!mcGame.serverIp) return;
    setChecking(true);
    try {
      const res = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(queryAddress)}`);
      if (res.ok) {
        const data = await res.json();
        setLiveStatus(data);
      }
    } catch {
      // Fallback cleanly to Firestore configured data
    } finally {
      setChecking(false);
    }
  }, [mcGame.serverIp, queryAddress]);

  useEffect(() => {
    if (!mcGame.serverIp) return;
    let active = true;
    fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(queryAddress)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setLiveStatus(data);
      })
      .catch(() => {
        // Fallback cleanly to Firestore configured data
      });
    return () => {
      active = false;
    };
  }, [mcGame.serverIp, queryAddress]);

  const handleCopy = (key, value) => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2200);
  };

  const isOnline = liveStatus ? Boolean(liveStatus.online) : String(mcGame.status || '').toUpperCase().includes('ONLINE');
  const onlinePlayers = liveStatus?.online ? (liveStatus.players?.online ?? 0) : (mcGame.activePlayers ?? 0);
  const maxPlayers = liveStatus?.online ? (liveStatus.players?.max ?? mcGame.maxPlayers ?? 100) : (mcGame.maxPlayers ?? 100);
  const playerList = liveStatus?.online && Array.isArray(liveStatus.players?.list) ? liveStatus.players.list : [];
  const detectedVersion = liveStatus?.online && liveStatus.version ? liveStatus.version : mcGame.version;
  const detectedMotd = liveStatus?.online && liveStatus.motd?.clean?.length
    ? liveStatus.motd.clean.join(' ')
    : (mcGame.motd || mcGame.description);
  const playerRatio = maxPlayers > 0 ? Math.min(100, Math.round((onlinePlayers / maxPlayers) * 100)) : 0;

  const rulesList = Array.isArray(mcGame.rules)
    ? mcGame.rules
    : typeof mcGame.rules === 'string' && mcGame.rules.trim()
    ? mcGame.rules.split('\n').map((r) => r.trim()).filter(Boolean)
    : [
        'Dilarang menggunakan cheat, X-Ray, hacked client, atau eksploitasi bug.',
        'Hormati bangunan dan wilayah klaim pemain lain — anti-griefing mutlak.',
        'Jaga etika komunikasi di in-game chat sesuai aturan Amphoreus Universe.',
        'Hubungi Dewan Staff / Olympus Guardians di Discord jika terjadi kendala.'
      ];

  return (
    <div className="celestial-container" style={{ padding: '2.5rem 1.85rem 6rem' }}>
      {/* Top Back Navigation */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <Link
          to="/games"
          className="astral-btn astral-btn-ghost astral-btn-pill"
          style={{ padding: '0.5rem 1.15rem', fontSize: '0.78rem' }}
        >
          <ArrowLeft size={15} />
          <span>KEMBALI KE GAME REALMS</span>
        </Link>

        <button
          type="button"
          onClick={fetchLiveServerStatus}
          disabled={checking}
          className="astral-btn astral-btn-pill"
          style={{ padding: '0.5rem 1.15rem', fontSize: '0.76rem' }}
        >
          <RefreshCw size={14} className={checking ? 'cosmic-spin' : ''} />
          <span>{checking ? 'MEMERIKSA SERVER...' : 'PERBARUI STATUS LIVE'}</span>
        </button>
      </div>

      {/* Hero Banner Card */}
      <div
        className="astral-frame astral-frame-gold"
        style={{
          padding: 0,
          borderRadius: 'var(--radius-2xl)',
          overflow: 'hidden',
          marginBottom: '2.5rem'
        }}
      >
        <div
          style={{
            position: 'relative',
            minHeight: '300px',
            backgroundImage: `url(${mcGame.bannerUrl || 'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=1400&q=80'})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: '2.5rem'
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(2, 5, 14, 0.35) 0%, rgba(2, 5, 14, 0.78) 55%, rgba(2, 5, 14, 0.98) 100%)'
            }}
          />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <span className={`celestial-pill ${isOnline ? 'celestial-pill-emerald' : 'celestial-pill-crimson'}`}>
                <span
                  className="telemetry-pulse"
                  style={{
                    backgroundColor: isOnline ? 'var(--cosmic-emerald)' : 'var(--cosmic-crimson)'
                  }}
                />
                <span>{isOnline ? 'SERVER ONLINE' : 'SERVER OFFLINE / STANDBY'}</span>
              </span>

              <span className="celestial-pill celestial-pill-gold">
                <Sparkles size={12} />
                <span>{mcGame.genre || 'SURVIVAL REALM'}</span>
              </span>

              {liveStatus?.software && (
                <span className="celestial-pill">
                  <Cpu size={12} />
                  <span>{liveStatus.software}</span>
                </span>
              )}
            </div>

            <h1 className="font-serif" style={{ fontSize: 'clamp(1.85rem, 4.2vw, 3.1rem)', color: '#fff', fontWeight: 900, letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
              {mcGame.name}
            </h1>

            <p style={{ color: 'var(--cosmic-silver)', fontSize: '0.98rem', lineHeight: 1.7, maxWidth: '820px' }}>
              {mcGame.description}
            </p>
          </div>
        </div>

        {/* MOTD Strip */}
        {detectedMotd && (
          <div
            style={{
              padding: '1rem 2rem',
              background: 'rgba(6, 12, 28, 0.92)',
              borderTop: '1px solid var(--cosmic-border-dim)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap'
            }}
          >
            <Terminal size={15} color="var(--cosmic-gold)" />
            <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold)', fontWeight: 700 }}>
              MOTD:
            </span>
            <span className="font-mono" style={{ fontSize: '0.82rem', color: 'var(--cosmic-silver)' }}>
              {detectedMotd}
            </span>
          </div>
        )}
      </div>

      {/* Live Telemetry Metric Pods */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '1.35rem',
          marginBottom: '2.5rem'
        }}
      >
        {/* Online Players */}
        <div className="astral-frame" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>PEMAIN ONLINE</span>
            <Users size={16} color="var(--cosmic-emerald)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.15rem', fontWeight: 800, color: '#fff' }}>
            {onlinePlayers} <span style={{ fontSize: '1.1rem', color: 'var(--cosmic-text-muted)' }}>/ {maxPlayers}</span>
          </div>
          <div className="discord-metric-bar" style={{ marginTop: '0.75rem' }}>
            <div
              style={{
                width: `${Math.max(playerRatio, onlinePlayers > 0 ? 6 : 0)}%`,
                height: '100%',
                borderRadius: 'var(--radius-pill)',
                background: 'linear-gradient(90deg, var(--cosmic-emerald), var(--cosmic-cyan))',
                transition: 'width 0.5s ease'
              }}
            />
          </div>
        </div>

        {/* Version */}
        <div className="astral-frame" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>VERSI MINECRAFT</span>
            <Server size={16} color="var(--cosmic-cyan)" />
          </div>
          <div className="font-serif" style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--cosmic-cyan-bright)', lineHeight: 1.3 }}>
            {detectedVersion || '1.21.x'}
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-muted)', marginTop: '0.45rem' }}>
            Kompatibel Java & Bedrock
          </div>
        </div>

        {/* Mode */}
        <div className="astral-frame" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>GAMEMODE UTAMA</span>
            <Compass size={16} color="var(--cosmic-gold)" />
          </div>
          <div className="font-serif" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--cosmic-gold-bright)', lineHeight: 1.3 }}>
            {mcGame.gamemode || mcGame.genre || 'Survival RPG'}
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-muted)', marginTop: '0.45rem' }}>
            Amphoreus Dedicated Realm
          </div>
        </div>

        {/* Region / Uptime */}
        <div className="astral-frame" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)' }}>JARINGAN & AKSES</span>
            <Globe size={16} color="var(--cosmic-purple)" />
          </div>
          <div className="font-serif" style={{ fontSize: '1.45rem', fontWeight: 800, color: '#e9d5ff', lineHeight: 1.3 }}>
            ASIA / SG NODE
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-emerald)', marginTop: '0.45rem' }}>
            ● Low Ping Indonesia • 24/7
          </div>
        </div>
      </div>

      {/* Connection Details Grid (Java & Bedrock) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.75rem',
          marginBottom: '2.5rem'
        }}
      >
        {/* Java Edition Box */}
        <div className="astral-frame astral-frame-gold">
          <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold-bright)', marginBottom: '0.4rem', fontWeight: 700 }}>
            ✦ MINECRAFT JAVA EDITION (PC)
          </div>
          <h2 className="font-serif" style={{ fontSize: '1.4rem', color: '#fff', fontWeight: 800, marginBottom: '1.25rem' }}>
            Alamat Koneksi Java
          </h2>

          <div
            style={{
              background: 'rgba(6, 12, 28, 0.85)',
              border: '1px solid var(--cosmic-border-gold)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.1rem 1.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '1rem'
            }}
          >
            <div>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-text-dim)' }}>SERVER IP ADDRESS</div>
              <div className="font-mono" style={{ fontSize: '1.15rem', color: '#fff', fontWeight: 700, marginTop: '0.15rem' }}>
                {mcGame.serverIp}
              </div>
              {mcGame.port && (
                <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-gold)', marginTop: '0.2rem' }}>
                  Port: {mcGame.port}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleCopy('java', queryAddress)}
              className="astral-btn astral-btn-gold astral-btn-pill"
              style={{ padding: '0.55rem 1.2rem', fontSize: '0.76rem' }}
            >
              {copiedField === 'java' ? <><Check size={14} /><span>TERSALIN!</span></> : <><Copy size={14} /><span>SALIN IP JAVA</span></>}
            </button>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--cosmic-text-dim)', lineHeight: 1.6 }}>
            Buka Minecraft Java Edition ➔ Multiplayer ➔ Add Server ➔ Masukkan alamat IP di atas lalu klik Join Server.
          </p>
        </div>

        {/* Bedrock Edition Box */}
        <div className="astral-frame">
          <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)', marginBottom: '0.4rem', fontWeight: 700 }}>
            ✦ MINECRAFT BEDROCK / PE (HP, CONSOLE, WIN10)
          </div>
          <h2 className="font-serif" style={{ fontSize: '1.4rem', color: '#fff', fontWeight: 800, marginBottom: '1.25rem' }}>
            Alamat Koneksi Bedrock
          </h2>

          <div
            style={{
              background: 'rgba(6, 12, 28, 0.85)',
              border: '1px solid var(--cosmic-border-mid)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.1rem 1.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '1rem'
            }}
          >
            <div>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-text-dim)' }}>SERVER ADDRESS & PORT</div>
              <div className="font-mono" style={{ fontSize: '1.15rem', color: '#fff', fontWeight: 700, marginTop: '0.15rem' }}>
                {mcGame.bedrockIp || mcGame.serverIp}
              </div>
              <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-cyan-bright)', marginTop: '0.2rem' }}>
                Port Bedrock: {mcGame.bedrockPort || '19132'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopy('bedrock', mcGame.bedrockIp || mcGame.serverIp)}
              className="astral-btn astral-btn-pill"
              style={{ padding: '0.55rem 1.2rem', fontSize: '0.76rem' }}
            >
              {copiedField === 'bedrock' ? <><Check size={14} /><span>TERSALIN!</span></> : <><Copy size={14} /><span>SALIN IP BEDROCK</span></>}
            </button>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--cosmic-text-dim)', lineHeight: 1.6 }}>
            Buka Minecraft Bedrock / MCPE ➔ Play ➔ Servers ➔ Add Server ➔ Masukkan Server Address & Port <strong>{mcGame.bedrockPort || '19132'}</strong>.
          </p>
        </div>
      </div>

      {/* Online Players List (If live status returns player roster) */}
      {playerList.length > 0 && (
        <div className="astral-frame" style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-emerald)' }}>✦ LIVE PLAYER ROSTER</span>
              <h2 className="font-serif" style={{ fontSize: '1.35rem', color: '#fff', fontWeight: 800 }}>
                Pemain Yang Sedang Bermain ({playerList.length})
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {playerList.map((p, idx) => {
              const pName = typeof p === 'string' ? p : p.name;
              return (
                <div
                  key={p.uuid || idx}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.45rem 0.9rem',
                    borderRadius: 'var(--radius-pill)',
                    background: 'rgba(12, 22, 52, 0.85)',
                    border: '1px solid var(--cosmic-border-mid)'
                  }}
                >
                  <img
                    src={`https://mc-heads.net/avatar/${encodeURIComponent(pName)}/28`}
                    alt={pName}
                    style={{ width: '22px', height: '22px', borderRadius: '4px' }}
                  />
                  <span className="font-mono" style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600 }}>
                    {pName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Features & Server Rules */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.75rem'
        }}
      >
        {/* Features */}
        <div className="astral-frame">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Sparkles size={18} color="var(--cosmic-gold)" />
            <h2 className="font-serif" style={{ fontSize: '1.35rem', color: '#fff', fontWeight: 800 }}>
              Fitur & Sistem Realm
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1.5rem' }}>
            {(mcGame.features || []).map((feat, i) => (
              <span key={i} className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.74rem', padding: '0.42rem 0.9rem' }}>
                ✦ {feat}
              </span>
            ))}
          </div>

          <div
            style={{
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(56, 189, 248, 0.08)',
              border: '1px solid var(--cosmic-border-dim)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.85rem'
            }}
          >
            <div style={{ fontSize: '0.84rem', color: 'var(--cosmic-silver)' }}>
              Butuh bantuan whitelist atau ingin cari teman mabar?
            </div>
            <a
              href={serverProfile.discordInviteUrl}
              target="_blank"
              rel="noreferrer"
              className="astral-btn astral-btn-pill"
              style={{ padding: '0.45rem 1.1rem', fontSize: '0.74rem' }}
            >
              GABUNG DISCORD
            </a>
          </div>
        </div>

        {/* Rules */}
        <div className="astral-frame">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Shield size={18} color="#38bdf8" />
            <h2 className="font-serif" style={{ fontSize: '1.35rem', color: '#fff', fontWeight: 800 }}>
              Tata Tertib Server Minecraft
            </h2>
          </div>

          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {rulesList.map((rule, idx) => (
              <li
                key={idx}
                style={{
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'flex-start',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(10, 18, 42, 0.72)',
                  border: '1px solid var(--cosmic-border-dim)',
                  fontSize: '0.88rem',
                  color: 'var(--cosmic-silver)',
                  lineHeight: 1.55
                }}
              >
                <span className="font-mono" style={{ color: 'var(--cosmic-gold-bright)', fontWeight: 700 }}>
                  0{idx + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>

          <div className="font-mono" style={{ marginTop: '1rem', fontSize: '0.72rem', color: 'var(--cosmic-text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BookOpen size={13} color="#38bdf8" />
            <span>Ditegakkan bersama oleh Dewan Staff & Olympus Guardians</span>
          </div>
        </div>
      </div>
    </div>
  );
}
