import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase.js";

/**
 * Syncs announcements posted in Discord announcement channels directly to the website Firestore.
 */
export async function syncAnnouncementToWebsite(message) {
  if (message.author.bot || !message.guild) return;

  const isAnnouncementChannel = 
    message.channel.type === 5 || // GUILD_ANNOUNCEMENT
    message.channel.name.includes("pengumuman") || 
    message.channel.name.includes("announce");

  if (!isAnnouncementChannel) return;

  try {
    const lines = message.content.split("\n");
    const title = lines[0]?.replace(/[#*`_]/g, "").trim() || "Warta Baru dari Discord";
    const content = lines.slice(1).join("\n").trim() || message.content;

    // Check if message has attached image
    const firstAttachment = message.attachments.first();
    const imageUrl = firstAttachment ? firstAttachment.url : "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80";

    const newsData = {
      title,
      content,
      excerpt: content.slice(0, 140) + "...",
      author: `${message.author.username} (Discord)`,
      tag: "DISCORD BROADCAST",
      date: new Date().toISOString().split("T")[0],
      imageUrl,
      isCarousel: true,
      syncedFromDiscord: true,
      discordMessageId: message.id,
      createdAt: serverTimestamp()
    };

    await addDoc(collection(db, "announcements"), newsData);
    console.log(`[Bridge] Synced Discord announcement "${title}" to Website Firestore!`);

    await message.react("✨").catch(() => {});
  } catch (err) {
    console.error("[Bridge Error] Failed to sync announcement to website:", err);
  }
}
