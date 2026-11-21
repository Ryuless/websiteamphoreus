import { useState, useMemo } from 'react';
import { useCosmicData } from '../context/CosmicDataContext';
import { useAuth } from '../context/AuthContext';
import {
  isExcludedVoiceChannel,
  isExcludedTextChannel,
  normalizeVoiceChannelKey,
  isLiveVoiceSessionValid,
  resolveMemberAvatar,
  getSanitizedMemberVoice
} from '../utils/voiceFilters';
import {
  Trophy,
  MessageSquare,
  Mic,
  Volume2,
  Search,
  Sparkles,
  Crown,
  Hash
} from 'lucide-react';

function getWibDateKey(ms) {
  const wib = new Date(ms + 7 * 60 * 60 * 1000);
  const yyyy = wib.getUTCFullYear();
  const mm = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(wib.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getLastNDatesFrom(nowMs, days) {
  const list = [];
  for (let i = days - 1; i >= 0; i--) {
    list.push(getWibDateKey(nowMs - i * 24 * 60 * 60 * 1000));
  }
  return list;
}

function formatDuration(totalSeconds = 0) {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}j ${m}m ${s}d`;
  if (m > 0) return `${m}m ${s}d`;
  return `${s}d`;
}

export default function LeaderboardPage() {
  const { memberActivity, discordMetrics } = useCosmicData();
  const { discordUser } = useAuth();

  const [category, setCategory] = useState('combined'); // 'combined' | 'chat' | 'voice'
  const [period, setPeriod] = useState('all'); // 'all' | 'monthly' | 'weekly' | 'daily'
  const [searchQuery, setSearchQuery] = useState('');
  const [nowMs] = useState(() => new Date().getTime());

  const rankedList = useMemo(() => {
    const channelParentMap = new Map();
    (discordMetrics?.channels || []).forEach((c) => {
      if (c?.id && c?.parentId) {
        channelParentMap.set(String(c.id), String(c.parentId));
      }
    });

    const daysCount = period === 'daily' ? 1 : period === 'weekly' ? 7 : period === 'monthly' ? 30 : null;
    const keySet = daysCount ? new Set(getLastNDatesFrom(nowMs, daysCount)) : null;

    const processed = (memberActivity || []).map((m) => {
      const voiceStats = getSanitizedMemberVoice(m);
      let messages = Number(m.totalMessages || 0);
      let voiceSeconds = voiceStats.totalVoiceSeconds;

      if (keySet) {
        messages = 0;
        if (m.dailyMessages) {
          Object.entries(m.dailyMessages).forEach(([k, v]) => {
            if (keySet.has(k)) messages += Number(v || 0);
          });
        }
        voiceSeconds = 0;
        if (voiceStats.dailyVoiceSeconds) {
          Object.entries(voiceStats.dailyVoiceSeconds).forEach(([k, v]) => {
            if (keySet.has(k)) voiceSeconds += Number(v || 0);
          });
        }
      }

      let favText =
        m.lastChatChannel && !isExcludedTextChannel(null, m.lastChatChannel)
          ? m.lastChatChannel
          : '-';
      let maxT = 0;
      if (m.chatByChannel) {
        Object.entries(m.chatByChannel).forEach(([cid, ch]) => {
          if (!ch || typeof ch !== 'object') return;
          if (isExcludedTextChannel(cid, ch.name, channelParentMap.get(String(cid)))) return;
          if ((ch.count || 0) > maxT) {
            maxT = ch.count;
            favText = ch.name || favText;
          }
        });
      }

      let favVoice = voiceStats.favVoice || '-';
      let maxV = 0;
      if (voiceStats.voiceByChannel) {
        const mergedVc = new Map();
        Object.entries(voiceStats.voiceByChannel).forEach(([cid, ch]) => {
          if (!ch || typeof ch !== 'object') return;
          if (isExcludedVoiceChannel(cid, ch.name)) return;
          const name = ch.name || cid;
          const key = normalizeVoiceChannelKey(name);
          const prev = mergedVc.get(key) || { name, seconds: 0 };
          prev.seconds += Number(ch.seconds || 0);
          mergedVc.set(key, prev);
        });
        mergedVc.forEach((vc) => {
          if (vc.seconds > maxV) {
            maxV = vc.seconds;
            favVoice = vc.name || favVoice;
          }
        });
      }

      const validLiveVoice = isLiveVoiceSessionValid(m, nowMs);

      const combinedScore = messages + Math.floor(voiceSeconds / 60) * 2;

      return {
        userId: m.userId || m.id,
        username: m.username || m.id,
        displayName: m.displayName || m.username || m.id,
        avatarUrl: resolveMemberAvatar(m.userId || m.id, m.avatarUrl),
        messages,
        voiceSeconds,
        combinedScore,
        voiceSessions: voiceStats.voiceSessions,
        favText,
        favVoice,
        inVoiceNow: validLiveVoice,
        currentVoiceChannel: validLiveVoice ? m.currentVoiceChannel : null
      };
    });

    if (category === 'chat') {
      return processed
        .filter((m) => m.messages > 0)
        .sort((a, b) => b.messages - a.messages);
    }
    if (category === 'voice') {
      return processed
        .filter((m) => m.voiceSeconds > 0)
        .sort((a, b) => b.voiceSeconds - a.voiceSeconds);
    }
    return processed
      .filter((m) => m.combinedScore > 0)
      .sort((a, b) => b.combinedScore - a.combinedScore);
  }, [memberActivity, discordMetrics, category, period, nowMs]);

  const filteredList = useMemo(() => {
    const withRank = rankedList.map((item, idx) => ({ ...item, rank: idx + 1 }));
    if (!searchQuery.trim()) return withRank;
    const q = searchQuery.toLowerCase();
    return withRank.filter(
      (m) =>
        (m.displayName || '').toLowerCase().includes(q) ||
        (m.username || '').toLowerCase().includes(q)
    );
  }, [rankedList, searchQuery]);

  const topThree = !searchQuery.trim() ? filteredList.slice(0, 3) : [];
  const restList = !searchQuery.trim() ? filteredList.slice(3) : filteredList;

  const myRankEntry = discordUser
    ? rankedList.findIndex(
        (m) =>
          String(m.userId) === String(discordUser.id) ||
          (m.username && discordUser.username && m.username.toLowerCase() === discordUser.username.toLowerCase())
      )
    : -1;

  const podiumColors = [
    { accent: '#fde047', glow: 'rgba(229, 190, 89, 0.45)', badge: '🥇 #1 TOP ACTIVE', frameClass: 'astral-frame-gold' },
    { accent: '#7dd3fc', glow: 'rgba(56, 189, 248, 0.4)', badge: '🥈 #2 RUNNER-UP', frameClass: '' },
    { accent: '#c084fc', glow: 'rgba(192, 132, 252, 0.4)', badge: '🥉 #3 ELITE', frameClass: '' }
  ];

  return (
    <div className="celestial-container" style={{ padding: '4rem 1.85rem 6rem' }}>
      {/* Hero Header */}
      <div style={{ marginBottom: '3rem', textAlign: 'center', maxWidth: '880px', margin: '0 auto 3rem' }}>
        <span className="cosmic-subtitle">✦ HALL OF CONSTELLATION ACTIVITY</span>
        <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.35rem)' }}>
          LEADERBOARD ACTIVE MEMBER
        </h1>
        <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.98rem', lineHeight: 1.7, marginTop: '0.8rem' }}>
          Peringkat anggota teraktif Amphoreus Universe secara realtime berdasarkan aktivitas **Chat & Voice**, **Chat Only**, dan **Voice Only**.
        </p>
      </div>

      {/* Category Tabs + Period Filters + Search */}
      <div
        className="astral-frame"
        style={{
          padding: '1.25rem 1.5rem',
          borderRadius: 'var(--radius-2xl)',
          marginBottom: '2.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.1rem'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          {/* 3 Requested Category Tabs */}
          <div className="cosmic-tab-bar" style={{ padding: '0.32rem' }}>
            <button
              type="button"
              onClick={() => setCategory('combined')}
              className={`cosmic-tab-item ${category === 'combined' ? 'active' : ''}`}
            >
              <Trophy size={14} />
              <span>Chat & Voice</span>
            </button>
            <button
              type="button"
              onClick={() => setCategory('chat')}
              className={`cosmic-tab-item ${category === 'chat' ? 'active' : ''}`}
            >
              <MessageSquare size={14} />
              <span>Chat Only</span>
            </button>
            <button
              type="button"
              onClick={() => setCategory('voice')}
              className={`cosmic-tab-item ${category === 'voice' ? 'active' : ''}`}
            >
              <Mic size={14} />
              <span>Voice Only</span>
            </button>
          </div>

          {/* Search Input */}
          <div style={{ position: 'relative', minWidth: '220px', flex: '0 1 280px' }}>
            <Search
              size={14}
              color="var(--cosmic-text-muted)"
              style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="cosmic-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau username..."
              style={{ padding: '0.52rem 0.95rem 0.52rem 2.4rem', borderRadius: 'var(--radius-pill)', fontSize: '0.84rem' }}
            />
          </div>
        </div>

        {/* Period Filter + Self Rank Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem', borderTop: '1px solid var(--cosmic-border-dim)', paddingTop: '0.95rem' }}>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'Sepanjang Waktu' },
              { id: 'monthly', label: 'Bulanan (30 Hari)' },
              { id: 'weekly', label: 'Mingguan (7 Hari)' },
              { id: 'daily', label: 'Harian (Hari Ini)' }
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`celestial-pill ${period === p.id ? 'celestial-pill-gold' : ''}`}
                style={{ cursor: 'pointer', fontSize: '0.7rem', padding: '0.32rem 0.85rem' }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {discordUser && (
            <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cosmic-gold-bright)', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Sparkles size={13} />
              <span>
                {myRankEntry >= 0
                  ? `Peringkat Kamu: #${myRankEntry + 1} dari ${rankedList.length} member`
                  : 'Kamu belum tercatat di peringkat periode ini'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredList.length === 0 ? (
        <div className="astral-frame" style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
          <Trophy size={36} color="var(--cosmic-gold)" style={{ margin: '0 auto 1rem', opacity: 0.75 }} />
          <h3 className="font-serif" style={{ fontSize: '1.35rem', color: '#fff', marginBottom: '0.5rem' }}>
            Belum Ada Data Peringkat
          </h3>
          <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.9rem' }}>
            Aktivitas chat & voice di server Discord Amphoreus Universe akan otomatis tercatat di sini secara realtime.
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Celestial Podium */}
          {topThree.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                gap: '1.75rem',
                marginBottom: '2.5rem'
              }}
            >
              {topThree.map((member, idx) => {
                const style = podiumColors[idx] || podiumColors[2];
                const isSelf = discordUser && String(member.userId) === String(discordUser.id);
                return (
                  <div
                    key={member.userId}
                    className={`astral-frame ${style.frameClass}`}
                    style={{
                      textAlign: 'center',
                      padding: '2rem 1.5rem',
                      borderRadius: 'var(--radius-2xl)',
                      borderColor: style.accent,
                      boxShadow: `0 16px 40px -10px rgba(0,0,0,0.85), 0 0 28px -6px ${style.glow}`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1.1rem' }}>
                      <span
                        className="celestial-pill"
                        style={{ borderColor: style.accent, color: style.accent, fontSize: '0.7rem', fontWeight: 700 }}
                      >
                        {style.badge}
                      </span>
                      {isSelf && (
                        <span className="celestial-pill celestial-pill-emerald" style={{ fontSize: '0.66rem' }}>
                          ✦ KAMU
                        </span>
                      )}
                    </div>

                    <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1rem' }}>
                      <img
                        src={member.avatarUrl}
                        alt={member.displayName}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = 'https://cdn.discordapp.com/embed/avatars/0.png';
                        }}
                        style={{
                          width: idx === 0 ? '88px' : '78px',
                          height: idx === 0 ? '88px' : '78px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: `2.5px solid ${style.accent}`,
                          boxShadow: `0 0 24px ${style.glow}`
                        }}
                      />
                      {idx === 0 && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '-10px',
                            right: '-6px',
                            background: '#050a18',
                            border: '1px solid var(--cosmic-gold)',
                            borderRadius: '50%',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Crown size={14} color="var(--cosmic-gold-bright)" />
                        </span>
                      )}
                    </div>

                    <h2 className="font-serif" style={{ fontSize: '1.35rem', color: '#fff', fontWeight: 800, marginBottom: '0.2rem' }}>
                      {member.displayName}
                    </h2>
                    <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)', marginBottom: '0.85rem' }}>
                      @{member.username}
                    </div>

                    {member.inVoiceNow && member.currentVoiceChannel && (
                      <div style={{ marginBottom: '0.9rem' }}>
                        <span className="celestial-pill celestial-pill-emerald" style={{ fontSize: '0.66rem' }}>
                          <span className="telemetry-pulse" />
                          <span>LIVE VC: {member.currentVoiceChannel}</span>
                        </span>
                      </div>
                    )}

                    {/* Primary Score */}
                    <div
                      style={{
                        background: 'rgba(6, 12, 28, 0.8)',
                        border: '1px solid var(--cosmic-border-dim)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '0.95rem 1rem',
                        marginBottom: '0.95rem'
                      }}
                    >
                      <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--cosmic-text-muted)', marginBottom: '0.2rem' }}>
                        {category === 'chat'
                          ? 'TOTAL CHAT'
                          : category === 'voice'
                          ? 'TOTAL DURASI VOICE'
                          : 'SKOR AKTIVITAS GABUNGAN'}
                      </div>
                      <div className="font-serif" style={{ fontSize: '1.65rem', fontWeight: 800, color: style.accent }}>
                        {category === 'chat'
                          ? `${member.messages.toLocaleString('id-ID')} Pesan`
                          : category === 'voice'
                          ? formatDuration(member.voiceSeconds)
                          : `${member.combinedScore.toLocaleString('id-ID')} PTS`}
                      </div>
                    </div>

                    {/* Sub Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                      <div style={{ background: 'rgba(10, 18, 42, 0.65)', borderRadius: 'var(--radius-md)', padding: '0.55rem', border: '1px solid var(--cosmic-border-dim)' }}>
                        <div className="font-mono" style={{ fontSize: '0.62rem', color: 'var(--cosmic-text-muted)' }}>CHAT</div>
                        <div className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--cosmic-cyan-bright)', fontWeight: 700 }}>
                          {member.messages.toLocaleString('id-ID')}
                        </div>
                      </div>
                      <div style={{ background: 'rgba(10, 18, 42, 0.65)', borderRadius: 'var(--radius-md)', padding: '0.55rem', border: '1px solid var(--cosmic-border-dim)' }}>
                        <div className="font-mono" style={{ fontSize: '0.62rem', color: 'var(--cosmic-text-muted)' }}>VOICE</div>
                        <div className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--cosmic-gold-bright)', fontWeight: 700 }}>
                          {formatDuration(member.voiceSeconds)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ranked List (#4 and beyond, or filtered results) */}
          {restList.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {restList.map((member) => {
                const isSelf = discordUser && String(member.userId) === String(discordUser.id);
                return (
                  <div
                    key={member.userId}
                    className="astral-frame"
                    style={{
                      padding: '1rem 1.35rem',
                      borderRadius: 'var(--radius-xl)',
                      borderColor: isSelf ? 'var(--cosmic-gold)' : 'var(--cosmic-border-dim)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
                      <div
                        className="font-mono"
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: 'var(--radius-md)',
                          background: 'rgba(56, 189, 248, 0.12)',
                          border: '1px solid var(--cosmic-border-mid)',
                          color: 'var(--cosmic-cyan-bright)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          flexShrink: 0
                        }}
                      >
                        #{member.rank}
                      </div>

                      <img
                        src={member.avatarUrl}
                        alt={member.displayName}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = 'https://cdn.discordapp.com/embed/avatars/0.png';
                        }}
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '1.5px solid var(--cosmic-border-bright)',
                          flexShrink: 0
                        }}
                      />

                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.96rem' }}>
                            {member.displayName}
                          </span>
                          {isSelf && (
                            <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.6rem', padding: '0.15rem 0.5rem' }}>
                              ✦ KAMU
                            </span>
                          )}
                          {member.inVoiceNow && member.currentVoiceChannel && (
                            <span className="celestial-pill celestial-pill-emerald" style={{ fontSize: '0.6rem', padding: '0.15rem 0.55rem' }}>
                              <Volume2 size={10} />
                              <span>VC: {member.currentVoiceChannel}</span>
                            </span>
                          )}
                        </div>

                        <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                          <span>@{member.username}</span>
                          {category !== 'voice' && member.favText !== '-' && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <Hash size={11} color="var(--cosmic-cyan)" />
                              {member.favText}
                            </span>
                          )}
                          {category !== 'chat' && member.favVoice !== '-' && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <Volume2 size={11} color="var(--cosmic-purple)" />
                              {member.favVoice}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                      <div className="font-mono" style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.66rem', color: 'var(--cosmic-text-muted)' }}>CHAT</div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--cosmic-cyan-bright)', fontWeight: 700 }}>
                          {member.messages.toLocaleString('id-ID')}
                        </div>
                      </div>

                      <div className="font-mono" style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.66rem', color: 'var(--cosmic-text-muted)' }}>VOICE</div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--cosmic-gold-bright)', fontWeight: 700 }}>
                          {formatDuration(member.voiceSeconds)}
                        </div>
                      </div>

                      {category === 'combined' && (
                        <div
                          className="font-mono"
                          style={{
                            padding: '0.35rem 0.75rem',
                            borderRadius: 'var(--radius-pill)',
                            background: 'rgba(229, 190, 89, 0.14)',
                            border: '1px solid var(--cosmic-border-gold)',
                            color: 'var(--cosmic-gold-bright)',
                            fontSize: '0.8rem',
                            fontWeight: 800
                          }}
                        >
                          {member.combinedScore.toLocaleString('id-ID')} pts
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
