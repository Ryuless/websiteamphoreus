import { collection, doc, getDocs, onSnapshot, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase.js";

// Live cache mapping discordChannelId -> game metadata
const gameChannelMap = new Map();

// Strict Data Retention Configuration for Game Feeds
export const MAX_FEED_AGE_DAYS = 30;
export const MAX_FEED_AGE_MS = MAX_FEED_AGE_DAYS * 24 * 60 * 60 * 1000;
export const MAX_FEEDS_PER_GAME = 15;

/**
 * Extracts structured announcement data from a Discord message (including followed/forwarded webhook embeds & snapshots).
 */
function parseDiscordGameMessage(message, game, channelName) {
  const firstEmbed = message.embeds?.[0];
  const snapshotMsg = message.messageSnapshots?.first?.() || null;
  const snapshotEmbed = snapshotMsg?.embeds?.[0];

  const rawTextParts = [];
  if (message.content?.trim()) rawTextParts.push(message.content.trim());
  if (snapshotMsg?.content?.trim()) rawTextParts.push(snapshotMsg.content.trim());

  const activeEmbed = firstEmbed || snapshotEmbed;
  if (activeEmbed?.description?.trim()) {
    rawTextParts.push(activeEmbed.description.trim());
  }
  if (activeEmbed?.fields?.length) {
    const fieldLines = activeEmbed.fields
      .map((f) => `**${f.name}**\n${f.value}`)
      .join("\n\n");
    rawTextParts.push(fieldLines);
  }

  const combinedContent = rawTextParts.join("\n\n").trim();

  // Extract Title
  let title = activeEmbed?.title?.trim() || "";
  if (!title && combinedContent) {
    const firstLine = combinedContent
      .split("\n")
      .map((l) => l.trim())
      .find(Boolean);
    if (firstLine) {
      title = firstLine
        .replace(/^[#*─\s📢🚀✨🇮🇩💬🔥⚡🎮]+|[#*─\s📢🚀✨🇮🇩💬🔥⚡🎮]+$/g, "")
        .slice(0, 120)
        .trim();
    }
  }
  if (!title) title = `Update Resmi ${game.name}`;

  // Extract Image
  const attachmentImage =
    message.attachments?.find((a) => a.contentType?.startsWith("image/") || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(a.name || a.url || ""))?.url ||
    snapshotMsg?.attachments?.find((a) => a.contentType?.startsWith("image/") || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(a.name || a.url || ""))?.url ||
    "";

  const embedImage =
    activeEmbed?.image?.url ||
    activeEmbed?.thumbnail?.url ||
    "";

  const imageUrl = attachmentImage || embedImage || "";

  // Skip completely empty messages (no text and no image)
  if (!combinedContent && !imageUrl) return null;

  const excerptSource = combinedContent.replace(/[#*`_>]/g, "").replace(/\s+/g, " ").trim();
  const excerpt = excerptSource.length > 220 ? `${excerptSource.slice(0, 220)}...` : excerptSource;

  const isForwarded = Boolean(
    message.webhookId ||
    snapshotMsg ||
    message.author?.bot
  );

  const authorName =
    activeEmbed?.author?.name ||
    message.author?.globalName ||
    message.author?.username ||
    `${game.name} Official`;

  const authorAvatar =
    activeEmbed?.author?.iconURL ||
    message.author?.displayAvatarURL?.({ extension: "png", size: 256 }) ||
    "";

  const createdAtDate = message.createdAt ? new Date(message.createdAt) : new Date();

  return {
    id: message.id,
    gameId: game.id,
    gameName: game.name,
    channelId: message.channelId,
    channelName: channelName || message.channel?.name || game.discordChannelName || "",
    title,
    content: combinedContent || title,
    excerpt: excerpt || title,
    authorName,
    authorAvatar,
    isForwarded,
    sourceLabel: isForwarded ? "OFFICIAL DISCORD FEED" : "CHANNEL UPDATE",
    imageUrl,
    externalUrl: activeEmbed?.url || message.url || "",
    date: createdAtDate.toISOString().split("T")[0],
    timestamp: createdAtDate.toISOString()
  };
}

/**
 * Watches the Firestore `games` collection so channel bindings update in realtime without restarting the bot.
 */
export function startGameFeedChannelWatcher() {
  try {
    onSnapshot(collection(db, "games"), (snap) => {
      gameChannelMap.clear();
      snap.docs.forEach((d) => {
        const game = { id: d.id, ...d.data() };
        if (game.discordChannelId) {
          gameChannelMap.set(String(game.discordChannelId), game);
        }
      });
      console.log(`[GameFeed] Watching ${gameChannelMap.size} configured official game feed channel(s).`);
    }, (err) => {
      console.warn("[GameFeed] Watcher note:", err.message);
    });
  } catch (err) {
    console.warn("[GameFeed] Failed to start channel watcher:", err.message);
  }
}

/**
 * Realtime handler called on `messageCreate`.
 * Captures official server announcements forwarded via Discord Follow/Webhook or direct posts into mapped game channels.
 */
export async function handleGameFeedMessage(message, client) {
  try {
    if (!message.guild) return;
    // Ignore messages authored by our own Amphoreus Sentinel Bot to avoid loops
    if (client?.user && message.author?.id === client.user.id) return;

    // Filter out messages older than 30 days
    const msgTime = message.createdTimestamp || (message.createdAt ? new Date(message.createdAt).getTime() : Date.now());
    if (Date.now() - msgTime > MAX_FEED_AGE_MS) return;

    const game = gameChannelMap.get(String(message.channelId));
    if (!game) return;

    const parsed = parseDiscordGameMessage(message, game, message.channel?.name);
    if (!parsed) return;

    await setDoc(doc(db, "game_feeds", message.id), parsed, { merge: true });
    console.log(`[GameFeed] Realtime synced "${parsed.title}" for [${game.name}] from #${message.channel?.name}`);
  } catch (err) {
    console.warn("[GameFeed] Message sync error:", err.message);
  }
}

/**
 * Purges game feeds older than 30 days and enforces max feeds per game from Firestore.
 */
export async function purgeStaleGameFeeds(validGameIds = null) {
  let purgedCount = 0;
  try {
    const existingFeedsSnap = await getDocs(collection(db, "game_feeds"));
    const byGame = new Map();
    const now = Date.now();
    const cutoff = now - MAX_FEED_AGE_MS;

    for (const docSnap of existingFeedsSnap.docs) {
      const data = docSnap.data();
      const ts = new Date(data.timestamp || data.date || 0).getTime();

      // Delete if game ID no longer exists or if older than 30 days
      if ((validGameIds && !validGameIds.has(data.gameId)) || isNaN(ts) || ts < cutoff) {
        await deleteDoc(doc(db, "game_feeds", docSnap.id));
        purgedCount++;
        continue;
      }

      if (!byGame.has(data.gameId)) byGame.set(data.gameId, []);
      byGame.get(data.gameId).push({ id: docSnap.id, ts });
    }

    // Enforce max feeds per game (latest MAX_FEEDS_PER_GAME only)
    for (const [, list] of byGame.entries()) {
      if (list.length > MAX_FEEDS_PER_GAME) {
        list.sort((a, b) => b.ts - a.ts);
        const toDelete = list.slice(MAX_FEEDS_PER_GAME);
        for (const item of toDelete) {
          await deleteDoc(doc(db, "game_feeds", item.id));
          purgedCount++;
        }
      }
    }

    if (purgedCount > 0) {
      console.log(`[GameFeed Cleanup] Purged ${purgedCount} stale/excess game feed messages (>30hr atau >${MAX_FEEDS_PER_GAME}/game).`);
    }
  } catch (err) {
    console.warn("[GameFeed Cleanup Note]:", err.message);
  }
  return purgedCount;
}

/**
 * Bulk syncs recent official game feed messages into Firestore `game_feeds`.
 * Strictly limited to messages within the last 30 days and max 15 per game channel.
 */
export async function syncAllGameFeeds(guild) {
  if (!guild) return 0;

  let totalSynced = 0;
  const now = Date.now();
  const cutoff = now - MAX_FEED_AGE_MS;

  try {
    const gamesSnap = await getDocs(collection(db, "games"));
    const games = gamesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    // Refresh local cache too
    gameChannelMap.clear();

    const validGameIds = new Set(games.map((g) => g.id));

    for (const game of games) {
      let targetChannel = null;

      if (game.discordChannelId) {
        targetChannel = guild.channels.cache.get(String(game.discordChannelId));
        gameChannelMap.set(String(game.discordChannelId), game);
      } else if (game.discordChannel) {
        // Fallback match by channel name if ID not yet bound
        const targetLower = game.discordChannel.toLowerCase();
        targetChannel = guild.channels.cache.find(
          (c) => c.isTextBased?.() && c.name?.toLowerCase() === targetLower
        );
      }

      if (!targetChannel || !targetChannel.isTextBased?.()) continue;

      try {
        // Fetch only recent 15 messages (not entire channel history)
        const fetched = await targetChannel.messages.fetch({ limit: MAX_FEEDS_PER_GAME });
        for (const m of fetched.values()) {
          if (guild.client?.user && m.author?.id === guild.client.user.id) continue;

          // Never insert messages older than 30 days
          const msgTime = m.createdTimestamp || (m.createdAt ? new Date(m.createdAt).getTime() : 0);
          if (msgTime < cutoff) continue;

          const parsed = parseDiscordGameMessage(m, game, targetChannel.name);
          if (!parsed) continue;
          await setDoc(doc(db, "game_feeds", m.id), parsed, { merge: true });
          totalSynced++;
        }
      } catch (fetchErr) {
        console.warn(`[GameFeed] Could not fetch messages for ${game.name} (#${targetChannel.name}):`, fetchErr.message);
      }
    }

    // Auto-prune stale feeds (>30 days or beyond limit)
    await purgeStaleGameFeeds(validGameIds);

    if (totalSynced > 0) {
      console.log(`[GameFeed] Synced ${totalSynced} recent official game feeds (<= 30hr) for guild: ${guild.name}`);
    }
  } catch (err) {
    console.warn("[GameFeed] Bulk sync error:", err.message);
  }

  return totalSynced;
}
