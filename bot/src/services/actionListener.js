import { collection, query, where, onSnapshot, doc, deleteDoc } from "firebase/firestore";
import { EmbedBuilder } from "discord.js";
import { db } from "../firebase.js";
import { buildWelcomePayload } from "./welcomeService.js";
import { buildGoodbyePayload } from "./goodbyeService.js";
import { applyPresenceFromConfig } from "./presenceService.js";
import { syncAllGameFeeds } from "./gameFeedSync.js";
import { runGlobalDataRetentionMaintenance } from "./dataRetentionService.js";

/**
 * Listens to `discord_actions` from the website Admin Dashboard in realtime.
 * Handles:
 * - SEND_MESSAGE: Send custom message to specified channel
 * - BROADCAST_ANNOUNCEMENT: Post announcement to public or admin channels
 * - ANNOUNCE_PROMOTION: Post staff rank promotion to Discord
 * - TEST_WELCOME: Test welcome card generation in welcome channel
 */
export function startActionListener(client) {
  try {
    const actionsQuery = query(
      collection(db, "discord_actions"),
      where("status", "in", ["QUEUED", "PENDING"])
    );

    console.log("[ActionListener] Listening for realtime admin dashboard commands...");

    onSnapshot(actionsQuery, async (snapshot) => {
      for (const change of snapshot.docChanges()) {
        if (change.type === "added" || change.type === "modified") {
          const actionDoc = change.doc;
          const actionData = actionDoc.data();

          if (actionData.status === "COMPLETED") continue;

          console.log(`[ActionListener] Executing incoming dashboard action: ${actionData.type}`);

          try {
            await handleActionExecution(client, actionData);
            // Delete executed action document immediately to keep Firestore zero-bloat
            await deleteDoc(doc(db, "discord_actions", actionDoc.id)).catch(() => {});
          } catch (err) {
            console.error(`[ActionListener Error] Failed to execute ${actionData.type}:`, err);
            // Delete failed action document to prevent Firestore hoarding
            await deleteDoc(doc(db, "discord_actions", actionDoc.id)).catch(() => {});
          }
        }
      }
    }, (err) => {
      console.warn("[ActionListener] Snapshot listener note:", err.message);
    });
  } catch (err) {
    console.warn("[ActionListener Error]:", err.message);
  }
}

async function handleActionExecution(client, action) {
  const { type, payload } = action;

  if (type === "SEND_MESSAGE") {
    const channel = client.channels.cache.get(payload.channelId);
    if (channel && channel.isTextBased()) {
      await channel.send(payload.content);
    }
  } else if (type === "BROADCAST_ANNOUNCEMENT") {
    // Post announcement to target channel or public announcement channel
    const targetChannel = payload.targetChannelId 
      ? client.channels.cache.get(payload.targetChannelId)
      : client.channels.cache.find(c => c.name.includes("pengumuman") || c.name.includes("announce"));

    if (targetChannel && targetChannel.isTextBased()) {
      const embed = new EmbedBuilder()
        .setColor(0xCFA853)
        .setTitle(`✦ MAKLUMAT RESMI: ${payload.title} ✦`)
        .setDescription(payload.content)
        .setAuthor({ name: `Diumumkan oleh: ${payload.author || "Dewan Primordial"}` })
        .setFooter({ text: "Amphoreus Universe Official Broadcast" })
        .setTimestamp();

      if (payload.imageUrl) {
        embed.setImage(payload.imageUrl);
      }

      await targetChannel.send({ embeds: [embed] });
    }
  } else if (type === "ANNOUNCE_PROMOTION") {
    // Announce promotion to promotion channel or announcements
    const channel = client.channels.cache.find(
      c => c.name.includes("promosi") || c.name.includes("pengumuman") || c.name.includes("announce") || c.name.includes("general")
    );

    if (channel && channel.isTextBased()) {
      const embed = new EmbedBuilder()
        .setColor(0x38BDF8)
        .setTitle("✦ MAKLUMAT KENAIKAN PANGKAT KOSMIK ✦")
        .setDescription(
          `Dengan rahmat dan mandat dewan penguasa Amphoreus Universe, pengembara **${payload.memberName}** secara resmi telah dinaikkan tingkatnya!\n\n` +
          `**Pangkat Sebelumnya:** \`${payload.oldRole}\`\n` +
          `**Pangkat Baru:** **${payload.newRole}**\n\n` +
          (payload.note ? `*Catatan Dewan:* &ldquo;${payload.note}&rdquo;\n\n` : "") +
          `Ditetapkan oleh: **${payload.promotedBy}**`
        )
        .setImage("https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80")
        .setTimestamp();

      await channel.send({
        content: `🎉 Selamat kepada <@${payload.memberId || payload.memberName}> atas kenaikan pangkat!`,
        embeds: [embed]
      });
    }
  } else if (type === "TEST_WELCOME") {
    const channel = payload.channelId
      ? client.channels.cache.get(payload.channelId) ||
        (await client.channels.fetch(payload.channelId).catch(() => null))
      : client.channels.cache.find((c) => c.isTextBased() && (c.name.includes("welcome") || c.name.includes("gerbang")));

    if (channel && channel.isTextBased()) {
      const guild = channel.guild;
      let sampleUser = client.user;
      try {
        const owner = guild ? await guild.fetchOwner() : null;
        if (owner?.user) sampleUser = owner.user;
      } catch {
        // Fallback to bot user
      }

      const avatarUrl = sampleUser?.displayAvatarURL?.({ extension: "png", size: 512 }) || guild?.iconURL?.({ extension: "png", size: 512 });
      const welcomePayload = buildWelcomePayload({
        mention: sampleUser ? `<@${sampleUser.id}>` : "@SimulatedTraveler",
        username: sampleUser?.globalName || sampleUser?.username || "SimulatedTraveler",
        tag: sampleUser?.tag || sampleUser?.username || "SimulatedTraveler",
        userId: sampleUser?.id || "000000000000000000",
        avatarUrl,
        guildName: guild?.name || "Amphoreus Universe",
        guildIconUrl: guild?.iconURL?.({ extension: "png", size: 256 }),
        memberCount: guild?.memberCount || 1,
        welcomeMessage: payload.message,
        welcomeCardStyle: payload.style || "celestial_astral",
        isTest: true
      });

      await channel.send(welcomePayload);
    }
  } else if (type === "TEST_GOODBYE") {
    const channel = payload.channelId
      ? client.channels.cache.get(payload.channelId) ||
        (await client.channels.fetch(payload.channelId).catch(() => null))
      : client.channels.cache.find((c) => {
          if (!c.isTextBased()) return false;
          const lower = (c.name || "").toLowerCase();
          return (
            lower.includes("goodbye") ||
            lower.includes("goodbay") ||
            lower.includes("farewell") ||
            lower.includes("keluar") ||
            lower.includes("leave")
          );
        });

    if (channel && channel.isTextBased()) {
      const guild = channel.guild;
      let sampleUser = client.user;
      try {
        const owner = guild ? await guild.fetchOwner() : null;
        if (owner?.user) sampleUser = owner.user;
      } catch {
        // Fallback to bot user
      }

      const avatarUrl =
        sampleUser?.displayAvatarURL?.({ extension: "png", size: 512 }) ||
        guild?.iconURL?.({ extension: "png", size: 512 });

      const goodbyePayload = buildGoodbyePayload({
        mention: sampleUser ? `<@${sampleUser.id}>` : "@SimulatedTraveler",
        username: sampleUser?.globalName || sampleUser?.username || "SimulatedTraveler",
        tag: sampleUser?.tag || sampleUser?.username || "SimulatedTraveler",
        avatarUrl,
        guildName: guild?.name || "Amphoreus Universe",
        guildIconUrl: guild?.iconURL?.({ extension: "png", size: 256 }),
        memberCount: guild?.memberCount || 1,
        joinedDuration: "42 hari 6 jam",
        goodbyeTitle: payload.title,
        goodbyeMessage: payload.message,
        goodbyeCardStyle: payload.style || "eclipse_crimson",
        goodbyeBannerUrl: payload.bannerUrl || "",
        goodbyeFooter: payload.footer || "",
        isTest: true
      });

      await channel.send(goodbyePayload);
    }
  } else if (type === "UPDATE_PRESENCE") {
    applyPresenceFromConfig(client, payload || {});
  } else if (type === "SYNC_GAME_FEEDS") {
    for (const guild of client.guilds.cache.values()) {
      await syncAllGameFeeds(guild);
    }
  } else if (type === "TRIGGER_RETENTION_CLEANUP") {
    await runGlobalDataRetentionMaintenance();
  } else {
    throw new Error(`Unsupported action type: ${type}`);
  }
}
