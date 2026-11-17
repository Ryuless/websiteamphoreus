import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase.js";

/**
 * Handles relaying / forwarding messages from one configured channel to another.
 */
export async function handleChannelRelay(message, client) {
  // Ignore bots to prevent infinite forwarding loops
  if (message.author.bot || !message.guild) return;

  try {
    const snap = await getDoc(doc(db, "bot_settings", "config"));
    if (!snap.exists()) return;

    const config = snap.data();
    const relays = config.relays || [];

    const activeRelay = relays.find(
      (r) => r.enabled && r.fromChannelId === message.channel.id
    );

    if (!activeRelay) return;

    const targetChannel = message.guild.channels.cache.get(activeRelay.toChannelId);
    if (!targetChannel || !targetChannel.isTextBased()) return;

    const prefix = activeRelay.prefix || "[RELAY TRANSIT]";
    const content = `${prefix} **${message.author.username}**: ${message.content}`;

    await targetChannel.send({
      content,
      files: Array.from(message.attachments.values())
    });

    console.log(`[Relay] Forwarded message from #${message.channel.name} to #${targetChannel.name}`);
  } catch (err) {
    console.error("[Relay Error]:", err);
  }
}
