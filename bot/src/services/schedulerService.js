import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase.js";

// In-memory set to prevent double sending in the same minute/day
const sentHistory = new Map();

/**
 * Returns current accurate Indonesian Western Time (WIB / UTC+7).
 * Completely independent of the host machine's timezone.
 */
export function getCurrentWIB(date = new Date()) {
  const wibMs = date.getTime() + 7 * 60 * 60 * 1000;
  const wib = new Date(wibMs);
  const yyyy = wib.getUTCFullYear();
  const mm = String(wib.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(wib.getUTCDate()).padStart(2, "0");
  const hour = String(wib.getUTCHours()).padStart(2, "0");
  const minute = String(wib.getUTCMinutes()).padStart(2, "0");
  const second = String(wib.getUTCSeconds()).padStart(2, "0");
  const dayOfWeek = wib.getUTCDay(); // 0 = Sunday, 1 = Monday, ...

  return {
    dateKey: `${yyyy}-${mm}-${dd}`,
    timeKey: `${hour}:${minute}`,
    hour,
    minute,
    second,
    dayOfWeek
  };
}

/**
 * Parses any time string like "07:00 WIB", "07.00 WIB", "7:00", "07:00" into normalized { hour, minute }.
 */
export function parseScheduleTime(timeInput) {
  if (!timeInput || typeof timeInput !== "string") return null;
  const normalized = timeInput.trim().replace(/\./g, ":");
  const match = normalized.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return {
    hour: String(h).padStart(2, "0"),
    minute: String(m).padStart(2, "0"),
    timeClean: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
  };
}

/**
 * Checks and executes scheduled messages locked strictly to Indonesian Western Time (WIB / UTC+7).
 */
export function startScheduler(client) {
  console.log("[Scheduler] Automated scheduled broadcaster started (locked to WIB / UTC+7 timezone).");

  // Check every 25 seconds for reliable minute matching
  setInterval(async () => {
    try {
      const snap = await getDoc(doc(db, "bot_settings", "config"));
      if (!snap.exists()) return;

      const config = snap.data();
      const scheduledMessages = config.scheduledMessages || [];
      if (!Array.isArray(scheduledMessages) || scheduledMessages.length === 0) return;

      const wib = getCurrentWIB();
      let hasUpdates = false;

      for (const item of scheduledMessages) {
        if (!item.enabled || !item.channelId || !item.content) continue;

        const parsed = parseScheduleTime(item.time);
        if (!parsed) continue;

        const freq = (item.frequency || "Daily").toLowerCase();
        let shouldSend = false;
        let dispatchKey = "";

        if (freq === "daily") {
          dispatchKey = `${item.id}:${wib.dateKey}`;
          const isTimeMatch = parsed.hour === wib.hour && parsed.minute === wib.minute;
          const notSentToday = item.lastSentDate !== wib.dateKey && !sentHistory.has(dispatchKey);
          if (isTimeMatch && notSentToday) {
            shouldSend = true;
          }
        } else if (freq === "hourly") {
          dispatchKey = `${item.id}:${wib.dateKey}:${wib.hour}`;
          const isMinuteMatch = parsed.minute === wib.minute;
          const notSentThisHour = item.lastSentHour !== `${wib.dateKey}:${wib.hour}` && !sentHistory.has(dispatchKey);
          if (isMinuteMatch && notSentThisHour) {
            shouldSend = true;
          }
        } else if (freq === "weekly") {
          dispatchKey = `${item.id}:${wib.dateKey}`;
          const isTimeMatch = parsed.hour === wib.hour && parsed.minute === wib.minute;
          const notSentToday = item.lastSentDate !== wib.dateKey && !sentHistory.has(dispatchKey);
          if (isTimeMatch && notSentToday) {
            shouldSend = true;
          }
        }

        if (shouldSend) {
          const channel = client.channels.cache.get(item.channelId);
          if (channel && channel.isTextBased()) {
            try {
              const prefix = item.title ? `✦ **[JADWAL: ${item.title.toUpperCase()}]**\n\n` : "";
              const finalContent = item.content.startsWith("✦") ? item.content : `${prefix}${item.content}`;

              await channel.send({
                content: finalContent,
                allowedMentions: {
                  parse: ["everyone", "roles", "users"]
                }
              });

              console.log(`[Scheduler] [WIB ${wib.timeKey}] Sent scheduled message "${item.title}" to #${channel.name}`);

              sentHistory.set(dispatchKey, Date.now());
              item.lastSentDate = wib.dateKey;
              item.lastSentHour = `${wib.dateKey}:${wib.hour}`;
              item.lastSentAt = new Date().toISOString();
              hasUpdates = true;
            } catch (sendErr) {
              console.error(`[Scheduler] Failed to send "${item.title}" to #${channel.name}:`, sendErr.message);
            }
          }
        }
      }

      // Persist lastSentDate back to Firestore config so bot restarts don't duplicate
      if (hasUpdates) {
        await updateDoc(doc(db, "bot_settings", "config"), {
          scheduledMessages
        }).catch((err) => console.warn("[Scheduler] Note updating config:", err.message));
      }

      // Clean up old sentHistory items older than 24 hours to prevent memory buildup
      if (sentHistory.size > 200) {
        const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
        for (const [key, timestamp] of sentHistory.entries()) {
          if (timestamp < oneDayAgo) sentHistory.delete(key);
        }
      }
    } catch (err) {
      console.error("[Scheduler Error]:", err.message);
    }
  }, 25000); // Check every 25 seconds
}
