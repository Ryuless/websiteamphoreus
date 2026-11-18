import { useState, useMemo } from 'react';
import { useCosmicData } from '../../context/CosmicDataContext';
import {
  isExcludedVoiceChannel,
  isExcludedTextChannel,
  normalizeVoiceChannelKey
} from '../../utils/voiceFilters';
import {
  MessageSquare,
  Mic,
  UserPlus,
  UserMinus,
  Users,
  Volume2,
  Hash,
  TrendingUp,
  Award,
  Activity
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

function shortDateLabel(dateKey) {
  const parts = String(dateKey || '').split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

function getWibHourKey(isoOrMs) {
  const ms = typeof isoOrMs === 'number' ? isoOrMs : Date.parse(isoOrMs || '');
  const validMs = Number.isFinite(ms) ? ms : Date.now();
  const wib = new Date(validMs + 7 * 60 * 60 * 1000);
  return String(wib.getUTCHours()).padStart(2, '0');
}

function buildNiceTicks(rawMax, maxSteps = 4) {
  const safeMax = Math.max(1, Math.ceil(rawMax));
  if (safeMax <= maxSteps) {
    const ticks = [];
    for (let i = 0; i <= safeMax; i++) ticks.push(i);
    return { niceMax: safeMax, ticks };
  }
  const step = Math.ceil(safeMax / maxSteps);
  const niceMax = step * maxSteps;
  const ticks = [];
  for (let i = 0; i <= maxSteps; i++) ticks.push(i * step);
  return { niceMax, ticks };
}

function formatShortDurationTick(sec) {
  const s = Math.max(0, Math.round(sec));
  if (s === 0) return '0';
  if (s >= 3600) {
    const hrs = s / 3600;
    return `${hrs % 1 === 0 ? hrs.toFixed(0) : hrs.toFixed(1)}j`;
  }
  if (s >= 60) {
    const mins = s / 60;
    return `${mins % 1 === 0 ? mins.toFixed(0) : mins.toFixed(1)}m`;
  }
  return `${s}d`;
}

/**
 * Crisp responsive SVG Area + Line Chart with hover readout.
 */
function CosmicAreaChart({ data, valueKey, labelKey = 'label', color = '#38bdf8', gradientId, unit = '', valueFormatter, tickFormatter }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 680;
  const height = 210;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 32;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const values = data.map((d) => Number(d[valueKey] || 0));
  const rawMax = Math.max(0, ...values);
  const { niceMax, ticks } = buildNiceTicks(rawMax, 4);

  const points = data.map((d, i) => {
    const val = Number(d[valueKey] || 0);
    const x = data.length <= 1 ? padL + plotW / 2 : padL + (i / (data.length - 1)) * plotW;
    const y = padT + plotH - (val / niceMax) * plotH;
    return { x, y, item: d, val };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const activePoint = hoveredIdx !== null && points[hoveredIdx] ? points[hoveredIdx] : null;
  const stepLabel = data.length > 12 ? Math.ceil(data.length / 7) : 1;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '22px', marginBottom: '0.5rem' }}>
        <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-muted)' }}>
          {activePoint ? `TITIK TERPILIH: ${activePoint.item[labelKey]}` : 'Arahkan kursor / sentuh grafik untuk detail'}
        </span>
        {activePoint && (
          <span className="font-mono" style={{ fontSize: '0.8rem', color, fontWeight: 700 }}>
            {valueFormatter ? valueFormatter(activePoint.val) : `${activePoint.val.toLocaleString('id-ID')} ${unit}`}
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.42" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {ticks.map((gridVal, idx) => {
          const ratio = gridVal / niceMax;
          const y = padT + plotH * (1 - ratio);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="rgba(148, 163, 184, 0.14)"
                strokeDasharray="3 4"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fill="#64748b"
                fontSize="10"
                fontFamily="var(--cosmic-font-mono)"
              >
                {tickFormatter ? tickFormatter(gridVal) : gridVal}
              </text>
            </g>
          );
        })}

        {/* Area & Stroke */}
        {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points & X labels */}
        {points.map((p, i) => (
          <g key={i}>
            {(i % stepLabel === 0 || i === points.length - 1) && (
              <text
                x={p.x}
                y={height - 8}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="var(--cosmic-font-mono)"
              >
                {p.item[labelKey]}
              </text>
            )}
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === i ? 5.5 : 3}
              fill={hoveredIdx === i ? '#fff' : color}
              stroke={color}
              strokeWidth={hoveredIdx === i ? 2.5 : 1}
              style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(i)}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Dual-bar SVG Chart for Member Join (Emerald) vs Leave (Crimson).
 */
function JoinLeaveBarChart({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 680;
  const height = 210;
  const padL = 40;
  const padR = 16;
  const padT = 18;
  const padB = 32;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const rawMax = Math.max(
    0,
    ...data.map((d) => Math.max(Number(d.joins || 0), Number(d.leaves || 0)))
  );
  const { niceMax, ticks } = buildNiceTicks(rawMax, 3);

  const groupW = plotW / Math.max(1, data.length);
  const barW = Math.min(18, Math.max(4, groupW * 0.34));
  const stepLabel = data.length > 12 ? Math.ceil(data.length / 7) : 1;
  const activeItem = hoveredIdx !== null && data[hoveredIdx] ? data[hoveredIdx] : null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', minHeight: '22px', marginBottom: '0.5rem' }}>
        <div className="font-mono" style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem' }}>
          <span style={{ color: '#34d399' }}>● Member Join</span>
          <span style={{ color: '#fb7185' }}>● Member Leave</span>
        </div>
        {activeItem && (
          <span className="font-mono" style={{ fontSize: '0.76rem', color: '#fff' }}>
            {activeItem.label}: <strong style={{ color: '#34d399' }}>+{activeItem.joins}</strong> / <strong style={{ color: '#fb7185' }}>-{activeItem.leaves}</strong>
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}>
        {ticks.map((gridVal, idx) => {
          const ratio = gridVal / niceMax;
          const y = padT + plotH * (1 - ratio);
          return (
            <g key={idx}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(148, 163, 184, 0.14)" strokeDasharray="3 4" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fill="#64748b" fontSize="10" fontFamily="var(--cosmic-font-mono)">
                {gridVal}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const cx = padL + i * groupW + groupW / 2;
          const jH = (Number(d.joins || 0) / niceMax) * plotH;
          const lH = (Number(d.leaves || 0) / niceMax) * plotH;
          return (
            <g
              key={d.date || i}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(i)}
            >
              <rect
                x={cx - barW - 1.5}
                y={padT + plotH - jH}
                width={barW}
                height={Math.max(jH, d.joins > 0 ? 3 : 0)}
                rx="3"
                fill="#34d399"
                opacity={hoveredIdx === null || hoveredIdx === i ? 0.92 : 0.45}
              />
              <rect
                x={cx + 1.5}
                y={padT + plotH - lH}
                width={barW}
                height={Math.max(lH, d.leaves > 0 ? 3 : 0)}
                rx="3"
                fill="#fb7185"
                opacity={hoveredIdx === null || hoveredIdx === i ? 0.92 : 0.45}
              />
              {(i % stepLabel === 0 || i === data.length - 1) && (
                <text x={cx} y={height - 8} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="var(--cosmic-font-mono)">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function RealtimeAnalyticsPanel() {
  const { analyticsDaily, memberActivity, discordMetrics } = useCosmicData();
  const [period, setPeriod] = useState('weekly'); // 'daily' | 'weekly' | 'monthly'
  const [nowMs] = useState(() => new Date().getTime());

  const daysCount = period === 'monthly' ? 30 : period === 'weekly' ? 7 : 1;

  const analyticsSummary = useMemo(() => {
    const channelParentMap = new Map();
    (discordMetrics?.channels || []).forEach((c) => {
      if (c?.id && c?.parentId) {
        channelParentMap.set(String(c.id), String(c.parentId));
      }
    });

    const dateKeys = getLastNDatesFrom(nowMs, daysCount);
    const dailyMap = new Map();
    (analyticsDaily || []).forEach((item) => {
      dailyMap.set(item.date || item.id, item);
    });

    let totalMessages = 0;
    let totalJoins = 0;
    let totalLeaves = 0;
    let totalVoiceSeconds = 0;
    let totalVoiceSessions = 0;

    const uniqueChatUsers = new Set();
    const uniqueVoiceUsers = new Set();
    const textChannelsMap = new Map();
    const voiceChannelsMap = new Map();

    const series = [];
    for (const dk of dateKeys) {
      const rec = dailyMap.get(dk) || {};
      const msgs = Number(rec.messagesCount || 0);
      const joins = Number(rec.joins || 0);
      const leaves = Number(rec.leaves || 0);
      const voiceSecs = Number(rec.voiceSecondsTotal || 0);
      const voiceSess = Number(rec.voiceSessions || 0);

      totalMessages += msgs;
      totalJoins += joins;
      totalLeaves += leaves;
      totalVoiceSeconds += voiceSecs;
      totalVoiceSessions += voiceSess;

      if (rec.activeChatUsers) {
        Object.keys(rec.activeChatUsers).forEach((u) => uniqueChatUsers.add(u));
      }
      if (rec.activeVoiceUsers) {
        Object.keys(rec.activeVoiceUsers).forEach((u) => uniqueVoiceUsers.add(u));
      }
      if (rec.channelMessages) {
        Object.entries(rec.channelMessages).forEach(([cid, info]) => {
          if (!info || typeof info !== 'object') return;
          if (isExcludedTextChannel(cid, info.name, channelParentMap.get(String(cid)))) return;
          const prev = textChannelsMap.get(cid) || { id: cid, name: info.name || cid, count: 0 };
          prev.count += Number(info.count || 0);
          if (info.name) prev.name = info.name;
          textChannelsMap.set(cid, prev);
        });
      }
      if (rec.voiceByChannel) {
        Object.entries(rec.voiceByChannel).forEach(([cid, info]) => {
          if (!info || typeof info !== 'object') return;
          if (isExcludedVoiceChannel(cid, info.name)) return;
          const vcName = info.name || cid;
          const mergeKey = normalizeVoiceChannelKey(vcName);
          const prev = voiceChannelsMap.get(mergeKey) || { id: mergeKey, name: vcName, seconds: 0, sessions: 0, lastActiveAt: null };
          prev.seconds += Number(info.seconds || 0);
          prev.sessions += Number(info.sessions || 0);
          if (info.name) prev.name = info.name;
          if (info.lastActiveAt && (!prev.lastActiveAt || info.lastActiveAt > prev.lastActiveAt)) {
            prev.lastActiveAt = info.lastActiveAt;
          }
          voiceChannelsMap.set(mergeKey, prev);
        });
      }

      series.push({
        date: dk,
        label: shortDateLabel(dk),
        messages: msgs,
        joins,
        leaves,
        voiceMinutes: Math.round(voiceSecs / 60),
        voiceSeconds: voiceSecs
      });
    }

    // Build 24-hour chat & voice series for today's hourly charts (Harian mode)
    const todayRec = dailyMap.get(dateKeys[dateKeys.length - 1]) || {};
    const fallbackHour = getWibHourKey(todayRec.updatedAt || nowMs);

    const hourlyChatMap = { ...(todayRec.hourlyMessages || {}) };
    const hourlyChatSum = Object.values(hourlyChatMap).reduce((sum, v) => sum + Number(v || 0), 0);
    if (hourlyChatSum === 0 && Number(todayRec.messagesCount || 0) > 0) {
      hourlyChatMap[fallbackHour] = Number(todayRec.messagesCount || 0);
    }

    const hourlyVoiceMap = { ...(todayRec.hourlyVoiceSeconds || {}) };
    const hourlyVoiceSum = Object.values(hourlyVoiceMap).reduce((sum, v) => sum + Number(v || 0), 0);
    if (hourlyVoiceSum === 0 && Number(todayRec.voiceSecondsTotal || 0) > 0) {
      hourlyVoiceMap[fallbackHour] = Number(todayRec.voiceSecondsTotal || 0);
    }

    const hourlySeries = Array.from({ length: 24 }, (_, hr) => {
      const hh = String(hr).padStart(2, '0');
      return {
        label: `${hh}:00`,
        messages: Number(hourlyChatMap[hh] || 0)
      };
    });

    const hourlyVoiceSeries = Array.from({ length: 24 }, (_, hr) => {
      const hh = String(hr).padStart(2, '0');
      const secs = Number(hourlyVoiceMap[hh] || 0);
      return {
        label: `${hh}:00`,
        voiceSeconds: secs,
        voiceMinutes: Math.round(secs / 60)
      };
    });

    const topTextChannels = Array.from(textChannelsMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const voiceChannels = Array.from(voiceChannelsMap.values())
      .sort((a, b) => b.seconds - a.seconds);

    // Member leaderboards for selected period
    const keySet = new Set(dateKeys);
    const computedMembers = (memberActivity || []).map((m) => {
      let periodMessages = 0;
      if (m.dailyMessages) {
        Object.entries(m.dailyMessages).forEach(([k, v]) => {
          if (keySet.has(k)) periodMessages += Number(v || 0);
        });
      }

      let periodVoiceSeconds = 0;
      if (m.dailyVoiceSeconds) {
        Object.entries(m.dailyVoiceSeconds).forEach(([k, v]) => {
          if (keySet.has(k)) periodVoiceSeconds += Number(v || 0);
        });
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

      let favVoice =
        m.lastVoiceChannel && !isExcludedVoiceChannel(null, m.lastVoiceChannel)
          ? m.lastVoiceChannel
          : '-';
      let maxV = 0;
      if (m.voiceByChannel) {
        const mergedVc = new Map();
        Object.entries(m.voiceByChannel).forEach(([cid, ch]) => {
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

      return {
        userId: m.userId || m.id,
        username: m.username || m.id,
        displayName: m.displayName || m.username || m.id,
        avatarUrl: m.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png',
        periodMessages,
        totalMessages: Number(m.totalMessages || 0),
        periodVoiceSeconds,
        totalVoiceSeconds: Number(m.totalVoiceSeconds || 0),
        voiceSessions: Number(m.voiceSessions || 0),
        favText,
        favVoice,
        lastChatAt: m.lastChatAt || null,
        lastVoiceAt: m.lastVoiceAt || null
      };
    });

    const topChatMembers = [...computedMembers]
      .sort((a, b) => (b.periodMessages - a.periodMessages) || (b.totalMessages - a.totalMessages))
      .filter((m) => m.periodMessages > 0 || m.totalMessages > 0)
      .slice(0, 10);

    const topVoiceMembers = [...computedMembers]
      .sort((a, b) => (b.periodVoiceSeconds - a.periodVoiceSeconds) || (b.totalVoiceSeconds - a.totalVoiceSeconds))
      .filter((m) => m.periodVoiceSeconds > 0 || m.totalVoiceSeconds > 0)
      .slice(0, 10);

    // Live users per voice channel (merged by normalized name) & recent voice channel history from memberActivity
    const liveVoiceByChannelKey = new Map();
    const recentVoiceHistory = [];
    (memberActivity || []).forEach((m) => {
      const validLiveVoice =
        m.inVoiceNow &&
        m.currentVoiceChannel &&
        !isExcludedVoiceChannel(m.currentVoiceChannelId, m.currentVoiceChannel);
      if (validLiveVoice) {
        const liveKey = normalizeVoiceChannelKey(m.currentVoiceChannel);
        liveVoiceByChannelKey.set(liveKey, (liveVoiceByChannelKey.get(liveKey) || 0) + 1);
      }
      const chName = validLiveVoice ? m.currentVoiceChannel : m.lastVoiceChannel;
      const chId = validLiveVoice ? m.currentVoiceChannelId : null;
      const ts = m.lastVoiceAt || m.voiceJoinedAt || null;
      if (chName && ts && !isExcludedVoiceChannel(chId, chName)) {
        const targetKey = normalizeVoiceChannelKey(chName);
        let mergedChannelSec = 0;
        if (m.voiceByChannel) {
          Object.entries(m.voiceByChannel).forEach(([cid, v]) => {
            if (!v || typeof v !== 'object') return;
            if (isExcludedVoiceChannel(cid, v.name)) return;
            if (normalizeVoiceChannelKey(v.name || cid) === targetKey) {
              mergedChannelSec += Number(v.seconds || 0);
            }
          });
        }
        recentVoiceHistory.push({
          userId: m.userId || m.id,
          displayName: m.displayName || m.username || m.id,
          avatarUrl: m.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png',
          channelName: chName,
          inVoiceNow: Boolean(validLiveVoice),
          channelSeconds: mergedChannelSec || Number(m.totalVoiceSeconds || 0),
          lastVoiceAt: ts
        });
      }
    });
    recentVoiceHistory.sort((a, b) => new Date(b.lastVoiceAt) - new Date(a.lastVoiceAt));

    const enrichedVoiceChannels = voiceChannels.map((vc) => ({
      ...vc,
      liveUsers: liveVoiceByChannelKey.get(vc.id) || 0
    }));

    return {
      dateRange: `${dateKeys[0]} s/d ${dateKeys[dateKeys.length - 1]}`,
      totalMessages,
      avgMessagesPerDay: Math.round(totalMessages / daysCount),
      totalJoins,
      totalLeaves,
      netGrowth: totalJoins - totalLeaves,
      totalVoiceSeconds,
      totalVoiceSessions,
      uniqueChatUsersCount: uniqueChatUsers.size,
      uniqueVoiceUsersCount: uniqueVoiceUsers.size,
      series,
      hourlySeries,
      hourlyVoiceSeries,
      topTextChannels,
      voiceChannels: enrichedVoiceChannels,
      recentVoiceHistory: recentVoiceHistory.slice(0, 5),
      topChatMembers,
      topVoiceMembers
    };
  }, [analyticsDaily, memberActivity, discordMetrics, daysCount, nowMs]);

  const maxVoiceChSec = Math.max(1, ...(analyticsSummary.voiceChannels.map((v) => v.seconds)));
  const maxTextChCnt = Math.max(1, ...(analyticsSummary.topTextChannels.map((c) => c.count)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header & Period Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="cosmic-subtitle">✦ REALTIME DISCORD SERVER INSIGHTS</span>
          <h2 className="cosmic-section-title">ANALITIK, GRAFIK & LEADERBOARD AKTIVITAS</h2>
          <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)', marginTop: '0.35rem' }}>
            Rentang Periode: <strong style={{ color: 'var(--cosmic-cyan-bright)' }}>{analyticsSummary.dateRange}</strong> • Sinkronisasi Realtime Firestore
          </div>
        </div>

        <div className="cosmic-tab-bar" style={{ padding: '0.3rem' }}>
          {[
            { id: 'daily', label: 'Harian (Hari Ini)' },
            { id: 'weekly', label: 'Mingguan (7 Hari)' },
            { id: 'monthly', label: 'Bulanan (30 Hari)' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriod(opt.id)}
              className={`cosmic-tab-item ${period === opt.id ? 'active' : ''}`}
              style={{ padding: '0.45rem 0.95rem', fontSize: '0.76rem' }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Realtime Summary KPI Pods */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.35rem' }}>
        <div className="astral-frame" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
            <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>TOTAL PESAN CHAT</span>
            <MessageSquare size={16} color="var(--cosmic-cyan-bright)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.1rem', color: '#fff', fontWeight: 800 }}>
            {analyticsSummary.totalMessages.toLocaleString('id-ID')}
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-cyan-bright)', marginTop: '0.45rem' }}>
            Rata-rata {analyticsSummary.avgMessagesPerDay}/hari • {analyticsSummary.uniqueChatUsersCount} member aktif
          </div>
        </div>

        <div className="astral-frame" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
            <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>MEMBER JOIN / LEAVE</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <UserPlus size={15} color="#34d399" />
              <UserMinus size={15} color="#fb7185" />
            </div>
          </div>
          <div className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 800, display: 'flex', alignItems: 'baseline', gap: '0.6rem' }}>
            <span style={{ color: '#34d399' }}>+{analyticsSummary.totalJoins}</span>
            <span style={{ color: 'var(--cosmic-text-muted)', fontSize: '1.1rem' }}>/</span>
            <span style={{ color: '#fb7185' }}>-{analyticsSummary.totalLeaves}</span>
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: analyticsSummary.netGrowth >= 0 ? '#34d399' : '#fb7185', marginTop: '0.45rem' }}>
            Pertumbuhan Bersih: {analyticsSummary.netGrowth >= 0 ? `+${analyticsSummary.netGrowth}` : analyticsSummary.netGrowth} member
          </div>
        </div>

        <div className="astral-frame astral-frame-gold" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
            <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>AKUMULASI VOICE ALL VC</span>
            <Mic size={16} color="var(--cosmic-gold-bright)" />
          </div>
          <div className="font-serif" style={{ fontSize: '1.95rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800 }}>
            {formatDuration(analyticsSummary.totalVoiceSeconds)}
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-gold)', marginTop: '0.45rem' }}>
            {analyticsSummary.totalVoiceSessions} sesi voice • {analyticsSummary.uniqueVoiceUsersCount} member aktif
          </div>
        </div>

        <div className="astral-frame" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
            <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>SALURAN VOICE TERPAKAI</span>
            <Volume2 size={16} color="var(--cosmic-purple)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.1rem', color: '#e9d5ff', fontWeight: 800 }}>
            {analyticsSummary.voiceChannels.length}
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-purple)', marginTop: '0.45rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            Teraktif: {analyticsSummary.voiceChannels[0]?.name || 'Belum ada'}
          </div>
        </div>
      </div>

      {/* Primary Charts Row: Chat Trend & Member Join/Leave */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.75rem' }}>
        <div className="astral-frame">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.15rem' }}>
            <TrendingUp size={18} color="var(--cosmic-cyan-bright)" />
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 700 }}>
              {period === 'daily' ? 'Grafik Aktivitas Chat Per Jam (Hari Ini)' : `Grafik Tren Chat (${daysCount} Hari)`}
            </h3>
          </div>
          <CosmicAreaChart
            data={period === 'daily' ? analyticsSummary.hourlySeries : analyticsSummary.series}
            valueKey="messages"
            color="#38bdf8"
            gradientId="chatTrendGrad"
            unit="pesan"
          />
        </div>

        <div className="astral-frame">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.15rem' }}>
            <Users size={18} color="#34d399" />
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 700 }}>
              Grafik Member Join vs Leave ({daysCount === 1 ? 'Hari Ini' : `${daysCount} Hari`})
            </h3>
          </div>
          <JoinLeaveBarChart data={analyticsSummary.series} />
        </div>
      </div>

      {/* Voice Accumulation Trend & Per-Voice-Channel Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.75rem' }}>
        <div className="astral-frame">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.15rem' }}>
            <Activity size={18} color="var(--cosmic-gold-bright)" />
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 700 }}>
              {period === 'daily'
                ? 'Grafik Aktivitas Voice Per Jam (Hari Ini)'
                : `Grafik Akumulasi Durasi Voice (${daysCount} Hari)`}
            </h3>
          </div>
          <CosmicAreaChart
            data={period === 'daily' ? analyticsSummary.hourlyVoiceSeries : analyticsSummary.series}
            valueKey="voiceSeconds"
            color="#e5be59"
            gradientId="voiceTrendGrad"
            unit="detik"
            valueFormatter={(secs) => formatDuration(secs)}
            tickFormatter={formatShortDurationTick}
          />
        </div>

        {/* Per Voice Channel Duration Breakdown */}
        <div className="astral-frame">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Volume2 size={18} color="var(--cosmic-purple)" />
              <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 700 }}>
                Durasi Per Voice Channel
              </h3>
            </div>
            <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.66rem' }}>
              TOTAL: {formatDuration(analyticsSummary.totalVoiceSeconds)}
            </span>
          </div>

          {analyticsSummary.voiceChannels.length === 0 ? (
            <div className="font-mono" style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--cosmic-text-muted)', fontSize: '0.82rem' }}>
              Belum ada durasi voice channel tercatat pada periode ini.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {analyticsSummary.voiceChannels.map((vc) => {
                const pct = vc.seconds > 0 ? Math.max(4, Math.round((vc.seconds / maxVoiceChSec) * 100)) : 2;
                const share = analyticsSummary.totalVoiceSeconds > 0
                  ? Math.round((vc.seconds / analyticsSummary.totalVoiceSeconds) * 100)
                  : 0;
                return (
                  <div key={vc.id}>
                    <div className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: '0.32rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ color: '#fff', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        🔊 {vc.name}
                        {vc.liveUsers > 0 && (
                          <span style={{ fontSize: '0.64rem', color: '#34d399', background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(52, 211, 153, 0.45)', borderRadius: '999px', padding: '0.1rem 0.45rem' }}>
                            ● LIVE ({vc.liveUsers})
                          </span>
                        )}
                      </span>
                      <span style={{ color: 'var(--cosmic-gold-bright)', fontWeight: 700 }}>
                        {formatDuration(vc.seconds)} <span style={{ color: 'var(--cosmic-text-muted)', fontWeight: 400 }}>({share}% • {vc.sessions} sesi)</span>
                      </span>
                    </div>
                    <div className="discord-metric-bar" style={{ height: '7px' }}>
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: 'var(--radius-pill)',
                          background: 'linear-gradient(90deg, #a855f7, #e5be59)'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {analyticsSummary.recentVoiceHistory.length > 0 && (
            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--cosmic-border-dim)' }}>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-text-dim)', letterSpacing: '0.08em', marginBottom: '0.65rem' }}>
                RIWAYAT VOICE CHANNEL TERBARU
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {analyticsSummary.recentVoiceHistory.map((item) => {
                  const timeStr = new Date(item.lastVoiceAt).toLocaleString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  });
                  return (
                    <div
                      key={`${item.userId}-${item.channelName}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.6rem',
                        padding: '0.5rem 0.7rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(8, 16, 40, 0.65)',
                        border: '1px solid rgba(148, 163, 184, 0.14)',
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                        <img
                          src={item.avatarUrl}
                          alt={item.displayName}
                          style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div className="font-mono" style={{ fontSize: '0.72rem', color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <strong style={{ color: '#fff' }}>{item.displayName}</strong> → <span style={{ color: 'var(--cosmic-gold-bright)' }}>🔊 {item.channelName}</span>
                        </div>
                      </div>
                      <div className="font-mono" style={{ fontSize: '0.68rem', color: item.inVoiceNow ? '#34d399' : 'var(--cosmic-text-muted)' }}>
                        {item.inVoiceNow ? '● Sedang di VC' : `${formatDuration(item.channelSeconds)} • ${timeStr}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top Text Channels */}
      {analyticsSummary.topTextChannels.length > 0 && (
        <div className="astral-frame">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.15rem' }}>
            <Hash size={18} color="var(--cosmic-cyan-bright)" />
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 700 }}>
              Saluran Teks Teraktif
            </h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {analyticsSummary.topTextChannels.map((ch) => {
              const pct = Math.max(5, Math.round((ch.count / maxTextChCnt) * 100));
              return (
                <div
                  key={ch.id}
                  style={{
                    background: 'rgba(8, 16, 40, 0.72)',
                    border: '1px solid var(--cosmic-border-dim)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.85rem 1rem'
                  }}
                >
                  <div className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.4rem' }}>
                    <span style={{ color: '#fff', fontWeight: 600 }}>#{ch.name}</span>
                    <span style={{ color: 'var(--cosmic-cyan-bright)', fontWeight: 700 }}>{ch.count.toLocaleString('id-ID')} pesan</span>
                  </div>
                  <div className="discord-metric-bar">
                    <div style={{ width: `${pct}%`, height: '100%', borderRadius: 'var(--radius-pill)', background: 'linear-gradient(90deg, var(--cosmic-cyan), #34d399)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detailed Leaderboards: Most Chat Active & Most Voice Active Members */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.75rem' }}>
        {/* Most Chat Active Members */}
        <div className="astral-frame">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Award size={18} color="var(--cosmic-cyan-bright)" />
            <h3 className="font-serif" style={{ fontSize: '1.22rem', color: '#fff', fontWeight: 800 }}>
              Most Chat Active Members (Detail)
            </h3>
          </div>

          {analyticsSummary.topChatMembers.length === 0 ? (
            <div className="font-mono" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--cosmic-text-muted)', fontSize: '0.82rem' }}>
              Belum ada aktivitas chat member tercatat.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analyticsSummary.topChatMembers.map((m, idx) => (
                <div
                  key={m.userId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.85rem',
                    padding: '0.8rem 1rem',
                    borderRadius: 'var(--radius-lg)',
                    background: 'rgba(8, 16, 40, 0.72)',
                    border: idx === 0 ? '1px solid var(--cosmic-border-gold)' : '1px solid var(--cosmic-border-dim)',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <span className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: idx === 0 ? 'var(--cosmic-gold-bright)' : 'var(--cosmic-cyan-bright)', width: '24px' }}>
                      #{idx + 1}
                    </span>
                    <img
                      src={m.avatarUrl}
                      alt={m.displayName}
                      style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--cosmic-cyan)' }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.92rem' }}>{m.displayName}</div>
                      <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>
                        @{m.username} • Fav: #{m.favText}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="font-mono" style={{ fontSize: '0.88rem', color: 'var(--cosmic-cyan-bright)', fontWeight: 800 }}>
                      {m.periodMessages.toLocaleString('id-ID')} chat
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-text-muted)' }}>
                      Total: {m.totalMessages.toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Most Voice Active Members */}
        <div className="astral-frame astral-frame-gold">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Mic size={18} color="var(--cosmic-gold-bright)" />
            <h3 className="font-serif" style={{ fontSize: '1.22rem', color: '#fff', fontWeight: 800 }}>
              Most Voice Active Members (Detail)
            </h3>
          </div>

          {analyticsSummary.topVoiceMembers.length === 0 ? (
            <div className="font-mono" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--cosmic-text-muted)', fontSize: '0.82rem' }}>
              Belum ada aktivitas voice member tercatat.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analyticsSummary.topVoiceMembers.map((m, idx) => (
                <div
                  key={m.userId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.85rem',
                    padding: '0.8rem 1rem',
                    borderRadius: 'var(--radius-lg)',
                    background: 'rgba(12, 18, 42, 0.78)',
                    border: idx === 0 ? '1px solid var(--cosmic-border-gold)' : '1px solid var(--cosmic-border-dim)',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <span className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: idx === 0 ? 'var(--cosmic-gold-bright)' : '#e9d5ff', width: '24px' }}>
                      #{idx + 1}
                    </span>
                    <img
                      src={m.avatarUrl}
                      alt={m.displayName}
                      style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--cosmic-gold)' }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.92rem' }}>{m.displayName}</div>
                      <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>
                        @{m.username} • {m.voiceSessions} sesi • VC: {m.favVoice}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="font-mono" style={{ fontSize: '0.88rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800 }}>
                      {formatDuration(m.periodVoiceSeconds)}
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-text-muted)' }}>
                      Total: {formatDuration(m.totalVoiceSeconds)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
