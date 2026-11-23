import { collection, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase.js";

export const MAX_FEED_AGE_DAYS = 30;
const RETENTION_30_DAYS_MS = MAX_FEED_AGE_DAYS * 24 * 60 * 60 * 1000;

function getDateKeyNDaysAgo(days) {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toISOString().split("T")[0];
}

/**
 * 1. Purges all leftover documents in `discord_login_sessions`.
 * Login codes are zero-stored in Firebase now.
 */
export async function purgeAllLoginSessions() {
  try {
    const snap = await getDocs(collection(db, "discord_login_sessions"));
    if (snap.empty) return 0;
    let count = 0;
    for (const d of snap.docs) {
      await deleteDoc(doc(db, "discord_login_sessions", d.id)).catch(() => {});
      count++;
    }
    if (count > 0) {
      console.log(`[Retention] Purged ${count} leftover document(s) from discord_login_sessions.`);
    }
    return count;
  } catch (err) {
    console.warn("[Retention Note] Login sessions purge:", err.message);
    return 0;
  }
}

/**
 * 2. Purges stale/completed/failed documents in `discord_actions`.
 */
export async function purgeStaleActions() {
  try {
    const snap = await getDocs(collection(db, "discord_actions"));
    if (snap.empty) return 0;
    let count = 0;
    const oneHourAgo = Date.now() - 60 * 60 * 1000;

    for (const d of snap.docs) {
      const data = d.data();
      const createdAt = new Date(data.createdAt || data.timestamp || 0).getTime();
      const isOld = !isNaN(createdAt) && createdAt < oneHourAgo;
      const isDone = data.status === "COMPLETED" || data.status === "FAILED";

      if (isDone || isOld) {
        await deleteDoc(doc(db, "discord_actions", d.id)).catch(() => {});
        count++;
      }
    }
    if (count > 0) {
      console.log(`[Retention] Purged ${count} action document(s) from discord_actions.`);
    }
    return count;
  } catch (err) {
    console.warn("[Retention Note] Discord actions purge:", err.message);
    return 0;
  }
}

/**
 * 3. Purges daily analytics documents older than 30 days from `analytics_daily`.
 */
export async function purgeStaleDailyAnalytics() {
  try {
    const snap = await getDocs(collection(db, "analytics_daily"));
    if (snap.empty) return 0;

    const cutoffDateKey = getDateKeyNDaysAgo(MAX_FEED_AGE_DAYS);
    let count = 0;

    for (const d of snap.docs) {
      const dateKey = d.id; // YYYY-MM-DD
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && dateKey < cutoffDateKey) {
        await deleteDoc(doc(db, "analytics_daily", d.id)).catch(() => {});
        count++;
      }
    }
    if (count > 0) {
      console.log(`[Retention] Purged ${count} daily analytics document(s) older than 30 days (< ${cutoffDateKey}).`);
    }
    return count;
  } catch (err) {
    console.warn("[Retention Note] Daily analytics purge:", err.message);
    return 0;
  }
}

/**
 * 4. Compacts `member_activity` documents by stripping date entries older than 30 days.
 */
export async function compactMemberActivity() {
  try {
    const snap = await getDocs(collection(db, "member_activity"));
    if (snap.empty) return 0;

    const cutoffDateKey = getDateKeyNDaysAgo(MAX_FEED_AGE_DAYS);
    let updatedDocs = 0;

    for (const d of snap.docs) {
      const data = d.data();
      let hasChanges = false;
      const updates = {};

      if (data.dailyMessages && typeof data.dailyMessages === "object") {
        const cleanedDailyMessages = {};
        for (const [date, val] of Object.entries(data.dailyMessages)) {
          if (date >= cutoffDateKey) {
            cleanedDailyMessages[date] = val;
          } else {
            hasChanges = true;
          }
        }
        if (hasChanges) {
          updates.dailyMessages = cleanedDailyMessages;
        }
      }

      if (data.dailyVoiceSeconds && typeof data.dailyVoiceSeconds === "object") {
        const cleanedDailyVoice = {};
        for (const [date, val] of Object.entries(data.dailyVoiceSeconds)) {
          if (date >= cutoffDateKey) {
            cleanedDailyVoice[date] = val;
          } else {
            hasChanges = true;
          }
        }
        if (hasChanges) {
          updates.dailyVoiceSeconds = cleanedDailyVoice;
        }
      }

      // Auto-clear stuck ghost inVoiceNow flag if no heartbeat for > 30 minutes
      if (data.inVoiceNow) {
        const lastVoiceIso = data.lastVoiceAt || data.updatedAt || data.voiceJoinedAt;
        const lastVoiceMs = lastVoiceIso ? Date.parse(lastVoiceIso) : NaN;
        const thirtyMinsAgo = Date.now() - 30 * 60 * 1000;
        if (isNaN(lastVoiceMs) || lastVoiceMs < thirtyMinsAgo) {
          updates.inVoiceNow = false;
          updates.currentVoiceChannel = null;
          updates.currentVoiceChannelId = null;
          updates.voiceMuted = false;
          updates.voiceDeafened = false;
          updates.voiceStreaming = false;
          updates.voiceVideo = false;
          hasChanges = true;
        }
      }

      if (hasChanges) {
        await updateDoc(doc(db, "member_activity", d.id), updates).catch(() => {});
        updatedDocs++;
      }
    }

    if (updatedDocs > 0) {
      console.log(`[Retention] Compacted ${updatedDocs} member_activity document(s) (pruned stats > 30hr).`);
    }
    return updatedDocs;
  } catch (err) {
    console.warn("[Retention Note] Member activity compact:", err.message);
    return 0;
  }
}

/**
 * 5. Purges announcements older than 30 days from `announcements`.
 */
export async function purgeStaleAnnouncements() {
  try {
    const snap = await getDocs(collection(db, "announcements"));
    if (snap.empty) return 0;

    const cutoff = Date.now() - RETENTION_30_DAYS_MS;
    let count = 0;

    for (const d of snap.docs) {
      const data = d.data();
      let ts = NaN;
      if (data.timestamp) ts = new Date(data.timestamp).getTime();
      if (isNaN(ts) && data.createdAt) {
        if (typeof data.createdAt === 'object' && typeof data.createdAt.seconds === 'number') {
          ts = data.createdAt.seconds * 1000;
        } else {
          ts = new Date(data.createdAt).getTime();
        }
      }
      if (isNaN(ts) && data.date) ts = new Date(data.date).getTime();

      // If announcement timestamp is older than 30 days or invalid, purge it from Firestore
      if (isNaN(ts) || ts < cutoff) {
        await deleteDoc(doc(db, "announcements", d.id)).catch(() => {});
        count++;
      }
    }
    if (count > 0) {
      console.log(`[Retention] Purged ${count} announcement(s) older than 30 days.`);
    }
    return count;
  } catch (err) {
    console.warn("[Retention Note] Announcements purge:", err.message);
    return 0;
  }
}

/**
 * Unified maintenance task: runs all retention and purge operations across Firestore.
 */
export async function runGlobalDataRetentionMaintenance() {
  console.log(`[Retention] Running automated 30-day data retention & Firestore auto-cleanup...`);
  const results = {
    loginSessionsPurged: await purgeAllLoginSessions(),
    actionsPurged: await purgeStaleActions(),
    dailyAnalyticsPurged: await purgeStaleDailyAnalytics(),
    announcementsPurged: await purgeStaleAnnouncements(),
    membersCompacted: await compactMemberActivity()
  };
  console.log(`[Retention] Maintenance complete. Summary:`, results);
  return results;
}

/**
 * Starts the automated retention background scheduler (runs on startup + every 6 hours).
 */
export function startDataRetentionScheduler() {
  // Initial run after 15 seconds to let initial bot ready sync complete
  setTimeout(() => {
    runGlobalDataRetentionMaintenance().catch((err) => {
      console.warn("[Retention] Initial maintenance error:", err.message);
    });
  }, 15000);

  // Periodic run every 6 hours (6 * 60 * 60 * 1000 ms)
  setInterval(() => {
    runGlobalDataRetentionMaintenance().catch((err) => {
      console.warn("[Retention] Periodic maintenance error:", err.message);
    });
  }, 6 * 60 * 60 * 1000);

  console.log("[Retention] Automated data retention scheduler initialized (every 6 hours).");
}
