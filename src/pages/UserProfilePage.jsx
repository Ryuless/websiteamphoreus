import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useCosmicData } from '../context/CosmicDataContext';
import DiscordLoginModal from '../components/common/DiscordLoginModal';
import {
  isExcludedVoiceChannel,
  isExcludedTextChannel,
  normalizeVoiceChannelKey,
  isLiveVoiceSessionValid
} from '../utils/voiceFilters';
import {
  User,
  MessageSquare,
  Mic,
  Trophy,
  Crown,
  Volume2,
  VolumeX,
  Hash,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Calendar,
  Copy,
  Check,
  Sparkles,
  LogOut,
  TrendingUp,
  Palette,
  RotateCcw,
  X
} from 'lucide-react';

const BANNER_PRESETS = [
  {
    id: 'nebula_astral',
    label: 'Nebula Astral',
    bg: 'linear-gradient(125deg, rgba(56, 189, 248, 0.42) 0%, rgba(168, 85, 247, 0.36) 50%, rgba(229, 190, 89, 0.38) 100%)'
  },
  {
    id: 'crimson_eclipse',
    label: 'Crimson Eclipse',
    bg: 'linear-gradient(125deg, rgba(244, 63, 94, 0.5) 0%, rgba(136, 19, 55, 0.58) 55%, rgba(30, 10, 45, 0.88) 100%)'
  },
  {
    id: 'emerald_aurora',
    label: 'Emerald Aurora',
    bg: 'linear-gradient(125deg, rgba(16, 185, 129, 0.48) 0%, rgba(14, 116, 144, 0.5) 55%, rgba(6, 20, 42, 0.92) 100%)'
  },
  {
    id: 'solar_sovereign',
    label: 'Solar Sovereign',
    bg: 'linear-gradient(125deg, rgba(251, 191, 36, 0.48) 0%, rgba(217, 119, 6, 0.46) 50%, rgba(40, 18, 12, 0.9) 100%)'
  },
  {
    id: 'midnight_sapphire',
    label: 'Midnight Sapphire',
    bg: 'linear-gradient(125deg, rgba(37, 99, 235, 0.56) 0%, rgba(79, 70, 229, 0.48) 55%, rgba(14, 165, 233, 0.44) 100%)'
  },
  {
    id: 'obsidian_mono',
    label: 'Obsidian Mist',
    bg: 'linear-gradient(125deg, rgba(71, 85, 105, 0.65) 0%, rgba(15, 23, 42, 0.92) 60%, rgba(148, 163, 184, 0.42) 100%)'
  }
];

const DEFAULT_BANNER_PREF = {
  mode: 'preset', // 'preset' | 'solid' | 'gradient' | 'image'
  presetId: 'nebula_astral',
  color1: '#0ea5e9',
  color2: '#9333ea',
  angle: 125,
  imageUrl: ''
};

function loadBannerPref(userId) {
  if (!userId) return DEFAULT_BANNER_PREF;
  try {
    const raw = localStorage.getItem(`amphoreus_banner_pref_${userId}`);
    if (!raw) return DEFAULT_BANNER_PREF;
    return { ...DEFAULT_BANNER_PREF, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BANNER_PREF;
  }
}

function resolveBannerBackground(pref, discordBannerUrl) {
  if (pref?.mode === 'image' && /^https?:\/\//i.test((pref.imageUrl || '').trim())) {
    return `linear-gradient(180deg, rgba(4, 9, 24, 0.22) 0%, rgba(4, 9, 24, 0.88) 100%), url(${pref.imageUrl.trim()}) center/cover no-repeat`;
  }
  if (pref?.mode === 'solid') {
    const c = pref.color1 || '#0ea5e9';
    return `linear-gradient(180deg, ${c}cc 0%, ${c}77 100%)`;
  }
  if (pref?.mode === 'gradient') {
    const c1 = pref.color1 || '#0ea5e9';
    const c2 = pref.color2 || '#9333ea';
    const ang = Number(pref.angle) || 125;
    return `linear-gradient(${ang}deg, ${c1}cc 0%, ${c2}bb 100%)`;
  }
  if (pref?.mode === 'preset') {
    const found = BANNER_PRESETS.find((p) => p.id === pref.presetId);
    if (found) return found.bg;
  }
  if (discordBannerUrl) {
    return `linear-gradient(180deg, rgba(4, 9, 24, 0.25) 0%, rgba(4, 9, 24, 0.92) 100%), url(${discordBannerUrl}) center/cover no-repeat`;
  }
  return BANNER_PRESETS[0].bg;
}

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

function shortDateLabel(dateKey) {
  const parts = String(dateKey || '').split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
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

/**
 * Extracts exact account creation timestamp (ms) from a Discord Snowflake user ID.
 */
function getDiscordCreatedAtFromId(userId) {
  const raw = String(userId || '').trim();
  if (!/^\d{17,20}$/.test(raw)) return null;
  try {
    const DISCORD_EPOCH = 1420070400000n;
    const ms = Number((BigInt(raw) >> 22n) + DISCORD_EPOCH);
    return Number.isFinite(ms) && ms > 1420070400000 ? ms : null;
  } catch {
    return null;
  }
}

function formatDateTimeId(ms) {
  if (!ms || !Number.isFinite(ms)) return null;
  return new Date(ms).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function formatRelativeSpan(startMs, nowMs) {
  if (!startMs || !Number.isFinite(startMs)) return '';
  const diffDays = Math.max(0, Math.floor((nowMs - startMs) / (24 * 60 * 60 * 1000)));
  if (diffDays === 0) return 'Hari ini';
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  const days = diffDays % 30;
  if (years > 0) {
    return months > 0 ? `${years} thn ${months} bln` : `${years} tahun`;
  }
  if (months > 0) {
    return days > 0 ? `${months} bln ${days} hari` : `${months} bulan`;
  }
  return `${diffDays} hari`;
}

function getTierBadgeStyle(tier) {
  const upper = (tier || '').toUpperCase();
  if (upper === 'PRIMORDIAL') {
    return {
      color: 'var(--cosmic-gold-bright)',
      border: 'var(--cosmic-border-gold)',
      bg: 'rgba(229, 190, 89, 0.16)',
      label: 'Primordial'
    };
  }
  if (upper === 'TITAN') {
    return {
      color: '#fca5a5',
      border: 'rgba(248, 113, 113, 0.45)',
      bg: 'rgba(248, 113, 113, 0.16)',
      label: 'Titan'
    };
  }
  if (upper === 'OLYMPUS' || upper === 'OLIMPUS' || upper === 'HONORARY') {
    return {
      color: '#7dd3fc',
      border: 'rgba(56, 189, 248, 0.45)',
      bg: 'rgba(56, 189, 248, 0.16)',
      label: 'Olympus (Guardian)'
    };
  }
  if (upper === 'GODLING' || upper === 'TRIAL STAFF') {
    return {
      color: 'var(--cosmic-emerald)',
      border: 'rgba(52, 211, 153, 0.45)',
      bg: 'rgba(52, 211, 153, 0.16)',
      label: 'Godling (Trial Staff)'
    };
  }
  return {
    color: 'var(--cosmic-purple)',
    border: 'rgba(192, 132, 252, 0.45)',
    bg: 'rgba(192, 132, 252, 0.16)',
    label: tier || 'Demigod'
  };
}

export default function UserProfilePage() {
  const { discordUser, currentUser, logoutDiscord, logout } = useAuth();
  const { memberActivity, discordMetrics, staffList } = useCosmicData();

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [nowMs] = useState(() => Date.now());
  const [liveNowMs, setLiveNowMs] = useState(() => Date.now());
  const [showBannerEditor, setShowBannerEditor] = useState(false);
  const [bannerSavedMsg, setBannerSavedMsg] = useState('');

  const activeAccount = useMemo(() => {
    if (discordUser) return discordUser;
    if (currentUser) {
      return {
        id: currentUser.discordId || currentUser.uid,
        displayName: currentUser.displayName || 'Administrator',
        username: currentUser.email || 'admin',
        avatarUrl: currentUser.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png',
        isStaff: true,
        staffTier: currentUser.staffTier || 'Primordial',
        isServerMember: true
      };
    }
    return null;
  }, [discordUser, currentUser]);

  const [bannerPref, setBannerPref] = useState(() =>
    loadBannerPref(discordUser?.id || currentUser?.discordId || currentUser?.uid)
  );
  const [userDocMeta, setUserDocMeta] = useState({ joinedAt: null, accountCreatedAt: null });

  // Sync saved banner preference & join/account dates from Firestore
  useEffect(() => {
    const uid = activeAccount?.id;
    if (!uid) return undefined;
    let cancelled = false;
    getDoc(doc(db, 'users', String(uid)))
      .then((snap) => {
        if (cancelled || !snap.exists()) return;
        const data = snap.data();
        const saved = data?.profileBanner;
        if (saved && typeof saved === 'object') {
          const merged = { ...DEFAULT_BANNER_PREF, ...saved };
          setBannerPref(merged);
          try {
            localStorage.setItem(`amphoreus_banner_pref_${uid}`, JSON.stringify(merged));
          } catch {
            // Ignore storage errors
          }
        }
        if (data?.joinedAt || data?.accountCreatedAt) {
          setUserDocMeta({
            joinedAt: data.joinedAt || null,
            accountCreatedAt: data.accountCreatedAt || null
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeAccount?.id]);

  const saveBannerPreference = async (nextPref) => {
    const uid = activeAccount?.id;
    setBannerPref(nextPref);
    if (!uid) return;
    try {
      localStorage.setItem(`amphoreus_banner_pref_${uid}`, JSON.stringify(nextPref));
    } catch {
      // Ignore storage errors
    }
    try {
      await setDoc(
        doc(db, 'users', String(uid)),
        {
          profileBanner: nextPref,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
    } catch {
      // Saved locally even if Firestore rules reject
    }
    setBannerSavedMsg('✓ Warna banner tersimpan!');
    setTimeout(() => setBannerSavedMsg(''), 2200);
  };

  // Match staff profile if available for bio/responsibility enrichment
  const matchedStaff = useMemo(() => {
    if (!activeAccount) return null;
    return (
      (staffList || []).find(
        (s) =>
          (activeAccount.id && String(s.id) === String(activeAccount.id)) ||
          (activeAccount.username &&
            s.discordTag &&
            s.discordTag.toLowerCase() === activeAccount.username.toLowerCase())
      ) || null
    );
  }, [staffList, activeAccount]);

  const profileStats = useMemo(() => {
    const channelParentMap = new Map();
    (discordMetrics?.channels || []).forEach((c) => {
      if (c?.id && c?.parentId) {
        channelParentMap.set(String(c.id), String(c.parentId));
      }
    });

    const normalized = (memberActivity || []).map((m) => {
      const msgs = Number(m.totalMessages || 0);
      const vSecs = Number(m.totalVoiceSeconds || 0);
      return {
        ...m,
        userId: m.userId || m.id,
        totalMessages: msgs,
        totalVoiceSeconds: vSecs,
        score: msgs + Math.floor(vSecs / 60) * 2
      };
    });

    const rankedCombined = [...normalized]
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score);
    const rankedChat = [...normalized]
      .filter((m) => m.totalMessages > 0)
      .sort((a, b) => b.totalMessages - a.totalMessages);
    const rankedVoice = [...normalized]
      .filter((m) => m.totalVoiceSeconds > 0)
      .sort((a, b) => b.totalVoiceSeconds - a.totalVoiceSeconds);

    const topOne = rankedCombined[0] || null;

    if (!activeAccount) {
      return {
        record: null,
        overallRank: null,
        chatRank: null,
        voiceRank: null,
        totalRanked: rankedCombined.length,
        topOne,
        weeklyMessages: 0,
        monthlyMessages: 0,
        weeklyVoiceSeconds: 0,
        monthlyVoiceSeconds: 0,
        textChannels: [],
        voiceChannels: [],
        sevenDaySeries: []
      };
    }

    const isMatch = (m) =>
      (activeAccount.id && String(m.userId) === String(activeAccount.id)) ||
      (activeAccount.username &&
        m.username &&
        m.username.toLowerCase() === activeAccount.username.toLowerCase());

    const record = normalized.find(isMatch) || null;
    const overallIdx = rankedCombined.findIndex(isMatch);
    const chatIdx = rankedChat.findIndex(isMatch);
    const voiceIdx = rankedVoice.findIndex(isMatch);

    const last7Keys = getLastNDatesFrom(nowMs, 7);
    const last30Set = new Set(getLastNDatesFrom(nowMs, 30));
    const last7Set = new Set(last7Keys);

    let weeklyMessages = 0;
    let monthlyMessages = 0;
    if (record?.dailyMessages) {
      Object.entries(record.dailyMessages).forEach(([k, v]) => {
        const n = Number(v || 0);
        if (last7Set.has(k)) weeklyMessages += n;
        if (last30Set.has(k)) monthlyMessages += n;
      });
    }

    let weeklyVoiceSeconds = 0;
    let monthlyVoiceSeconds = 0;
    if (record?.dailyVoiceSeconds) {
      Object.entries(record.dailyVoiceSeconds).forEach(([k, v]) => {
        const n = Number(v || 0);
        if (last7Set.has(k)) weeklyVoiceSeconds += n;
        if (last30Set.has(k)) monthlyVoiceSeconds += n;
      });
    }

    const sevenDaySeries = last7Keys.map((dk) => ({
      date: dk,
      label: shortDateLabel(dk),
      messages: Number(record?.dailyMessages?.[dk] || 0),
      voiceSeconds: Number(record?.dailyVoiceSeconds?.[dk] || 0)
    }));

    // Text channel breakdown (excluding ignored categories/channels)
    const textChannels = [];
    if (record?.chatByChannel) {
      Object.entries(record.chatByChannel).forEach(([cid, ch]) => {
        if (!ch || typeof ch !== 'object') return;
        if (isExcludedTextChannel(cid, ch.name, channelParentMap.get(String(cid)))) return;
        const count = Number(ch.count || 0);
        if (count > 0) {
          textChannels.push({ id: cid, name: ch.name || cid, count });
        }
      });
    }
    textChannels.sort((a, b) => b.count - a.count);

    // Voice channel breakdown (merged by normalized name, excluding ignored voice channels)
    const vcMap = new Map();
    if (record?.voiceByChannel) {
      Object.entries(record.voiceByChannel).forEach(([cid, ch]) => {
        if (!ch || typeof ch !== 'object') return;
        if (isExcludedVoiceChannel(cid, ch.name)) return;
        const name = ch.name || cid;
        const key = normalizeVoiceChannelKey(name);
        const prev = vcMap.get(key) || { id: key, name, seconds: 0 };
        prev.seconds += Number(ch.seconds || 0);
        vcMap.set(key, prev);
      });
    }
    const voiceChannels = Array.from(vcMap.values())
      .filter((v) => v.seconds > 0)
      .sort((a, b) => b.seconds - a.seconds);

    return {
      record,
      overallRank: overallIdx >= 0 ? overallIdx + 1 : null,
      chatRank: chatIdx >= 0 ? chatIdx + 1 : null,
      voiceRank: voiceIdx >= 0 ? voiceIdx + 1 : null,
      totalRanked: rankedCombined.length,
      topOne,
      weeklyMessages,
      monthlyMessages,
      weeklyVoiceSeconds,
      monthlyVoiceSeconds,
      textChannels,
      voiceChannels,
      sevenDaySeries
    };
  }, [memberActivity, discordMetrics, activeAccount, nowMs]);

  const isJoinedVoice = isLiveVoiceSessionValid(profileStats.record, nowMs);

  // Live session timer when user is currently in voice
  useEffect(() => {
    if (!isJoinedVoice) return undefined;
    const timer = setInterval(() => setLiveNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isJoinedVoice]);

  const handleCopyId = () => {
    if (!activeAccount?.id) return;
    navigator.clipboard?.writeText(String(activeAccount.id));
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleSignOut = async () => {
    if (discordUser && !currentUser) {
      logoutDiscord();
    } else {
      await logout();
    }
  };

  // Unauthenticated view
  if (!activeAccount) {
    return (
      <div className="celestial-container" style={{ padding: '5rem 1.85rem 6rem', maxWidth: '760px' }}>
        <div className="astral-frame" style={{ textAlign: 'center', padding: '3.5rem 2rem' }}>
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              margin: '0 auto 1.25rem',
              background: 'rgba(56, 189, 248, 0.14)',
              border: '1px solid var(--cosmic-border-bright)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <User size={32} color="var(--cosmic-cyan-bright)" />
          </div>
          <span className="cosmic-subtitle">✦ PROFIL PENGEMBARA KOSMIK</span>
          <h1 className="cosmic-section-title" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.4rem)', marginTop: '0.35rem' }}>
            MASUK UNTUK MELIHAT PROFIL ANDA
          </h1>
          <p style={{ color: 'var(--cosmic-text-dim)', fontSize: '0.94rem', lineHeight: 1.7, maxWidth: '500px', margin: '0.85rem auto 1.75rem' }}>
            Hubungkan akun Discord Anda untuk melihat statistik chat, durasi voice channel, posisi peringkat leaderboard realtime, serta riwayat saluran favorit di Amphoreus Universe.
          </p>
          <button
            type="button"
            onClick={() => setLoginModalOpen(true)}
            className="astral-btn astral-btn-gold astral-btn-pill"
            style={{ padding: '0.8rem 1.8rem' }}
          >
            <Sparkles size={16} />
            <span>MASUK DENGAN DISCORD</span>
          </button>
        </div>

        <DiscordLoginModal
          isOpen={loginModalOpen}
          onClose={() => setLoginModalOpen(false)}
          mode="public"
        />
      </div>
    );
  }

  const tierStyle = activeAccount.isStaff ? getTierBadgeStyle(activeAccount.staffTier) : null;
  const totalChat = profileStats.record?.totalMessages || 0;
  const totalVoiceSecs = profileStats.record?.totalVoiceSeconds || 0;
  const voiceSessions = profileStats.record?.voiceSessions || 0;
  const combinedScore = profileStats.record?.score || 0;

  const liveVoiceJoinMs = profileStats.record?.voiceJoinedAt
    ? Date.parse(profileStats.record.voiceJoinedAt)
    : NaN;
  const liveVoiceElapsed = Number.isFinite(liveVoiceJoinMs)
    ? Math.max(0, Math.floor((liveNowMs - liveVoiceJoinMs) / 1000))
    : 0;

  const maxDayChat = Math.max(1, ...profileStats.sevenDaySeries.map((d) => d.messages));
  const maxDayVoice = Math.max(1, ...profileStats.sevenDaySeries.map((d) => d.voiceSeconds));
  const maxTextCh = Math.max(1, ...(profileStats.textChannels.map((c) => c.count)));
  const maxVoiceCh = Math.max(1, ...(profileStats.voiceChannels.map((v) => v.seconds)));

  const topOneScore = profileStats.topOne?.score || 0;
  const progressToTopOne =
    topOneScore > 0 ? Math.min(100, Math.round((combinedScore / topOneScore) * 100)) : 0;

  // Resolve Server Join Date & Discord Account Creation Date
  const rawJoinedAt =
    (activeAccount.id && discordMetrics?.memberJoinDates?.[String(activeAccount.id)]) ||
    activeAccount.joinedAt ||
    userDocMeta.joinedAt ||
    profileStats.record?.joinedAt ||
    null;
  const joinedServerMs = rawJoinedAt ? Date.parse(rawJoinedAt) : NaN;
  const validJoinedServerMs = Number.isFinite(joinedServerMs) ? joinedServerMs : null;

  const rawAccountCreatedAt =
    activeAccount.accountCreatedAt ||
    userDocMeta.accountCreatedAt ||
    profileStats.record?.accountCreatedAt ||
    null;
  const parsedCreatedMs = rawAccountCreatedAt ? Date.parse(rawAccountCreatedAt) : NaN;
  const validAccountCreatedMs = Number.isFinite(parsedCreatedMs)
    ? parsedCreatedMs
    : getDiscordCreatedAtFromId(activeAccount.id);

  return (
    <div className="celestial-container user-profile-page" style={{ padding: '3.25rem 1.85rem 6rem' }}>
      {/* Hero User Identity Card */}
      <div
        className="astral-frame user-profile-hero-card"
        style={{
          padding: 0,
          overflow: 'hidden',
          marginBottom: '2rem',
          borderColor: activeAccount.isStaff ? 'var(--cosmic-border-gold)' : 'var(--cosmic-border-mid)'
        }}
      >
        {/* Customizable Cosmic Banner */}
        <div
          className="user-profile-banner"
          style={{
            minHeight: '165px',
            background: resolveBannerBackground(bannerPref, activeAccount.bannerUrl),
            borderBottom: '1px solid var(--cosmic-border-dim)',
            position: 'relative',
            transition: 'background 0.25s ease',
            padding: '1rem 1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '0.6rem'
          }}
        >
          {/* Left: Customize Banner Button */}
          <button
            type="button"
            onClick={() => setShowBannerEditor((v) => !v)}
            className="celestial-pill user-profile-banner-btn"
            style={{
              cursor: 'pointer',
              fontSize: '0.7rem',
              padding: '0.35rem 0.85rem',
              background: 'rgba(5, 11, 28, 0.72)',
              borderColor: showBannerEditor ? 'var(--cosmic-gold-bright)' : 'rgba(255, 255, 255, 0.25)',
              color: '#fff',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              zIndex: 2
            }}
          >
            {showBannerEditor ? <X size={12} /> : <Palette size={12} color="var(--cosmic-gold-bright)" />}
            <span>{showBannerEditor ? 'Tutup Editor' : 'Ubah Warna Banner'}</span>
          </button>

          {/* Right: Rank & Live VC Badges */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', justifyContent: 'flex-end', zIndex: 2 }}>
            {profileStats.overallRank && (
              <span className="celestial-pill celestial-pill-gold" style={{ fontSize: '0.68rem' }}>
                <Trophy size={11} /> RANK #{profileStats.overallRank}
              </span>
            )}
            {isJoinedVoice && (
              <span
                className="celestial-pill"
                style={{
                  fontSize: '0.68rem',
                  color: '#34d399',
                  borderColor: 'rgba(52, 211, 153, 0.55)',
                  background: 'rgba(6, 30, 24, 0.85)'
                }}
              >
                ● LIVE DI VC
              </span>
            )}
          </div>
        </div>

        {/* Inline Banner Color & Background Customizer Drawer */}
        {showBannerEditor && (
          <div
            className="user-profile-banner-editor"
            style={{
              padding: '1.25rem 2rem',
              background: 'rgba(6, 12, 32, 0.94)',
              borderBottom: '1px solid var(--cosmic-border-mid)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Palette size={16} color="var(--cosmic-gold-bright)" />
                <span className="font-mono" style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700 }}>
                  KUSTOMISASI WARNA BACKGROUND BANNER
                </span>
              </div>

              <div className="cosmic-tab-bar" style={{ padding: '0.22rem' }}>
                {[
                  { id: 'preset', label: 'Preset' },
                  { id: 'solid', label: 'Warna Solid' },
                  { id: 'gradient', label: 'Gradien Kustom' },
                  { id: 'image', label: 'Gambar URL' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setBannerPref((prev) => ({ ...prev, mode: m.id }))}
                    className={`cosmic-tab-item ${bannerPref.mode === m.id ? 'active' : ''}`}
                    style={{ padding: '0.32rem 0.72rem', fontSize: '0.7rem' }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mode 1: Presets */}
            {bannerPref.mode === 'preset' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '0.65rem' }}>
                {BANNER_PRESETS.map((preset) => {
                  const active = bannerPref.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => saveBannerPreference({ ...bannerPref, mode: 'preset', presetId: preset.id })}
                      style={{
                        cursor: 'pointer',
                        padding: '0.55rem 0.7rem',
                        borderRadius: 'var(--radius-md)',
                        background: preset.bg,
                        border: active ? '2px solid var(--cosmic-gold-bright)' : '1px solid rgba(255,255,255,0.18)',
                        color: '#fff',
                        textAlign: 'left',
                        boxShadow: active ? '0 0 16px rgba(253, 224, 71, 0.35)' : 'none'
                      }}
                    >
                      <div className="font-mono" style={{ fontSize: '0.7rem', fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
                        {active ? '✓ ' : ''}{preset.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Mode 2: Solid Color */}
            {bannerPref.mode === 'solid' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
                  <input
                    type="color"
                    value={bannerPref.color1 || '#0ea5e9'}
                    onChange={(e) => setBannerPref((prev) => ({ ...prev, mode: 'solid', color1: e.target.value }))}
                    style={{ width: '44px', height: '38px', border: 'none', borderRadius: '8px', background: 'transparent', cursor: 'pointer' }}
                  />
                  <span className="font-mono" style={{ fontSize: '0.78rem', color: '#fff' }}>
                    Warna Pilihan: <strong>{(bannerPref.color1 || '#0ea5e9').toUpperCase()}</strong>
                  </span>
                </label>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {['#0ea5e9', '#6366f1', '#9333ea', '#e11d48', '#10b981', '#d97706', '#1e293b'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setBannerPref((prev) => ({ ...prev, mode: 'solid', color1: hex }))}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: hex,
                        border: bannerPref.color1 === hex ? '2px solid #fff' : '1px solid rgba(255,255,255,0.3)',
                        cursor: 'pointer'
                      }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Mode 3: Custom Dual Gradient */}
            {bannerPref.mode === 'gradient' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="color"
                    value={bannerPref.color1 || '#0ea5e9'}
                    onChange={(e) => setBannerPref((prev) => ({ ...prev, mode: 'gradient', color1: e.target.value }))}
                    style={{ width: '40px', height: '34px', border: 'none', borderRadius: '8px', background: 'transparent', cursor: 'pointer' }}
                  />
                  <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)' }}>
                    Warna 1 ({(bannerPref.color1 || '#0ea5e9').toUpperCase()})
                  </span>
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="color"
                    value={bannerPref.color2 || '#9333ea'}
                    onChange={(e) => setBannerPref((prev) => ({ ...prev, mode: 'gradient', color2: e.target.value }))}
                    style={{ width: '40px', height: '34px', border: 'none', borderRadius: '8px', background: 'transparent', cursor: 'pointer' }}
                  />
                  <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--cosmic-text-dim)' }}>
                    Warna 2 ({(bannerPref.color2 || '#9333ea').toUpperCase()})
                  </span>
                </label>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-muted)' }}>Arah:</span>
                  {[90, 125, 180].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setBannerPref((prev) => ({ ...prev, mode: 'gradient', angle: deg }))}
                      className="celestial-pill"
                      style={{
                        cursor: 'pointer',
                        fontSize: '0.68rem',
                        padding: '0.22rem 0.6rem',
                        borderColor: Number(bannerPref.angle) === deg ? 'var(--cosmic-gold-bright)' : undefined,
                        color: Number(bannerPref.angle) === deg ? 'var(--cosmic-gold-bright)' : undefined
                      }}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mode 4: Custom Image URL */}
            {bannerPref.mode === 'image' && (
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="url"
                  className="cosmic-input font-mono"
                  style={{ flex: 1, minWidth: '240px' }}
                  value={bannerPref.imageUrl || ''}
                  onChange={(e) => setBannerPref((prev) => ({ ...prev, mode: 'image', imageUrl: e.target.value }))}
                  placeholder="https://images.unsplash.com/... (URL gambar banner)"
                />
              </div>
            )}

            {/* Save & Reset Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', paddingTop: '0.5rem', borderTop: '1px solid var(--cosmic-border-dim)' }}>
              <span className="font-mono" style={{ fontSize: '0.72rem', color: '#34d399', minHeight: '18px' }}>
                {bannerSavedMsg}
              </span>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  type="button"
                  onClick={() => saveBannerPreference(DEFAULT_BANNER_PREF)}
                  className="astral-btn astral-btn-ghost astral-btn-pill"
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.72rem' }}
                >
                  <RotateCcw size={13} />
                  <span>Reset Default</span>
                </button>
                <button
                  type="button"
                  onClick={() => saveBannerPreference(bannerPref)}
                  className="astral-btn astral-btn-gold astral-btn-pill"
                  style={{ padding: '0.45rem 1.15rem', fontSize: '0.72rem' }}
                >
                  <Check size={13} />
                  <span>Simpan Banner</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Profile Info Body */}
        <div
          className={`user-profile-body ${showBannerEditor ? 'editor-open' : ''}`}
          style={{ padding: '0 2rem 2rem', marginTop: showBannerEditor ? '1.5rem' : '-56px', position: 'relative', transition: 'margin-top 0.2s ease' }}
        >
          <div className="user-profile-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.25rem' }}>
            <div className="user-profile-identity" style={{ display: 'flex', alignItems: 'flex-end', gap: '1.35rem', flexWrap: 'wrap', minWidth: 0, maxWidth: '100%' }}>
              {/* Avatar */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <img
                  src={activeAccount.avatarUrl}
                  alt={activeAccount.displayName}
                  className="user-profile-avatar"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://cdn.discordapp.com/embed/avatars/0.png';
                  }}
                  style={{
                    width: '112px',
                    height: '112px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: `3px solid ${activeAccount.isStaff ? 'var(--cosmic-gold-bright)' : 'var(--cosmic-cyan-bright)'}`,
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.75)',
                    background: '#050a18'
                  }}
                />
                <span
                  title={isJoinedVoice ? 'Sedang di Voice Channel' : 'Terhubung'}
                  style={{
                    position: 'absolute',
                    right: '6px',
                    bottom: '6px',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: isJoinedVoice ? '#fde047' : 'var(--cosmic-emerald)',
                    border: '3px solid #050a18',
                    boxShadow: `0 0 12px ${isJoinedVoice ? '#fde047' : 'var(--cosmic-emerald)'}`
                  }}
                />
              </div>

              {/* Name & Badges */}
              <div style={{ paddingBottom: '0.25rem' }}>
                <h1 className="font-serif" style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.3rem)', color: '#fff', fontWeight: 800, lineHeight: 1.15 }}>
                  {activeAccount.displayName}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                  <span className="font-mono" style={{ fontSize: '0.84rem', color: 'var(--cosmic-cyan-bright)' }}>
                    @{activeAccount.username}
                  </span>
                  {activeAccount.id && (
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="font-mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.7rem',
                        color: 'var(--cosmic-text-dim)',
                        background: 'rgba(15, 25, 55, 0.75)',
                        border: '1px solid var(--cosmic-border-dim)',
                        borderRadius: 'var(--radius-pill)',
                        padding: '0.18rem 0.6rem',
                        cursor: 'pointer'
                      }}
                    >
                      {copiedId ? <Check size={11} color="#34d399" /> : <Copy size={11} />}
                      <span>ID: {activeAccount.id}</span>
                    </button>
                  )}
                </div>

                {/* Tier / Membership Pill */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                  {tierStyle ? (
                    <span
                      className="font-mono"
                      style={{
                        fontSize: '0.72rem',
                        padding: '0.35rem 0.85rem',
                        borderRadius: 'var(--radius-pill)',
                        background: tierStyle.bg,
                        border: `1px solid ${tierStyle.border}`,
                        color: tierStyle.color,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontWeight: 700
                      }}
                    >
                      <ShieldCheck size={13} />
                      <span>DEWAN STAFF • {tierStyle.label.toUpperCase()}</span>
                    </span>
                  ) : (
                    <span
                      className="font-mono"
                      style={{
                        fontSize: '0.72rem',
                        padding: '0.35rem 0.85rem',
                        borderRadius: 'var(--radius-pill)',
                        background: 'rgba(52, 211, 153, 0.14)',
                        border: '1px solid rgba(52, 211, 153, 0.4)',
                        color: 'var(--cosmic-emerald)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontWeight: 700
                      }}
                    >
                      <CheckCircle2 size={13} />
                      <span>{activeAccount.isServerMember ? 'WARGA AMPHOREUS UNIVERSE' : 'AKUN DISCORD TERHUBUNG'}</span>
                    </span>
                  )}

                  {activeAccount.loggedInAt && (
                    <span className="font-mono" style={{ fontSize: '0.7rem', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-pill)', background: 'rgba(10, 18, 42, 0.75)', border: '1px solid var(--cosmic-border-dim)', color: 'var(--cosmic-text-dim)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={12} />
                      <span>Sesi Aktif: {new Date(activeAccount.loggedInAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="user-profile-actions" style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link to="/leaderboard" className="astral-btn astral-btn-cyan astral-btn-pill" style={{ padding: '0.58rem 1.15rem', fontSize: '0.76rem' }}>
                <Trophy size={14} />
                <span>LEADERBOARD</span>
              </Link>
              {(activeAccount.isStaff || currentUser) && (
                <Link to="/astral-gate/control/overview" className="astral-btn astral-btn-gold astral-btn-pill" style={{ padding: '0.58rem 1.15rem', fontSize: '0.76rem' }}>
                  <ShieldCheck size={14} />
                  <span>ADMIN DASHBOARD</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="astral-btn astral-btn-crimson astral-btn-pill"
                style={{ padding: '0.58rem 1.1rem', fontSize: '0.76rem' }}
              >
                <LogOut size={14} />
                <span>KELUAR</span>
              </button>
            </div>
          </div>

          {/* Staff Bio (if Staff member has custom bio) */}
          {matchedStaff?.bio && (
            <div
              style={{
                marginTop: '1.35rem',
                padding: '0.9rem 1.15rem',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(8, 16, 40, 0.72)',
                border: '1px solid var(--cosmic-border-dim)',
                color: 'var(--cosmic-silver)',
                fontSize: '0.88rem',
                lineHeight: 1.65
              }}
            >
              {matchedStaff.bio}
            </div>
          )}

          {/* Account & Server Membership Dates */}
          <div
            style={{
              marginTop: '1.25rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: '0.85rem'
            }}
          >
            <div
              style={{
                padding: '0.85rem 1.05rem',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(8, 16, 40, 0.72)',
                border: '1px solid var(--cosmic-border-dim)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(56, 189, 248, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Calendar size={16} color="var(--cosmic-cyan-bright)" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--cosmic-text-muted)', letterSpacing: '0.06em' }}>
                  BERGABUNG DI SERVER SEJAK
                </div>
                <div style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 700, marginTop: '2px' }}>
                  {validJoinedServerMs ? formatDateTimeId(validJoinedServerMs) : 'Menunggu sinkronisasi bot'}
                </div>
                <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-cyan-bright)', marginTop: '1px' }}>
                  {validJoinedServerMs
                    ? `${formatRelativeSpan(validJoinedServerMs, nowMs)} di Amphoreus`
                    : 'Akan tampil otomatis setelah sync bot'}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '0.85rem 1.05rem',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(8, 16, 40, 0.72)',
                border: '1px solid var(--cosmic-border-dim)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(229, 190, 89, 0.14)',
                  border: '1px solid rgba(229, 190, 89, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Sparkles size={16} color="var(--cosmic-gold-bright)" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--cosmic-text-muted)', letterSpacing: '0.06em' }}>
                  AKUN DISCORD DIBUAT
                </div>
                <div style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 700, marginTop: '2px' }}>
                  {validAccountCreatedMs ? formatDateTimeId(validAccountCreatedMs) : 'Tidak tersedia'}
                </div>
                <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--cosmic-gold-bright)', marginTop: '1px' }}>
                  {validAccountCreatedMs
                    ? `Usia akun: ${formatRelativeSpan(validAccountCreatedMs, nowMs)}`
                    : 'Login dengan akun Discord untuk melihat'}
                </div>
              </div>
            </div>
          </div>

          {/* Live Voice Status Strip */}
          <div
            style={{
              marginTop: '1.25rem',
              padding: '0.85rem 1.15rem',
              borderRadius: 'var(--radius-lg)',
              background: isJoinedVoice
                ? 'linear-gradient(120deg, rgba(6, 36, 28, 0.88), rgba(10, 20, 44, 0.9))'
                : 'rgba(8, 16, 38, 0.65)',
              border: `1px solid ${isJoinedVoice ? 'rgba(52, 211, 153, 0.45)' : 'var(--cosmic-border-dim)'}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}
          >
            <div className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem', color: isJoinedVoice ? '#34d399' : 'var(--cosmic-text-muted)' }}>
              {isJoinedVoice ? (
                <>
                  <span className="telemetry-pulse" />
                  <Volume2 size={16} color="#34d399" />
                  <span>
                    Sedang terhubung di Voice Channel: <strong style={{ color: '#fff' }}>🔊 {profileStats.record.currentVoiceChannel}</strong>
                  </span>
                </>
              ) : (
                <>
                  <VolumeX size={16} />
                  <span>Saat ini tidak sedang berada di Voice Channel Discord</span>
                </>
              )}
            </div>
            {isJoinedVoice && (
              <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--cosmic-gold-bright)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={13} />
                <span>Durasi Sesi: {formatDuration(liveVoiceElapsed)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 4 Personal Realtime KPI Cards */}
      <div className="user-profile-kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: '1.35rem', marginBottom: '2rem' }}>
        <div className="astral-frame" style={{ padding: '1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>TOTAL PESAN CHAT</span>
            <MessageSquare size={16} color="var(--cosmic-cyan-bright)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.1rem', color: '#fff', fontWeight: 800 }}>
            {totalChat.toLocaleString('id-ID')}
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-cyan-bright)', marginTop: '0.45rem' }}>
            7 hari: {profileStats.weeklyMessages} • 30 hari: {profileStats.monthlyMessages}
          </div>
        </div>

        <div className="astral-frame astral-frame-gold" style={{ padding: '1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>TOTAL DURASI VOICE</span>
            <Mic size={16} color="var(--cosmic-gold-bright)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2rem', color: 'var(--cosmic-gold-bright)', fontWeight: 800 }}>
            {formatDuration(totalVoiceSecs)}
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-gold)', marginTop: '0.45rem' }}>
            {voiceSessions} sesi • 7 hari: {formatDuration(profileStats.weeklyVoiceSeconds)}
          </div>
        </div>

        <div className="astral-frame" style={{ padding: '1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>PERINGKAT LEADERBOARD</span>
            <Trophy size={16} color="var(--cosmic-gold-bright)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.1rem', color: '#fff', fontWeight: 800 }}>
            {profileStats.overallRank ? `#${profileStats.overallRank}` : '-'}
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-text-dim)', marginTop: '0.45rem' }}>
            Chat: <strong style={{ color: 'var(--cosmic-cyan-bright)' }}>{profileStats.chatRank ? `#${profileStats.chatRank}` : '-'}</strong> • Voice: <strong style={{ color: 'var(--cosmic-gold-bright)' }}>{profileStats.voiceRank ? `#${profileStats.voiceRank}` : '-'}</strong>
          </div>
        </div>

        <div className="astral-frame" style={{ padding: '1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cosmic-text-dim)' }}>SKOR AKTIVITAS TOTAL</span>
            <Crown size={16} color="var(--cosmic-purple)" />
          </div>
          <div className="font-serif" style={{ fontSize: '2.1rem', color: '#e9d5ff', fontWeight: 800 }}>
            {combinedScore.toLocaleString('id-ID')} <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>pts</span>
          </div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--cosmic-purple)', marginTop: '0.45rem' }}>
            {profileStats.overallRank === 1
              ? '👑 Kamu di Posisi #1 Top Active!'
              : profileStats.topOne
              ? `${progressToTopOne}% menuju #1 (${profileStats.topOne.displayName})`
              : 'Mulai chat / voice untuk masuk peringkat'}
          </div>
        </div>
      </div>

      {/* 7-Day Personal Activity Chart */}
      <div className="astral-frame" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <TrendingUp size={18} color="var(--cosmic-cyan-bright)" />
            <h2 className="font-serif" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700 }}>
              Riwayat Aktivitas 7 Hari Terakhir
            </h2>
          </div>
          <div className="font-mono" style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem' }}>
            <span style={{ color: 'var(--cosmic-cyan-bright)' }}>● Pesan Chat</span>
            <span style={{ color: 'var(--cosmic-gold-bright)' }}>● Durasi Voice</span>
          </div>
        </div>

        <div className="user-profile-chart-scroll" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '0.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(46px, 1fr))', gap: '0.6rem', alignItems: 'end', minHeight: '175px', minWidth: '370px', paddingTop: '1rem' }}>
            {profileStats.sevenDaySeries.map((day) => {
              const chatH = day.messages > 0 ? Math.max(10, Math.round((day.messages / maxDayChat) * 110)) : 4;
              const voiceH = day.voiceSeconds > 0 ? Math.max(10, Math.round((day.voiceSeconds / maxDayVoice) * 110)) : 4;
              return (
                <div key={day.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--cosmic-text-muted)', textAlign: 'center', minHeight: '26px', whiteSpace: 'nowrap' }}>
                    <div style={{ color: day.messages > 0 ? 'var(--cosmic-cyan-bright)' : 'var(--cosmic-text-muted)' }}>
                      {day.messages > 0 ? `${day.messages}c` : '0'}
                    </div>
                    <div style={{ color: day.voiceSeconds > 0 ? 'var(--cosmic-gold-bright)' : 'var(--cosmic-text-muted)' }}>
                      {day.voiceSeconds > 0 ? formatDuration(day.voiceSeconds) : '0d'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '112px' }}>
                    <div
                      title={`Chat ${day.label}: ${day.messages} pesan`}
                      style={{
                        width: '12px',
                        height: `${chatH}px`,
                        borderRadius: '6px 6px 2px 2px',
                        background: day.messages > 0 ? 'linear-gradient(180deg, #38bdf8, #0284c7)' : 'rgba(148, 163, 184, 0.14)'
                      }}
                    />
                    <div
                      title={`Voice ${day.label}: ${formatDuration(day.voiceSeconds)}`}
                      style={{
                        width: '12px',
                        height: `${voiceH}px`,
                        borderRadius: '6px 6px 2px 2px',
                        background: day.voiceSeconds > 0 ? 'linear-gradient(180deg, #fde047, #d97706)' : 'rgba(148, 163, 184, 0.14)'
                      }}
                    />
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--cosmic-text-dim)' }}>
                    {day.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Personal Channels Breakdown: Text & Voice */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
        {/* Favorite Text Channels */}
        <div className="astral-frame">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.15rem' }}>
            <Hash size={18} color="var(--cosmic-cyan-bright)" />
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 700 }}>
              Saluran Teks Teraktif Saya
            </h3>
          </div>

          {profileStats.textChannels.length === 0 ? (
            <div className="font-mono" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--cosmic-text-muted)', fontSize: '0.8rem' }}>
              Belum ada aktivitas chat tercatat di saluran publik.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {profileStats.textChannels.slice(0, 6).map((ch) => {
                const pct = Math.max(5, Math.round((ch.count / maxTextCh) * 100));
                return (
                  <div key={ch.id}>
                    <div className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.32rem' }}>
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
          )}
        </div>

        {/* Favorite Voice Channels */}
        <div className="astral-frame astral-frame-gold">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.15rem' }}>
            <Volume2 size={18} color="var(--cosmic-gold-bright)" />
            <h3 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 700 }}>
              Voice Channel Teraktif Saya
            </h3>
          </div>

          {profileStats.voiceChannels.length === 0 ? (
            <div className="font-mono" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--cosmic-text-muted)', fontSize: '0.8rem' }}>
              Belum ada durasi voice channel tercatat.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {profileStats.voiceChannels.slice(0, 6).map((vc) => {
                const pct = Math.max(5, Math.round((vc.seconds / maxVoiceCh) * 100));
                return (
                  <div key={vc.id}>
                    <div className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.32rem' }}>
                      <span style={{ color: '#fff', fontWeight: 600 }}>🔊 {vc.name}</span>
                      <span style={{ color: 'var(--cosmic-gold-bright)', fontWeight: 700 }}>{formatDuration(vc.seconds)}</span>
                    </div>
                    <div className="discord-metric-bar">
                      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 'var(--radius-pill)', background: 'linear-gradient(90deg, #a855f7, #e5be59)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
