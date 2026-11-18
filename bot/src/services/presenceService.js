import { ActivityType } from "discord.js";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebase.js";

const ACTIVITY_TYPE_MAP = {
  Playing: ActivityType.Playing,
  Watching: ActivityType.Watching,
  Listening: ActivityType.Listening,
  Competing: ActivityType.Competing,
  Streaming: ActivityType.Streaming,
  Custom: ActivityType.Custom
};

const VALID_STATUSES = new Set(["online", "idle", "dnd", "invisible"]);

let currentConfig = {
  presenceStatus: "online",
  presenceType: "Watching",
  presenceText: "Amphoreus Universe • {members} Warga",
  presenceStreamUrl: "",
  presenceRotationEnabled: false,
  presenceRotationIntervalSec: 30,
  presenceRotationList: []
};

let rotationTimer = null;
let rotationIndex = 0;

/**
 * Replaces dynamic variables in bot presence text using live guild stats.
 * Supported: {members}, {memberCount}, {online}, {server}, {channels}
 */
function formatPresenceText(template, client) {
  const guild = client.guilds.cache.first();
  const serverName = guild?.name || "Amphoreus Universe";
  const cachedHumans = guild
    ? guild.members.cache.filter((m) => !m.user.bot).size
    : 0;
  const memberCount = cachedHumans > 0 ? cachedHumans : (guild?.memberCount || 0);
  const onlineCount = guild
    ? guild.members.cache.filter(
        (m) => !m.user.bot && m.presence?.status && m.presence.status !== "offline"
      ).size
    : 0;
  const channelCount = guild ? guild.channels.cache.size : 0;

  return String(template || "Amphoreus Universe")
    .replace(/\{\{?members\}?\}/gi, String(memberCount))
    .replace(/\{\{?memberCount\}?\}/gi, String(memberCount))
    .replace(/\{\{?online\}?\}/gi, String(onlineCount))
    .replace(/\{\{?server\}?\}/gi, serverName)
    .replace(/\{\{?serverName\}?\}/gi, serverName)
    .replace(/\{\{?channels\}?\}/gi, String(channelCount))
    .slice(0, 128);
}

function buildActivityObject(entry, client) {
  const typeKey = entry?.type || "Watching";
  const activityType = ACTIVITY_TYPE_MAP[typeKey] ?? ActivityType.Watching;
  const text = formatPresenceText(entry?.text || "Amphoreus Universe", client);

  if (activityType === ActivityType.Custom) {
    return {
      name: text,
      state: text,
      type: ActivityType.Custom
    };
  }

  const activity = {
    name: text,
    type: activityType
  };

  if (activityType === ActivityType.Streaming) {
    const streamUrl = (entry?.url || currentConfig.presenceStreamUrl || "").trim();
    if (/^https?:\/\/(www\.)?(twitch\.tv|youtube\.com|youtu\.be)\//i.test(streamUrl)) {
      activity.url = streamUrl;
    } else {
      // Fallback to Watching if streaming URL is invalid/empty so Discord doesn't reject it
      activity.type = ActivityType.Watching;
    }
  }

  return activity;
}

/**
 * Immediately applies a presence configuration to the Discord client.
 */
export function applyPresenceFromConfig(client, partialConfig = {}) {
  if (!client?.user) return;

  currentConfig = {
    ...currentConfig,
    ...partialConfig
  };

  if (rotationTimer) {
    clearInterval(rotationTimer);
    rotationTimer = null;
  }

  const status = VALID_STATUSES.has(currentConfig.presenceStatus)
    ? currentConfig.presenceStatus
    : "online";

  const rotationEntries = Array.isArray(currentConfig.presenceRotationList)
    ? currentConfig.presenceRotationList.filter((item) => item && item.text && item.text.trim())
    : [];

  const useRotation = Boolean(currentConfig.presenceRotationEnabled && rotationEntries.length > 0);

  const pushTick = () => {
    if (!client?.user) return;
    let entry;
    if (useRotation) {
      entry = rotationEntries[rotationIndex % rotationEntries.length];
      rotationIndex = (rotationIndex + 1) % rotationEntries.length;
    } else {
      entry = {
        type: currentConfig.presenceType || "Watching",
        text: currentConfig.presenceText || "Amphoreus Universe (Est. Juni 2026)",
        url: currentConfig.presenceStreamUrl || ""
      };
    }

    const activity = buildActivityObject(entry, client);
    try {
      client.user.setPresence({
        activities: [activity],
        status
      });
      // Report live applied presence back to Firestore telemetry for Admin Dashboard confirmation
      setDoc(
        doc(db, "discord_metrics", "current"),
        {
          botPresence: {
            status,
            type: entry?.type || "Watching",
            text: activity.name || "",
            appliedAt: new Date().toISOString()
          }
        },
        { merge: true }
      ).catch(() => {});
    } catch (err) {
      console.warn("[Presence] Failed to apply presence:", err.message);
    }
  };

  rotationIndex = 0;
  pushTick();

  const intervalSec = useRotation
    ? Math.max(15, Number(currentConfig.presenceRotationIntervalSec) || 30)
    : 120; // Refresh dynamic {members}/{online} variables every 2 minutes even when static

  rotationTimer = setInterval(pushTick, intervalSec * 1000);
}

/**
 * Starts the realtime Firestore listener for `bot_settings/config` presence updates.
 */
export function startPresenceManager(client) {
  // Apply initial default immediately
  applyPresenceFromConfig(client, currentConfig);

  try {
    const configRef = doc(db, "bot_settings", "config");
    onSnapshot(
      configRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        const nextPresence = {
          presenceStatus: data.presenceStatus || "online",
          presenceType: data.presenceType || "Watching",
          presenceText: data.presenceText || "Amphoreus Universe (Est. Juni 2026)",
          presenceStreamUrl: data.presenceStreamUrl || "",
          presenceRotationEnabled: Boolean(data.presenceRotationEnabled),
          presenceRotationIntervalSec: Number(data.presenceRotationIntervalSec) || 30,
          presenceRotationList: Array.isArray(data.presenceRotationList) ? data.presenceRotationList : []
        };
        applyPresenceFromConfig(client, nextPresence);
        console.log(
          `[Presence] Synced realtime presence: [${nextPresence.presenceStatus}] ${nextPresence.presenceType} "${nextPresence.presenceText}" (rotation: ${nextPresence.presenceRotationEnabled ? nextPresence.presenceRotationList.length : "off"})`
        );
      },
      (err) => {
        console.warn("[Presence] Config listener note:", err.message);
      }
    );
  } catch (err) {
    console.warn("[Presence] Manager startup note:", err.message);
  }
}
