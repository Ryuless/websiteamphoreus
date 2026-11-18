import { EmbedBuilder } from "discord.js";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase.js";
import { requireGodAdmin } from "../utils/adminGuard.js";

/**
 * Disconnects the current Discord server from the Amphoreus Universe website.
 * Clears connection states in Firestore and resets realtime telemetry.
 * Supports both Discord Slash Command (/) and text command.
 */
export async function executeDisconnect(ctx, args = []) {
  if (!(await requireGodAdmin(ctx))) return;

  const guild = ctx.guild;
  const isInteraction = ctx.isChatInputCommand?.() || false;
  const user = isInteraction ? ctx.user : ctx.author;
  const member = ctx.member;

  const reply = async (payload) => {
    if (isInteraction) {
      if (ctx.deferred || ctx.replied) {
        return await ctx.editReply(payload);
      }
      return await ctx.reply(payload);
    }
    return await ctx.reply(payload);
  };

  if (!guild) {
    return await reply("⚠️ Perintah `/disconnect` hanya dapat dijalankan di dalam server Discord.");
  }

  // Permission check: Administrator or Manage Server
  if (
    member &&
    !member.permissions.has("Administrator") &&
    !member.permissions.has("ManageGuild")
  ) {
    return await reply("⚠️ Anda memerlukan izin **Administrator** atau **Manage Server** untuk memutus sambungan server ini.");
  }

  try {
    if (isInteraction) {
      await ctx.deferReply();
    } else if (ctx.channel?.sendTyping) {
      await ctx.channel.sendTyping().catch(() => {});
    }

    // 1. Cek apakah server ini sedang terhubung
    let isConnected = false;
    try {
      const profileSnap = await getDoc(doc(db, "server_settings", "profile"));
      const botConfigSnap = await getDoc(doc(db, "bot_settings", "config"));

      const profileData = profileSnap.exists() ? profileSnap.data() : {};
      const botConfigData = botConfigSnap.exists() ? botConfigSnap.data() : {};

      const matchesGuild =
        profileData.connectedGuildId === guild.id ||
        profileData.serverId === guild.id ||
        botConfigData.connectedGuildId === guild.id;

      if (matchesGuild && profileData.isConnected !== false) {
        isConnected = true;
      }
    } catch (checkErr) {
      console.warn("[Disconnect Check Warning]:", checkErr.message);
    }

    if (!isConnected) {
      const notConnectedEmbed = new EmbedBuilder()
        .setColor(0xEAB308) // Warning Gold
        .setTitle(`✦ SERVER TIDAK SEDANG TERHUBUNG ✦`)
        .setDescription(
          `⚠️ Server **${guild.name}** saat ini tidak sedang terhubung aktif dengan portal website **Amphoreus Universe**.\n\n` +
          `💡 **Ingin menghubungkan server ini ke website?**\n` +
          `Gunakan perintah **\`/connect\`** untuk menyambungkan server Discord ini secara dua arah dengan website!`
        )
        .setFooter({ text: "Amphoreus Universe • Fantasy Galaxy Gateway" })
        .setTimestamp();

      return await reply({ embeds: [notConnectedEmbed] });
    }

    // 2. Putus sambungan di Firestore: server_settings/profile
    try {
      await setDoc(
        doc(db, "server_settings", "profile"),
        {
          connectedGuildId: null,
          connectedGuildName: null,
          serverId: null,
          discordInviteUrl: null,
          isConnected: false,
          disconnectedAt: new Date().toISOString(),
          lastModified: new Date().toISOString()
        },
        { merge: true }
      );
    } catch (profErr) {
      console.warn("[Disconnect Warning] Profile note:", profErr.message);
    }

    // 3. Putus sambungan di Firestore: bot_settings/config
    try {
      await setDoc(
        doc(db, "bot_settings", "config"),
        {
          connectedGuildId: null,
          connectedGuildName: null,
          isConnected: false,
          lastDisconnected: new Date().toISOString()
        },
        { merge: true }
      );
    } catch (configErr) {
      console.warn("[Disconnect Warning] Bot config note:", configErr.message);
    }

    // 4. Reset telemetri di Firestore: discord_metrics/current
    try {
      await setDoc(
        doc(db, "discord_metrics", "current"),
        {
          totalMembers: 0,
          activeMembers: 0,
          totalBots: 0,
          activeBots: 0,
          staffCount: 0,
          serverName: "Terputus (Disconnected)",
          serverId: null,
          channels: [],
          roles: [],
          firestoreSynced: false,
          isConnected: false,
          disconnectedAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        },
        { merge: true }
      );
    } catch (metricsErr) {
      console.warn("[Disconnect Warning] Metrics note:", metricsErr.message);
    }

    // 5. Build confirmation Celestial Red Embed
    const embed = new EmbedBuilder()
      .setColor(0xEF4444) // Cosmic Red
      .setTitle(`✦ KONEKSI WEBSITE RESMI DIPUTUS (/disconnect) ✦`)
      .setDescription(
        `Server Discord **${guild.name}** kini telah **RESMI DIPUTUSKAN** dari portal website **Amphoreus Universe**.\n\n` +
        `✦ **RINCIAN PEMUTUSAN SAMBUNGAN:**\n` +
        `• **Server Identity:** ${guild.name} (\`${guild.id}\`)\n` +
        `• **Status Telemetri Website:** Dinonaktifkan (Offline / Reset)\n` +
        `• **Sinkronisasi Otomatis:** Dihentikan\n` +
        `• **Eksekutor:** ${user?.tag || "Administrator"}\n\n` +
        `💡 **Ingin menghubungkan kembali di masa mendatang?**\n` +
        `Anda dapat menggunakan perintah **\`/connect\`** kapan saja untuk menyambungkan kembali server ini ke portal website.`
      )
      .addFields(
        {
          name: "📡 Status Sambungan",
          value: "🔴 TERPUTUS (DISCONNECTED)",
          inline: true
        },
        {
          name: "⚡ Sambung Kembali",
          value: "Ketik `/connect`",
          inline: true
        }
      )
      .setFooter({
        text: `Amphoreus Universe • Est. Juni 2026 • Diputus oleh ${user?.tag || "Administrator"}`,
        iconURL: user?.displayAvatarURL?.({ dynamic: true })
      })
      .setTimestamp();

    if (guild.iconURL()) {
      embed.setThumbnail(guild.iconURL({ dynamic: true, size: 256 }));
    }

    await reply({ embeds: [embed] });
  } catch (error) {
    console.error("[Disconnect Command Error]:", error);
    await reply(`⚠️ Terjadi kesalahan saat memutus sambungan server: ${error.message}`).catch(() => {});
  }
}
