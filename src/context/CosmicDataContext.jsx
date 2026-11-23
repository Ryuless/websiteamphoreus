import { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  deleteDoc, 
  addDoc, 
  serverTimestamp 
} from 'firebase/firestore';

const CosmicDataContext = createContext(null);

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function unflattenFirestoreDoc(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const cloneObj = (obj) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (UNSAFE_KEYS.has(k)) continue;
      out[k] = v && typeof v === 'object' && !Array.isArray(v) ? cloneObj(v) : v;
    }
    return out;
  };

  const result = {};
  const dottedEntries = [];

  for (const [key, value] of Object.entries(raw)) {
    if (UNSAFE_KEYS.has(key)) continue;
    if (key.includes('.')) {
      dottedEntries.push([key, value]);
    } else {
      result[key] = value && typeof value === 'object' && !Array.isArray(value) ? cloneObj(value) : value;
    }
  }

  for (const [dottedKey, value] of dottedEntries) {
    const parts = dottedKey.split('.').filter((p) => p && !UNSAFE_KEYS.has(p));
    if (parts.length === 0) continue;
    let cursor = result;
    for (let i = 0; i < parts.length - 1; i++) {
      const seg = parts[i];
      if (!cursor[seg] || typeof cursor[seg] !== 'object' || Array.isArray(cursor[seg])) {
        cursor[seg] = {};
      }
      cursor = cursor[seg];
    }
    const leaf = parts[parts.length - 1];
    if (typeof value === 'number' && typeof cursor[leaf] === 'number') {
      cursor[leaf] += value;
    } else if (cursor[leaf] === undefined) {
      cursor[leaf] = value;
    }
  }

  return result;
}

const RETENTION_30_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function getItemTimestampMs(item, dateField = 'timestamp') {
  if (!item) return NaN;
  if (item[dateField]) {
    const ts = new Date(item[dateField]).getTime();
    if (!isNaN(ts)) return ts;
  }
  if (item.timestamp) {
    const ts = new Date(item.timestamp).getTime();
    if (!isNaN(ts)) return ts;
  }
  if (item.createdAt) {
    if (typeof item.createdAt === 'object' && typeof item.createdAt.seconds === 'number') {
      return item.createdAt.seconds * 1000;
    }
    const ts = new Date(item.createdAt).getTime();
    if (!isNaN(ts)) return ts;
  }
  if (item.date) {
    const ts = new Date(item.date).getTime();
    if (!isNaN(ts)) return ts;
  }
  return NaN;
}

function filterWithin30Days(list, dateField = 'timestamp') {
  const cutoff = Date.now() - RETENTION_30_DAYS_MS;
  return (list || []).filter((item) => {
    if (!item) return false;
    const ts = getItemTimestampMs(item, dateField);
    return !isNaN(ts) && ts >= cutoff;
  });
}

export function CosmicDataProvider({ children }) {
  // Helper to load cached real data while discarding obsolete legacy dummy items
  const loadLocal = (key, fallback) => {
    try {
      const saved = localStorage.getItem(`amphoreus_${key}`);
      if (!saved) return fallback;
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        // Discard old hardcoded dummy items from previous versions
        const cleaned = parsed.filter(item => {
          if (!item) return false;
          if (item.name === 'Astraeus Rex' || item.name === 'Hyperion Valen' || item.name === 'Themis Kaelen' || item.name === 'Hermes Selene') return false;
          if (typeof item.id === 'string' && (item.id === 'evt-1' || item.id === 'evt-2' || item.id === 'evt-3' || item.id === 'agd-1' || item.id === 'agd-2' || item.id === 'gal-1' || item.id === 'news-1')) return false;
          return true;
        });
        return cleaned;
      }
      return parsed;
    } catch {
      return fallback;
    }
  };

  const saveLocal = (key, value) => {
    try {
      localStorage.setItem(`amphoreus_${key}`, JSON.stringify(value));
    } catch {
      // Ignore storage errors
    }
  };

  // State initialized with real empty structures (No fake dummy data)
  const [serverProfile, setServerProfile] = useState(() => loadLocal('server_profile', {
    name: "Amphoreus Universe",
    serverName: "Amphoreus Universe",
    tagline: "Celestial Realm of the Stargazers & Mythic Architects",
    est: "Juni 2026",
    theme: "Fantasy Galaxy",
    lore: "Terbentuk di batas terluar konstelasi primordial pada Juni 2026, Amphoreus Universe adalah suaka kosmik bagi para penjelajah, gamer, dan pencipta cerita.",
    discordInviteUrl: "https://discord.gg/amphoreus",
    heroImageUrl: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80",
    astrolabeCoordinate: "RA 18h 36m 56s | Dec +38° 47′ 01″ (Sector Amphoreus-Prime)",
    totalRealms: 4,
    guildStatus: "Aura Stabil // Cosmos Active"
  }));

  const [staffList, setStaffList] = useState(() => loadLocal('staff', []));
  const [discordMetrics, setDiscordMetrics] = useState(() => loadLocal('discord_metrics', {
    totalMembers: 0,
    activeMembers: 0,
    totalBots: 0,
    activeBots: 0,
    staffCount: 0,
    serverName: "Amphoreus Universe",
    serverId: "",
    channels: [],
    roles: [],
    lastUpdated: new Date().toISOString()
  }));

  const [eventsList, setEventsList] = useState(() => loadLocal('events', []));
  const [agendaList, setAgendaList] = useState(() => loadLocal('agenda', []));
  const [galleryList, setGalleryList] = useState(() => loadLocal('gallery', []));
  const [gamesList, setGamesList] = useState(() => loadLocal('games', []));
  const gameFeeds = [];
  try { localStorage.removeItem('amphoreus_game_feeds'); } catch {}
  const [analyticsDaily, setAnalyticsDaily] = useState(() => filterWithin30Days(loadLocal('analytics_daily', []).map(unflattenFirestoreDoc), 'date'));
  const [memberActivity, setMemberActivity] = useState(() => loadLocal('member_activity', []).map(unflattenFirestoreDoc));
  const [newsList, setNewsList] = useState(() => filterWithin30Days(loadLocal('news', [])));
  const [botSettings, setBotSettings] = useState(() => loadLocal('bot_settings', {
    welcomeEnabled: true,
    goodbyeEnabled: true,
    welcomeBotEnabled: false,
    goodbyeBotEnabled: false,
    announcementChannels: [],
    promotionsLog: []
  }));

  const [syncStatus, setSyncStatus] = useState({ isConnected: false, mode: 'connecting', lastSync: null });

  // Sync with Firestore Realtime Listeners (100% Realtime, Zero Dummy)
  useEffect(() => {
    let unsubs = [];
    try {
      // 1. Server Profile
      const profRef = doc(db, 'server_settings', 'profile');
      unsubs.push(
        onSnapshot(profRef, (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            setServerProfile(prev => ({ ...prev, ...data }));
            saveLocal('server_profile', data);
            setSyncStatus(prev => ({ ...prev, isConnected: true, mode: 'firestore_live', lastSync: new Date().toISOString() }));
          }
        }, (err) => console.warn('Profile listener note:', err))
      );

      // 2. Discord Metrics (realtime updated by bot)
      const metricsRef = doc(db, 'discord_metrics', 'current');
      unsubs.push(
        onSnapshot(metricsRef, (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            setDiscordMetrics(data);
            saveLocal('discord_metrics', data);
            setSyncStatus(prev => ({ ...prev, isConnected: true, mode: 'firestore_live', lastSync: new Date().toISOString() }));
          }
        }, (err) => console.warn('Metrics listener note:', err))
      );

      // 3. Events (Realtime Firestore Collection)
      const eventsRef = collection(db, 'events');
      unsubs.push(
        onSnapshot(eventsRef, (snap) => {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          setEventsList(list);
          saveLocal('events', list);
        }, (err) => console.warn('Events listener note:', err))
      );

      // 4. Staff Roster (Real Discord Staff from Firestore)
      const staffRef = collection(db, 'staff');
      unsubs.push(
        onSnapshot(staffRef, (snap) => {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (a.tierOrder || 99) - (b.tierOrder || 99));
          setStaffList(list);
          saveLocal('staff', list);
        }, (err) => console.warn('Staff listener note:', err))
      );

      // 5. News & Announcements (Real Discord Broadcasts & Admin News - strictly <= 30 days)
      const newsRef = collection(db, 'announcements');
      unsubs.push(
        onSnapshot(newsRef, (snap) => {
          const raw = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          const list = filterWithin30Days(raw);
          list.sort((a, b) => new Date(b.timestamp || b.date || 0) - new Date(a.timestamp || a.date || 0));
          setNewsList(list);
          saveLocal('news', list);
        }, (err) => console.warn('News listener note:', err))
      );

      // 6. Agenda (Realtime Firestore Collection)
      const agendaRef = collection(db, 'agenda');
      unsubs.push(
        onSnapshot(agendaRef, (snap) => {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          setAgendaList(list);
          saveLocal('agenda', list);
        }, (err) => console.warn('Agenda listener note:', err))
      );

      // 7. Gallery (Realtime Firestore Collection)
      const galRef = collection(db, 'gallery');
      unsubs.push(
        onSnapshot(galRef, (snap) => {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          setGalleryList(list);
          saveLocal('gallery', list);
        }, (err) => console.warn('Gallery listener note:', err))
      );

      // 8. Games (Realtime Firestore Collection)
      const gamesRef = collection(db, 'games');
      unsubs.push(
        onSnapshot(gamesRef, (snap) => {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          setGamesList(list);
          saveLocal('games', list);
        }, (err) => console.warn('Games listener note:', err))
      );


      // 9. Bot Settings
      const botRef = doc(db, 'bot_settings', 'config');
      unsubs.push(
        onSnapshot(botRef, (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            const formatted = {
              welcomeEnabled: true,
              goodbyeEnabled: true,
              welcomeBotEnabled: false,
              goodbyeBotEnabled: false,
              ...data
            };
            setBotSettings(formatted);
            saveLocal('bot_settings', formatted);
          }
        }, (err) => console.warn('Bot config listener note:', err))
      );

      // 10. Realtime Server Insights Daily Analytics (strictly <= 30 days)
      const analyticsRef = collection(db, 'analytics_daily');
      unsubs.push(
        onSnapshot(analyticsRef, (snap) => {
          const raw = snap.docs.map(d => ({ id: d.id, ...unflattenFirestoreDoc(d.data()) }));
          const list = filterWithin30Days(raw, 'date');
          list.sort((a, b) => (a.date || a.id).localeCompare(b.date || b.id));
          setAnalyticsDaily(list);
          saveLocal('analytics_daily', list);
        }, (err) => console.warn('Analytics daily listener note:', err))
      );

      // 11. Realtime Member Chat & Voice Activity
      const memberActRef = collection(db, 'member_activity');
      unsubs.push(
        onSnapshot(memberActRef, (snap) => {
          const list = snap.docs.map(d => ({ id: d.id, ...unflattenFirestoreDoc(d.data()) }));
          setMemberActivity(list);
          saveLocal('member_activity', list);
        }, (err) => console.warn('Member activity listener note:', err))
      );
    } catch (err) {
      console.warn('CosmicDataProvider setup note:', err);
    }

    return () => {
      unsubs.forEach(fn => fn && fn());
    };
  }, []);

  // Server Profile Update
  const updateServerProfile = async (data) => {
    const updated = { ...serverProfile, ...data, lastModified: new Date().toISOString() };
    setServerProfile(updated);
    saveLocal('server_profile', updated);
    try {
      await setDoc(doc(db, 'server_settings', 'profile'), updated, { merge: true });
      return { success: true, mode: 'firestore' };
    } catch {
      return { success: true, mode: 'local_draft' };
    }
  };

  // Staff CRUD
  const saveStaffMember = async (member) => {
    const id = member.id || `staff-${Date.now()}`;
    const tierOrderMap = {
      Primordial: 1,
      Titan: 2,
      Olympus: 3,
      Demigod: 4,
      Godling: 5
    };
    const normalizedTier = (member.tier === 'Honorary' || member.tier === 'Honorary Cadre' || member.tier === 'Olimpus')
      ? 'Olympus'
      : member.tier;
    const item = {
      ...member,
      tier: normalizedTier,
      tierOrder: tierOrderMap[normalizedTier] || 6,
      id,
      isCustomized: true,
      lastEditedAt: new Date().toISOString()
    };
    const newList = staffList.some(s => s.id === id)
      ? staffList.map(s => s.id === id ? item : s)
      : [...staffList, item];
    
    setStaffList(newList);
    saveLocal('staff', newList);

    try {
      await setDoc(doc(db, 'staff', id), item, { merge: true });
    } catch {
      // Ignored
    }
    return item;
  };

  const deleteStaffMember = async (id) => {
    const newList = staffList.filter(s => s.id !== id);
    setStaffList(newList);
    saveLocal('staff', newList);
    try {
      await deleteDoc(doc(db, 'staff', id));
    } catch {
      // Ignored
    }
  };

  // Events CRUD
  const saveEvent = async (event) => {
    const id = event.id || `evt-${Date.now()}`;
    const item = { ...event, id };
    const newList = eventsList.some(e => e.id === id)
      ? eventsList.map(e => e.id === id ? item : e)
      : [...eventsList, item];

    setEventsList(newList);
    saveLocal('events', newList);

    try {
      await setDoc(doc(db, 'events', id), item, { merge: true });
    } catch {
      // Ignored
    }
    return item;
  };

  const deleteEvent = async (id) => {
    const newList = eventsList.filter(e => e.id !== id);
    setEventsList(newList);
    saveLocal('events', newList);
    try {
      await deleteDoc(doc(db, 'events', id));
    } catch {
      // Ignored
    }
  };

  const toggleEventCarousel = async (id) => {
    const current = eventsList.find(e => e.id === id);
    if (!current) return;
    const isNowCarousel = !current.isCarousel;
    await saveEvent({ ...current, isCarousel: isNowCarousel });
  };

  // Agenda CRUD
  const saveAgendaItem = async (agenda) => {
    const id = agenda.id || `agd-${Date.now()}`;
    const item = { ...agenda, id };
    const newList = agendaList.some(a => a.id === id)
      ? agendaList.map(a => a.id === id ? item : a)
      : [...agendaList, item];

    setAgendaList(newList);
    saveLocal('agenda', newList);

    try {
      await setDoc(doc(db, 'agenda', id), item, { merge: true });
    } catch {
      // Ignored
    }
    return item;
  };

  const deleteAgendaItem = async (id) => {
    const newList = agendaList.filter(a => a.id !== id);
    setAgendaList(newList);
    saveLocal('agenda', newList);
    try {
      await deleteDoc(doc(db, 'agenda', id));
    } catch {
      // Ignored
    }
  };

  // Gallery CRUD
  const saveGalleryItem = async (gal) => {
    const id = gal.id || `gal-${Date.now()}`;
    const item = { ...gal, id };
    const newList = galleryList.some(g => g.id === id)
      ? galleryList.map(g => g.id === id ? item : g)
      : [...galleryList, item];

    setGalleryList(newList);
    saveLocal('gallery', newList);

    try {
      await setDoc(doc(db, 'gallery', id), item, { merge: true });
    } catch {
      // Ignored
    }
    return item;
  };

  const deleteGalleryItem = async (id) => {
    const newList = galleryList.filter(g => g.id !== id);
    setGalleryList(newList);
    saveLocal('gallery', newList);
    try {
      await deleteDoc(doc(db, 'gallery', id));
    } catch {
      // Ignored
    }
  };

  // Games CRUD
  const saveGame = async (game) => {
    const id = game.id || `game-${Date.now()}`;
    const item = { ...game, id };
    const newList = gamesList.some(g => g.id === id)
      ? gamesList.map(g => g.id === id ? item : g)
      : [...gamesList, item];

    setGamesList(newList);
    saveLocal('games', newList);

    try {
      await setDoc(doc(db, 'games', id), item, { merge: true });
    } catch {
      // Ignored
    }
    return item;
  };

  const deleteGame = async (id) => {
    const newList = gamesList.filter(g => g.id !== id);
    setGamesList(newList);
    saveLocal('games', newList);
    try {
      await deleteDoc(doc(db, 'games', id));
    } catch {
      // Ignored
    }
  };

  // News & Announcement CRUD
  const saveNewsItem = async (news, broadcastToDiscord = false) => {
    const id = news.id || `news-${Date.now()}`;
    const item = { 
      ...news, 
      id, 
      date: news.date || new Date().toISOString().split('T')[0],
      timestamp: news.timestamp || new Date().toISOString(),
      broadcastToDiscord 
    };
    const newList = newsList.some(n => n.id === id)
      ? newsList.map(n => n.id === id ? item : n)
      : [item, ...newsList];

    setNewsList(newList);
    saveLocal('news', newList);

    try {
      await setDoc(doc(db, 'announcements', id), item, { merge: true });
      if (broadcastToDiscord) {
        await addDoc(collection(db, 'discord_actions'), {
          type: 'BROADCAST_ANNOUNCEMENT',
          payload: {
            title: item.title,
            content: item.content || item.excerpt,
            author: item.author,
            imageUrl: item.imageUrl,
            targetChannelId: botSettings.announcementChannels?.[0] || null
          },
          status: 'PENDING',
          createdAt: serverTimestamp()
        });
      }
    } catch {
      // Ignored
    }
    return item;
  };

  const deleteNewsItem = async (id) => {
    const newList = newsList.filter(n => n.id !== id);
    setNewsList(newList);
    saveLocal('news', newList);
    try {
      await deleteDoc(doc(db, 'announcements', id));
    } catch {
      // Ignored
    }
  };

  const toggleNewsCarousel = async (id) => {
    const current = newsList.find(n => n.id === id);
    if (!current) return;
    await saveNewsItem({ ...current, isCarousel: !current.isCarousel });
  };

  // Bot Management & Action Dispatcher
  const updateBotConfig = async (newConfig) => {
    const merged = { ...botSettings, ...newConfig, lastUpdated: new Date().toISOString() };
    setBotSettings(merged);
    saveLocal('bot_settings', merged);
    try {
      await setDoc(doc(db, 'bot_settings', 'config'), merged, { merge: true });
      return true;
    } catch {
      return false;
    }
  };

  const sanitizeFirestorePayload = (obj) => {
    if (obj === null || obj === undefined) return null;
    if (Array.isArray(obj)) return obj.map(sanitizeFirestorePayload);
    if (typeof obj === 'object') {
      const cleaned = {};
      for (const [k, v] of Object.entries(obj)) {
        if (v !== undefined) {
          cleaned[k] = sanitizeFirestorePayload(v);
        }
      }
      return cleaned;
    }
    return obj;
  };

  const dispatchDiscordAction = async (actionType, payload = {}) => {
    const cleanPayload = sanitizeFirestorePayload(payload) || {};
    const actionRecord = {
      type: actionType,
      payload: cleanPayload,
      status: 'QUEUED',
      timestamp: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, 'discord_actions'), {
        ...actionRecord,
        createdAt: serverTimestamp()
      });
      return { success: true, message: "Aksi berhasil dikirimkan ke antrian Discord Bot!" };
    } catch (err) {
      console.error('[dispatchDiscordAction Error]:', err);
      return { success: false, message: `Gagal mengirim aksi ke antrian Discord Bot: ${err.message}` };
    }
  };

  const recordPromotion = async (promotion) => {
    const record = {
      id: `prm-${Date.now()}`,
      ...promotion,
      date: new Date().toISOString().split('T')[0]
    };
    const updatedPromotions = [record, ...(botSettings.promotionsLog || [])];
    await updateBotConfig({ promotionsLog: updatedPromotions });

    await dispatchDiscordAction('ANNOUNCE_PROMOTION', record);
    return record;
  };

  return (
    <CosmicDataContext.Provider
      value={{
        serverProfile,
        updateServerProfile,
        staffList,
        saveStaffMember,
        deleteStaffMember,
        discordMetrics,
        eventsList,
        saveEvent,
        deleteEvent,
        toggleEventCarousel,
        agendaList,
        saveAgendaItem,
        deleteAgendaItem,
        galleryList,
        saveGalleryItem,
        deleteGalleryItem,
        gamesList,
        saveGame,
        deleteGame,
        gameFeeds,
        analyticsDaily,
        memberActivity,
        newsList,
        saveNewsItem,
        deleteNewsItem,
        toggleNewsCarousel,
        botSettings,
        updateBotConfig,
        dispatchDiscordAction,
        recordPromotion,
        syncStatus
      }}
    >
      {children}
    </CosmicDataContext.Provider>
  );
}

// Custom hook to access cosmic data
// eslint-disable-next-line react-refresh/only-export-components
export function useCosmicData() {
  const context = useContext(CosmicDataContext);
  if (!context) {
    throw new Error('useCosmicData must be used within a CosmicDataProvider');
  }
  return context;
}
