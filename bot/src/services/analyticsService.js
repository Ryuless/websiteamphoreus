import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  increment
} from "firebase/firestore";
import { db } from "../firebase.js";

// In-memory active voice sessions: Map<userId, { userId, username, displayName, avatarUrl, guildId, channelId, channelName, joinedAt, lastFlushAt }>
const activeVoiceSessions = new Map();

// Voice channels excluded from tracking, accumulation, and display:
// custom voice, afk voice, and admin discussion
export const EXCLUDED_VOICE_CHANNEL_IDS = new Set([
  "1519285615890530317", // ╰🔊・⌞customㆍvoice⌝
  "1518986100108951583", // ┊🔇・⌞afkㆍvoice⌝
  "1518989716773408860"  // ╰🔒・⌞adminㆍdiscusion⌝
]);

export function isExcludedVoiceChannel(channelId, channelName = "", guildAfkChannelId = null) {
  if (guildAfkChannelId && channelId && String(channelId) === String(guildAfkChannelId)) {
    return true;
  }
  if (channelId && EXCLUDED_VOICE_CHANNEL_IDS.has(String(channelId))) {
    return true;
  }
  const idStr = String(channelId || "").toLowerCase().trim();
  if (idStr === "general" || idStr.includes("general")) return true;

  const normalized = String(channelName || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!normalized) return false;
  if (normalized === "general" || /\bgeneral\b/.test(normalized)) return true;
  if (normalized.includes("custom voice") || normalized.includes("customvoice")) return true;
  if (/\bafk\b/.test(normalized)) return true;
  if (/admin\s*discus+ion/.test(normalized)) return true;
  return false;
}

// Normalizes voice channel name into a stable Firestore map key (so same-name temporary rooms merge into 1)
export function normalizeVoiceChannelKey(channelName = "") {
  const safe = String(channelName || "")
    .trim()
    .toLowerCase()
    .replace(/[.\s/\\~*[\]]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return safe || "unknown_voice";
}

// Text categories excluded from chat analytics tracking & display
export const EXCLUDED_TEXT_CATEGORY_IDS = new Set([
  "1518987672800989315", // 🔒─── ⋆⋅ADMIN⋅⋆ ───🔒
  "1518974725421007051", // ⛩️─── ⋆⋅GATES⋅⋆ ───⛩️
  "1518988637520527471", // ⚠️─── ⋆⋅INTEGRITAS⋅⋆ ───⚠️
  "1519695718548377680"  // 🤝─── ⋆⋅PARTNERSHIP⋅⋆ ───🤝
]);

// Specific text channels excluded from chat analytics tracking & display
export const EXCLUDED_TEXT_CHANNEL_IDS = new Set([
  "1518985614106689537", // ╭⚙️・⌞voiceㆍsetup⌝
  "1518985825336037537", // ┊🎧・⌞musicㆍrequest⌝
  // Known channels under excluded categories
  "1518987999595991060", // ┊🔒・⌞adminㆍchat⌝
  "1518988135693025390", // ┊🔒・⌞adminㆍshared⌝
  "1520375707593871491", // ┊🔒・⌞adminㆍrules⌝
  "1528812132873932932", // ╭🔒・⌞adminㆍannounce⌝
  "1518989248538087535", // ┊🔒・⌞botㆍsetup⌝
  "1529040902469714051", // ╭🔒・⌞messageㆍlogs⌝
  "1529041122360295635", // ┊🔒・⌞activityㆍlogs⌝
  "1529041225699823797", // ╰🔒・⌞serverㆍlogs⌝
  "1518989007202160711", // ┊⛔・⌞keputusan⌝
  "1518988787630211293", // ╭⚠️・⌞laporan⌝
  "1518974725421007053", // ╭👋・⌞welcome⌝
  "1518977671718240276", // ╰👋・⌞goodbye⌝
  "1518975670858940466", // ┊📕・⌞rules⌝
  "1518977295266611230", // ┊📍・⌞roles⌝
  "1518977629359968399", // ┊💭・⌞feedback⌝
  "1518978522117312552", // ┊❗・⌞announcements⌝
  "1519697574561583204", // ╭📌・⌞infoㆍpartner⌝
  "1519697883815870474", // ┊⭐・⌞eventㆍpartner⌝
  "1519996302182584330"  // ┊💬・⌞chatㆍpartner⌝
]);

export function isExcludedTextChannel(channelId, channelName = "", parentId = null) {
  if (parentId && EXCLUDED_TEXT_CATEGORY_IDS.has(String(parentId))) {
    return true;
  }
  if (channelId && EXCLUDED_TEXT_CHANNEL_IDS.has(String(channelId))) {
    return true;
  }
  const normalized = String(channelName || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!normalized) return false;
  if (normalized.includes("voice setup") || normalized.includes("music request")) return true;
  if (/\badmin\b/.test(normalized) || /\bpartner\b/.test(normalized)) return true;
  return false;
}

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Normalizes Firestore documents that may contain legacy literal dotted field keys
 * (e.g. "hourlyMessages.12": 2) alongside real nested maps into clean nested objects.
 */
export function unflattenDoc(raw) {
  if (!raw || typeof raw !== "object") return {};
  const cloneObj = (obj) => {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return obj;
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (UNSAFE_KEYS.has(k)) continue;
      out[k] = v && typeof v === "object" && !Array.isArray(v) ? cloneObj(v) : v;
    }
    return out;
  };

  const result = {};
  const dottedEntries = [];

  for (const [key, value] of Object.entries(raw)) {
    if (UNSAFE_KEYS.has(key)) continue;
    if (key.includes(".")) {
      dottedEntries.push([key, value]);
    } else {
      result[key] = value && typeof value === "object" && !Array.isArray(value) ? cloneObj(value) : value;
    }
  }

  for (const [dottedKey, value] of dottedEntries) {
    const parts = dottedKey.split(".").filter((p) => p && !UNSAFE_KEYS.has(p));
    if (parts.length === 0) continue;
    let cursor = result;
    for (let i = 0; i < parts.length - 1; i++) {
      const seg = parts[i];
      if (!cursor[seg] || typeof cursor[seg] !== "object" || Array.isArray(cursor[seg])) {
        cursor[seg] = {};
      }
      cursor = cursor[seg];
    }
    const leaf = parts[parts.length - 1];
    if (typeof value === "number" && typeof cursor[leaf] === "number") {
      cursor[leaf] += value;
    } else if (cursor[leaf] === undefined) {
      cursor[leaf] = value;
    }
  }

  return result;
}

/**
 * Returns current WIB (UTC+7) date key "YYYY-MM-DD" and hour key "HH".
 */
export function getWibDateParts(date = new Date()) {
  const wibMs = date.getTime() + 7 * 60 * 60 * 1000;
  const wib = new Date(wibMs);
  const yyyy = wib.getUTCFullYear();
  const mm = String(wib.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(wib.getUTCDate()).padStart(2, "0");
  const hh = String(wib.getUTCHours()).padStart(2, "0");
  return {
    dateKey: `${yyyy}-${mm}-${dd}`,
    hourKey: hh
  };
}

/**
 * Returns array of last N WIB date keys (newest last).
 */
export function getLastNDates(days) {
  const keys = [];
  const now = Date.now();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000);
    keys.push(getWibDateParts(d).dateKey);
  }
  return keys;
}

/**
 * Formats seconds into readable Indonesian duration (e.g. "12j 34m 05d").
 */
export function formatDuration(totalSeconds = 0) {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const seconds = secs % 60;
  if (hours > 0) return `${hours}j ${minutes}m ${seconds}d`;
  if (minutes > 0) return `${minutes}m ${seconds}d`;
  return `${seconds}d`;
}

/**
 * Records a text message for Server Insights & Member Chat Activity.
 */
export async function recordChatMessage(message) {
  if (!message || message.author?.bot || !message.guild) return;

  const channelId = message.channelId;
  const channelName = message.channel?.name || "unknown-channel";
  // Resolve category ID (for threads, use parent channel's parentId)
  const categoryId =
    message.channel?.isThread?.()
      ? message.channel?.parent?.parentId || null
      : message.channel?.parentId || null;

  // Skip excluded text categories and excluded text channels completely
  if (isExcludedTextChannel(channelId, channelName, categoryId)) return;

  const { dateKey, hourKey } = getWibDateParts(message.createdAt || new Date());
  const userId = message.author.id;
  const displayName = message.member?.displayName || message.author.globalName || message.author.username;
  const avatarUrl = message.author.displayAvatarURL({ extension: "png", size: 256 });

  try {
    // 1. Update daily server analytics bucket (nested objects for setDoc merge)
    const dailyRef = doc(db, "analytics_daily", dateKey);
    await setDoc(
      dailyRef,
      {
        date: dateKey,
        guildId: message.guild.id,
        messagesCount: increment(1),
        hourlyMessages: {
          [hourKey]: increment(1)
        },
        channelMessages: {
          [channelId]: {
            name: channelName,
            count: increment(1)
          }
        },
        activeChatUsers: {
          [userId]: true
        },
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );

    // 2. Update member activity document (nested objects for setDoc merge)
    const memberRef = doc(db, "member_activity", userId);
    const joinedAt = message.member?.joinedAt ? message.member.joinedAt.toISOString() : null;
    const accountCreatedAt = message.author?.createdAt ? message.author.createdAt.toISOString() : null;
    await setDoc(
      memberRef,
      {
        userId,
        guildId: message.guild.id,
        username: message.author.username,
        displayName,
        avatarUrl,
        ...(joinedAt ? { joinedAt } : {}),
        ...(accountCreatedAt ? { accountCreatedAt } : {}),
        totalMessages: increment(1),
        dailyMessages: {
          [dateKey]: increment(1)
        },
        chatByChannel: {
          [channelId]: {
            name: channelName,
            count: increment(1)
          }
        },
        lastChatAt: new Date().toISOString(),
        lastChatChannel: channelName,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  } catch (err) {
    console.warn("[Analytics] Chat record note:", err.message);
  }
}

/**
 * Records member join event in daily insights.
 */
export async function recordMemberJoin(member) {
  if (!member || member.user?.bot || !member.guild) return;
  const { dateKey } = getWibDateParts();
  try {
    await setDoc(
      doc(db, "analytics_daily", dateKey),
      {
        date: dateKey,
        guildId: member.guild.id,
        joins: increment(1),
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  } catch (err) {
    console.warn("[Analytics] Join record note:", err.message);
  }
}

/**
 * Records member leave event in daily insights.
 */
export async function recordMemberLeave(member) {
  if (!member || member.user?.bot || !member.guild) return;
  const { dateKey } = getWibDateParts();
  try {
    await setDoc(
      doc(db, "analytics_daily", dateKey),
      {
        date: dateKey,
        guildId: member.guild.id,
        leaves: increment(1),
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  } catch (err) {
    console.warn("[Analytics] Leave record note:", err.message);
  }
}

/**
 * Flushes accumulated voice seconds for an active voice session to Firestore.
 */
async function flushVoiceSession(session, { countSession = false, leaving = false } = {}) {
  const now = Date.now();
  const elapsedSec = Math.floor((now - session.lastFlushAt) / 1000);
  if (elapsedSec <= 0 && !countSession && !leaving) return;

  session.lastFlushAt = now;
  const { dateKey, hourKey } = getWibDateParts(new Date(now));

  try {
    // Group voice channels by normalized channel name so temporary same-name rooms merge into 1 entry
    const voiceKey = normalizeVoiceChannelKey(session.channelName);

    // 1. Daily server voice stats (total + hourly + per voice channel merged by name)
    const vcEntry = {
      name: session.channelName,
      lastActiveAt: new Date(now).toISOString()
    };
    if (elapsedSec > 0) vcEntry.seconds = increment(elapsedSec);
    if (countSession) vcEntry.sessions = increment(1);

    const dailyPayload = {
      date: dateKey,
      guildId: session.guildId,
      voiceByChannel: {
        [voiceKey]: vcEntry
      },
      activeVoiceUsers: {
        [session.userId]: true
      },
      updatedAt: new Date().toISOString()
    };

    if (elapsedSec > 0) {
      dailyPayload.voiceSecondsTotal = increment(elapsedSec);
      dailyPayload.hourlyVoiceSeconds = {
        [hourKey]: increment(elapsedSec)
      };
    }
    if (countSession) {
      dailyPayload.voiceSessions = increment(1);
    }

    await setDoc(doc(db, "analytics_daily", dateKey), dailyPayload, { merge: true });

    // 2. Member voice activity stats + live joined voice channel status
    const memberVcEntry = {
      name: session.channelName,
      lastActiveAt: new Date(now).toISOString()
    };
    if (elapsedSec > 0) memberVcEntry.seconds = increment(elapsedSec);

    const memberPayload = {
      userId: session.userId,
      guildId: session.guildId,
      username: session.username,
      displayName: session.displayName,
      avatarUrl: session.avatarUrl,
      voiceByChannel: {
        [voiceKey]: memberVcEntry
      },
      inVoiceNow: !leaving,
      currentVoiceChannel: leaving ? null : session.channelName,
      currentVoiceChannelId: leaving ? null : session.channelId,
      voiceMuted: leaving ? false : Boolean(session.voiceMuted),
      voiceDeafened: leaving ? false : Boolean(session.voiceDeafened),
      voiceStreaming: leaving ? false : Boolean(session.voiceStreaming),
      voiceVideo: leaving ? false : Boolean(session.voiceVideo),
      lastVoiceAt: new Date(now).toISOString(),
      lastVoiceChannel: session.channelName,
      updatedAt: new Date(now).toISOString()
    };

    if (elapsedSec > 0) {
      memberPayload.totalVoiceSeconds = increment(elapsedSec);
      memberPayload.dailyVoiceSeconds = {
        [dateKey]: increment(elapsedSec)
      };
    }
    if (countSession) {
      memberPayload.voiceSessions = increment(1);
      memberPayload.voiceJoinedAt = new Date(now).toISOString();
    }

    await setDoc(doc(db, "member_activity", session.userId), memberPayload, { merge: true });
  } catch (err) {
    console.warn("[Analytics] Voice flush note:", err.message);
  }
}

/**
 * Handles voiceStateUpdate events (join, switch, leave voice channels).
 */
export async function handleVoiceStateUpdate(oldState, newState) {
  const member = newState.member || oldState.member;
  if (!member || member.user?.bot) return;

  const userId = member.id;
  const oldChannel = oldState.channel;
  const newChannel = newState.channel;

  // Update live mute/deaf/stream/cam flags when staying in the same valid voice channel
  if (oldChannel?.id === newChannel?.id) {
    if (
      newChannel &&
      !isExcludedVoiceChannel(newChannel.id, newChannel.name, newState.guild?.afkChannelId)
    ) {
      const voiceMuted = Boolean(newState.selfMute || newState.serverMute);
      const voiceDeafened = Boolean(newState.selfDeaf || newState.serverDeaf);
      const voiceStreaming = Boolean(newState.streaming);
      const voiceVideo = Boolean(newState.selfVideo);

      const live = activeVoiceSessions.get(userId);
      if (live) {
        live.voiceMuted = voiceMuted;
        live.voiceDeafened = voiceDeafened;
        live.voiceStreaming = voiceStreaming;
        live.voiceVideo = voiceVideo;
      }

      await setDoc(
        doc(db, "member_activity", userId),
        {
          voiceMuted,
          voiceDeafened,
          voiceStreaming,
          voiceVideo,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      ).catch(() => {});
    }
    return;
  }

  const isJoiningValidVoice = Boolean(
    newChannel && !isExcludedVoiceChannel(newChannel.id, newChannel.name, newState.guild?.afkChannelId)
  );

  // Flush & close previous session if leaving or switching
  const existing = activeVoiceSessions.get(userId);
  if (existing) {
    await flushVoiceSession(existing, { countSession: false, leaving: !isJoiningValidVoice });
    activeVoiceSessions.delete(userId);
  } else if (oldChannel && !isJoiningValidVoice) {
    // Ensure stale inVoiceNow flag is cleared even if bot restarted mid-session
    await setDoc(
      doc(db, "member_activity", userId),
      {
        inVoiceNow: false,
        currentVoiceChannel: null,
        currentVoiceChannelId: null,
        voiceMuted: false,
        voiceDeafened: false,
        voiceStreaming: false,
        voiceVideo: false,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    ).catch(() => {});
  }

  // Start new session if joined a voice channel (excluding excluded/AFK channels)
  if (isJoiningValidVoice) {
    const now = Date.now();
    const session = {
      userId,
      username: member.user.username,
      displayName: member.displayName || member.user.globalName || member.user.username,
      avatarUrl: member.user.displayAvatarURL({ extension: "png", size: 256 }),
      guildId: newState.guild.id,
      channelId: newChannel.id,
      channelName: newChannel.name,
      voiceMuted: Boolean(newState.selfMute || newState.serverMute),
      voiceDeafened: Boolean(newState.selfDeaf || newState.serverDeaf),
      voiceStreaming: Boolean(newState.streaming),
      voiceVideo: Boolean(newState.selfVideo),
      joinedAt: now,
      lastFlushAt: now
    };
    activeVoiceSessions.set(userId, session);
    // Record session start & live voice channel immediately
    await flushVoiceSession(session, { countSession: true, leaving: false });
  }
}

/**
 * Initializes tracking for members already connected to voice channels when bot starts,
 * and runs a periodic 2-minute flush so long voice sessions update charts in realtime.
 */
export function startVoiceAnalyticsTracker(client) {
  const liveUserIds = new Set();

  for (const guild of client.guilds.cache.values()) {
    guild.voiceStates.cache.forEach((vs) => {
      if (!vs.channel || vs.member?.user?.bot) return;
      if (isExcludedVoiceChannel(vs.channel.id, vs.channel.name, guild.afkChannelId)) return;
      const now = Date.now();
      const session = {
        userId: vs.id,
        username: vs.member.user.username,
        displayName: vs.member.displayName || vs.member.user.globalName || vs.member.user.username,
        avatarUrl: vs.member.user.displayAvatarURL({ extension: "png", size: 256 }),
        guildId: guild.id,
        channelId: vs.channel.id,
        channelName: vs.channel.name,
        voiceMuted: Boolean(vs.selfMute || vs.serverMute),
        voiceDeafened: Boolean(vs.selfDeaf || vs.serverDeaf),
        voiceStreaming: Boolean(vs.streaming),
        voiceVideo: Boolean(vs.selfVideo),
        joinedAt: now,
        lastFlushAt: now
      };
      activeVoiceSessions.set(vs.id, session);
      liveUserIds.add(vs.id);
      // Immediately reflect live VC presence in Firestore
      setDoc(
        doc(db, "member_activity", vs.id),
        {
          userId: vs.id,
          guildId: guild.id,
          username: session.username,
          displayName: session.displayName,
          avatarUrl: session.avatarUrl,
          inVoiceNow: true,
          currentVoiceChannel: vs.channel.name,
          currentVoiceChannelId: vs.channel.id,
          voiceMuted: session.voiceMuted,
          voiceDeafened: session.voiceDeafened,
          voiceStreaming: session.voiceStreaming,
          voiceVideo: session.voiceVideo,
          updatedAt: new Date(now).toISOString()
        },
        { merge: true }
      ).catch(() => {});
    });
  }

  console.log(`[Analytics] Voice tracker initialized (${activeVoiceSessions.size} active voice session(s)).`);

  // Run initial voice reconciliation
  reconcileLiveVoiceSessions(client).catch(() => {});

  // Flush active voice sessions and auto-reconcile ghost sessions every 2 minutes
  setInterval(async () => {
    await reconcileLiveVoiceSessions(client);
  }, 2 * 60 * 1000);
}

/**
 * Scans live Discord voice states and reconciles both in-memory sessions and Firestore records.
 * Clears any orphan or ghost sessions where inVoiceNow is stuck.
 */
export async function reconcileLiveVoiceSessions(client) {
  try {
    const liveUserMap = new Map();

    for (const guild of client.guilds.cache.values()) {
      guild.voiceStates.cache.forEach((vs) => {
        if (!vs.channel || vs.member?.user?.bot) return;
        if (isExcludedVoiceChannel(vs.channel.id, vs.channel.name, guild.afkChannelId)) return;
        liveUserMap.set(vs.id, {
          userId: vs.id,
          guildId: guild.id,
          channelId: vs.channel.id,
          channelName: vs.channel.name,
          voiceMuted: Boolean(vs.selfMute || vs.serverMute),
          voiceDeafened: Boolean(vs.selfDeaf || vs.serverDeaf),
          voiceStreaming: Boolean(vs.streaming),
          voiceVideo: Boolean(vs.selfVideo)
        });
      });
    }

    // 1. Flush & update or close in-memory activeVoiceSessions
    for (const [userId, session] of activeVoiceSessions.entries()) {
      const live = liveUserMap.get(userId);
      if (!live || live.channelId !== session.channelId) {
        console.log(`[Analytics] Auto-closing orphan in-memory voice session for user ${userId} (${session.displayName})`);
        await flushVoiceSession(session, { countSession: false, leaving: true });
        activeVoiceSessions.delete(userId);
      } else {
        session.voiceMuted = live.voiceMuted;
        session.voiceDeafened = live.voiceDeafened;
        session.voiceStreaming = live.voiceStreaming;
        session.voiceVideo = live.voiceVideo;
        await flushVoiceSession(session, { countSession: false, leaving: false });
      }
    }

    // 2. Clear any stale inVoiceNow flags in Firestore for users no longer in any Discord voice channel
    const snap = await getDocs(collection(db, "member_activity"));
    for (const d of snap.docs) {
      const data = d.data();
      if (data.inVoiceNow && !liveUserMap.has(d.id)) {
        console.log(`[Analytics] Cleared stuck ghost inVoiceNow record for user ${d.id} (${data.displayName || data.username})`);
        await setDoc(
          doc(db, "member_activity", d.id),
          {
            inVoiceNow: false,
            currentVoiceChannel: null,
            currentVoiceChannelId: null,
            voiceMuted: false,
            voiceDeafened: false,
            voiceStreaming: false,
            voiceVideo: false,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        ).catch(() => {});
      }

      // Reset voice duration for members marked for voice restart until they join voice again
      if (d.id === "1240179864313532488" && !liveUserMap.has(d.id) && (Number(data.totalVoiceSeconds || 0) > 0 || Number(data.voiceSessions || 0) > 0)) {
        console.log(`[Analytics] Resetting voice duration stats for user ${d.id} (${data.displayName || data.username})`);
        await setDoc(
          doc(db, "member_activity", d.id),
          {
            totalVoiceSeconds: 0,
            dailyVoiceSeconds: {},
            voiceSessions: 0,
            voiceByChannel: {},
            lastVoiceAt: null,
            currentVoiceChannel: null,
            currentVoiceChannelId: null,
            inVoiceNow: false,
            voiceJoinedAt: null,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        ).catch(() => {});
      }
    }
  } catch (err) {
    console.warn("[Analytics] Voice reconciliation note:", err.message);
  }
}

/**
 * Aggregates server insights for 'daily' (1 day), 'weekly' (7 days), or 'monthly' (30 days).
 */
export async function getServerInsights(period = "daily") {
  const daysCount = period === "monthly" ? 30 : period === "weekly" ? 7 : 1;
  const dateKeys = getLastNDates(daysCount);
  const keySet = new Set(dateKeys);

  // Flush any live voice sessions first so numbers are 100% up-to-the-second
  for (const session of activeVoiceSessions.values()) {
    await flushVoiceSession(session, { countSession: false });
  }

  const snap = await getDocs(collection(db, "analytics_daily"));

  let totalMessages = 0;
  let totalJoins = 0;
  let totalLeaves = 0;
  let totalVoiceSeconds = 0;
  let totalVoiceSessions = 0;

  const uniqueChatUsers = new Set();
  const uniqueVoiceUsers = new Set();
  const textChannelTotals = new Map();
  const voiceChannelTotals = new Map();
  const hourlyTotals = {};

  snap.docs.forEach((d) => {
    const data = unflattenDoc(d.data());
    if (!keySet.has(d.id)) return;

    totalMessages += Number(data.messagesCount || 0);
    totalJoins += Number(data.joins || 0);
    totalLeaves += Number(data.leaves || 0);
    totalVoiceSeconds += Number(data.voiceSecondsTotal || 0);
    totalVoiceSessions += Number(data.voiceSessions || 0);

    if (data.activeChatUsers) {
      Object.keys(data.activeChatUsers).forEach((uid) => uniqueChatUsers.add(uid));
    }
    if (data.activeVoiceUsers) {
      Object.keys(data.activeVoiceUsers).forEach((uid) => uniqueVoiceUsers.add(uid));
    }

    if (data.channelMessages) {
      Object.entries(data.channelMessages).forEach(([cid, info]) => {
        if (!info || typeof info !== "object") return;
        if (isExcludedTextChannel(cid, info.name)) return;
        const prev = textChannelTotals.get(cid) || { id: cid, name: info.name || cid, count: 0 };
        prev.count += Number(info.count || 0);
        if (info.name) prev.name = info.name;
        textChannelTotals.set(cid, prev);
      });
    }

    if (data.voiceByChannel) {
      Object.entries(data.voiceByChannel).forEach(([cid, info]) => {
        if (!info || typeof info !== "object") return;
        if (isExcludedVoiceChannel(cid, info.name)) return;
        const vcName = info.name || cid;
        const mergeKey = normalizeVoiceChannelKey(vcName);
        const prev = voiceChannelTotals.get(mergeKey) || { id: mergeKey, name: vcName, seconds: 0, sessions: 0 };
        prev.seconds += Number(info.seconds || 0);
        prev.sessions += Number(info.sessions || 0);
        if (info.name) prev.name = info.name;
        voiceChannelTotals.set(mergeKey, prev);
      });
    }

    if (data.hourlyMessages) {
      Object.entries(data.hourlyMessages).forEach(([hr, cnt]) => {
        hourlyTotals[hr] = (hourlyTotals[hr] || 0) + Number(cnt || 0);
      });
    }
  });

  const topTextChannels = Array.from(textChannelTotals.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const voiceChannelsBreakdown = Array.from(voiceChannelTotals.values())
    .sort((a, b) => b.seconds - a.seconds);

  let peakHour = null;
  let peakHourCount = 0;
  Object.entries(hourlyTotals).forEach(([hr, cnt]) => {
    if (cnt > peakHourCount) {
      peakHourCount = cnt;
      peakHour = `${hr}:00 WIB`;
    }
  });

  return {
    period,
    daysCount,
    dateRange: `${dateKeys[0]} s/d ${dateKeys[dateKeys.length - 1]}`,
    totalMessages,
    avgMessagesPerDay: Math.round(totalMessages / daysCount),
    totalJoins,
    totalLeaves,
    netGrowth: totalJoins - totalLeaves,
    totalVoiceSeconds,
    totalVoiceSessions,
    activeVoiceNow: activeVoiceSessions.size,
    uniqueChatUsersCount: uniqueChatUsers.size,
    uniqueVoiceUsersCount: uniqueVoiceUsers.size,
    topTextChannels,
    voiceChannelsBreakdown,
    peakHour,
    peakHourCount
  };
}

/**
 * Returns detailed leaderboards for Most Chat Active & Most Voice Active members.
 */
export async function getActivityLeaderboards(period = "all", limit = 10) {
  // Flush live voice sessions first
  for (const session of activeVoiceSessions.values()) {
    await flushVoiceSession(session, { countSession: false });
  }

  const daysCount = period === "daily" ? 1 : period === "weekly" ? 7 : period === "monthly" ? 30 : null;
  const keySet = daysCount ? new Set(getLastNDates(daysCount)) : null;

  const snap = await getDocs(collection(db, "member_activity"));
  const members = snap.docs.map((d) => {
    const data = unflattenDoc(d.data());

    let periodMessages = Number(data.totalMessages || 0);
    let periodVoiceSeconds = Number(data.totalVoiceSeconds || 0);

    if (keySet) {
      periodMessages = 0;
      if (data.dailyMessages) {
        Object.entries(data.dailyMessages).forEach(([k, v]) => {
          if (keySet.has(k)) periodMessages += Number(v || 0);
        });
      }
      periodVoiceSeconds = 0;
      if (data.dailyVoiceSeconds) {
        Object.entries(data.dailyVoiceSeconds).forEach(([k, v]) => {
          if (keySet.has(k)) periodVoiceSeconds += Number(v || 0);
        });
      }
    }

    // Favorite text channel (excluding ignored text channels)
    let favTextChannel =
      data.lastChatChannel && !isExcludedTextChannel(null, data.lastChatChannel)
        ? data.lastChatChannel
        : "-";
    let maxText = 0;
    if (data.chatByChannel) {
      Object.entries(data.chatByChannel).forEach(([cid, ch]) => {
        if (!ch || typeof ch !== "object") return;
        if (isExcludedTextChannel(cid, ch.name)) return;
        if ((ch.count || 0) > maxText) {
          maxText = ch.count;
          favTextChannel = ch.name || favTextChannel;
        }
      });
    }

    // Favorite voice channel (merged by channel name, excluding ignored channels)
    let favVoiceChannel =
      data.lastVoiceChannel && !isExcludedVoiceChannel(null, data.lastVoiceChannel)
        ? data.lastVoiceChannel
        : "-";
    let maxVoice = 0;
    if (data.voiceByChannel) {
      const mergedMemberVc = new Map();
      Object.entries(data.voiceByChannel).forEach(([cid, ch]) => {
        if (!ch || typeof ch !== "object") return;
        if (isExcludedVoiceChannel(cid, ch.name)) return;
        const name = ch.name || cid;
        const key = normalizeVoiceChannelKey(name);
        const prev = mergedMemberVc.get(key) || { name, seconds: 0 };
        prev.seconds += Number(ch.seconds || 0);
        mergedMemberVc.set(key, prev);
      });
      mergedMemberVc.forEach((vc) => {
        if (vc.seconds > maxVoice) {
          maxVoice = vc.seconds;
          favVoiceChannel = vc.name || favVoiceChannel;
        }
      });
    }

    const liveSession = activeVoiceSessions.get(d.id);
    const storedValidVoice =
      data.inVoiceNow &&
      data.currentVoiceChannel &&
      !isExcludedVoiceChannel(data.currentVoiceChannelId, data.currentVoiceChannel);
    const inVoiceNow = Boolean(liveSession || storedValidVoice);
    const currentVoiceChannel = liveSession?.channelName || (storedValidVoice ? data.currentVoiceChannel : null);
    const combinedScore = periodMessages + Math.floor(periodVoiceSeconds / 60) * 2;

    return {
      userId: d.id,
      username: data.username || d.id,
      displayName: data.displayName || data.username || d.id,
      avatarUrl: data.avatarUrl || "",
      periodMessages,
      totalMessages: Number(data.totalMessages || 0),
      periodVoiceSeconds,
      totalVoiceSeconds: Number(data.totalVoiceSeconds || 0),
      combinedScore,
      voiceSessions: Number(data.voiceSessions || 0),
      favTextChannel,
      favVoiceChannel,
      inVoiceNow,
      currentVoiceChannel,
      lastChatAt: data.lastChatAt || null,
      lastVoiceAt: data.lastVoiceAt || null
    };
  });

  const rankedCombined = [...members]
    .filter((m) => m.combinedScore > 0)
    .sort((a, b) => b.combinedScore - a.combinedScore);

  const rankedChat = [...members]
    .filter((m) => m.periodMessages > 0)
    .sort((a, b) => b.periodMessages - a.periodMessages);

  const rankedVoice = [...members]
    .filter((m) => m.periodVoiceSeconds > 0)
    .sort((a, b) => b.periodVoiceSeconds - a.periodVoiceSeconds);

  return {
    period,
    topCombined: rankedCombined.slice(0, limit),
    topChat: rankedChat.slice(0, limit),
    topVoice: rankedVoice.slice(0, limit),
    rankedCombined,
    rankedChat,
    rankedVoice,
    totalTrackedMembers: members.length
  };
}

/**
 * Fetches activity record for a single member (for /activity and /profile).
 */
export async function getMemberActivity(userId) {
  const active = activeVoiceSessions.get(userId);
  if (active) {
    await flushVoiceSession(active, { countSession: false });
  }

  const snap = await getDoc(doc(db, "member_activity", userId));
  if (!snap.exists()) {
    return {
      totalMessages: 0,
      weeklyMessages: 0,
      monthlyMessages: 0,
      totalVoiceSeconds: 0,
      weeklyVoiceSeconds: 0,
      monthlyVoiceSeconds: 0,
      voiceSessions: 0,
      favTextChannel: "-",
      favVoiceChannel: "-",
      inVoiceNow: Boolean(active),
      lastChatAt: null,
      lastVoiceAt: null
    };
  }

  const data = unflattenDoc(snap.data());
  const weekSet = new Set(getLastNDates(7));
  const monthSet = new Set(getLastNDates(30));

  let weeklyMessages = 0;
  let monthlyMessages = 0;
  if (data.dailyMessages) {
    Object.entries(data.dailyMessages).forEach(([k, v]) => {
      const n = Number(v || 0);
      if (weekSet.has(k)) weeklyMessages += n;
      if (monthSet.has(k)) monthlyMessages += n;
    });
  }

  let weeklyVoiceSeconds = 0;
  let monthlyVoiceSeconds = 0;
  if (data.dailyVoiceSeconds) {
    Object.entries(data.dailyVoiceSeconds).forEach(([k, v]) => {
      const n = Number(v || 0);
      if (weekSet.has(k)) weeklyVoiceSeconds += n;
      if (monthSet.has(k)) monthlyVoiceSeconds += n;
    });
  }

  let favTextChannel =
    data.lastChatChannel && !isExcludedTextChannel(null, data.lastChatChannel)
      ? data.lastChatChannel
      : "-";
  let maxText = 0;
  if (data.chatByChannel) {
    Object.entries(data.chatByChannel).forEach(([cid, ch]) => {
      if (!ch || typeof ch !== "object") return;
      if (isExcludedTextChannel(cid, ch.name)) return;
      if ((ch.count || 0) > maxText) {
        maxText = ch.count;
        favTextChannel = ch.name || favTextChannel;
      }
    });
  }

  let favVoiceChannel =
    data.lastVoiceChannel && !isExcludedVoiceChannel(null, data.lastVoiceChannel)
      ? data.lastVoiceChannel
      : "-";
  let maxVoice = 0;
  if (data.voiceByChannel) {
    const mergedMemberVc = new Map();
    Object.entries(data.voiceByChannel).forEach(([cid, ch]) => {
      if (!ch || typeof ch !== "object") return;
      if (isExcludedVoiceChannel(cid, ch.name)) return;
      const name = ch.name || cid;
      const key = normalizeVoiceChannelKey(name);
      const prev = mergedMemberVc.get(key) || { name, seconds: 0 };
      prev.seconds += Number(ch.seconds || 0);
      mergedMemberVc.set(key, prev);
    });
    mergedMemberVc.forEach((vc) => {
      if (vc.seconds > maxVoice) {
        maxVoice = vc.seconds;
        favVoiceChannel = vc.name || favVoiceChannel;
      }
    });
  }

  return {
    totalMessages: Number(data.totalMessages || 0),
    weeklyMessages,
    monthlyMessages,
    totalVoiceSeconds: Number(data.totalVoiceSeconds || 0),
    weeklyVoiceSeconds,
    monthlyVoiceSeconds,
    voiceSessions: Number(data.voiceSessions || 0),
    favTextChannel,
    favVoiceChannel,
    inVoiceNow: Boolean(active),
    lastChatAt: data.lastChatAt || null,
    lastVoiceAt: data.lastVoiceAt || null
  };
}
