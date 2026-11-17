import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase.js";

/**
 * Checks and executes scheduled messages.
 */
export function startScheduler(client) {
  console.log("[Scheduler] Automated scheduled broadcaster started.");

  setInterval(async () => {
    try {
      const snap = await getDoc(doc(db, "bot_settings", "config"));
      if (!snap.exists()) return;

      const config = snap.data();
      const scheduledMessages = config.scheduledMessages || [];
      const now = new Date();
      // Formatted current time string e.g. "20:00 WIB"
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${currentHours}:${currentMinutes} WIB`;

      for (const item of scheduledMessages) {
        if (!item.enabled || !item.channelId) continue;

        // Check time match (or minute check)
        const itemTimeClean = item.time.replace(/\s+/g, '').toUpperCase();
        const currentClean = timeStr.replace(/\s+/g, '').toUpperCase();

        if (itemTimeClean === currentClean && item.lastSentMinute !== currentMinutes) {
          const channel = client.channels.cache.get(item.channelId);
          if (channel && channel.isTextBased()) {
            await channel.send({
              content: `✦ **[JADWAL OTOMATIS: ${item.title}]**\n\n${item.content}`
            });
            console.log(`[Scheduler] Sent scheduled message "${item.title}" to #${channel.name}`);
            item.lastSentMinute = currentMinutes;
          }
        }
      }
    } catch (err) {
      console.error("[Scheduler Error]:", err.message);
    }
  }, 45000); // Check every 45 seconds
}
