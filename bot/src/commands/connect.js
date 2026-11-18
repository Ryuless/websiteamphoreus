import { EmbedBuilder } from "discord.js";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase.js";
import { syncGuildTelemetry } from "../services/discordSync.js";
import { requireGodAdmin } from "../utils/adminGuard.js";

/**
 * Connects the current Discord server to the Amphoreus Universe website in realtime.
 * Prevents connecting 2x to the same server.
 * Supports both Discord Slash Command (/) and text command.
 */
export async function executeConnect(ctx, args = []) {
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
    return await reply("⚠️ Perintah `/connect` hanya dapat dijalankan di dalam server Discord.");
  }

  // Permission check: Administrator or Manage Server
  if (
    member &&
    !member.permissions.has("Administrator") &&
    !member.permissions.has("ManageGuild")
  ) {
    return await reply("⚠️ Anda memerlukan izin **Administrator** atau **Manage Server** untuk menghubungkan server ini.");
  }

  try {
    if (isInteraction) {
      await ctx.deferReply();
    } else if (ctx.channel?.sendTyping) {
      await ctx.channel.sendTyping().catch(() => {});
    }

    // 1. CEK DUPLIKASI KONEKSI: Tidak bisa connect 2x pada server yang sama
    try {
      const profileSnap = await getDoc(doc(db, "server_settings", "profile"));
      if (profileSnap.exists()) {
        const existing = profileSnap.data();
        if (
          (existing.serverId === guild.id || existing.connectedGuildId === guild.id) &&
          existing.isConnected !== false
        ) {
          const duplicateEmbed = new EmbedBuilder()
            .setColor(0xEAB308) // Warning Gold
            .setTitle(`✦ SERVER SUDAH TERHUBUNG ✦`)
            .setDescription(
              `⚠️ Server **${guild.name}** sudah terhubung dengan portal website **Amphoreus Universe** sebelumnya!\n\n` +
              `Perintah \`/connect\` **tidak dapat dijalankan 2x pada server yang sama**.\n\n` +
              `💡 **Ingin menyinkronkan ulang data website?**\n` +
              `Gunakan perintah **\`/reconnect\`** (atau \`/resync\`) untuk mendapatkan ulang seluruh data informasi dari bot ke website tanpa membuat duplikasi data.`
            )
            .setFooter({ text: "Amphoreus Universe • Fantasy Galaxy Gateway" })
            .setTimestamp();

          return await reply({ embeds: [duplicateEmbed] });
        }
      }
    } catch (checkErr) {
      console.warn("[Connect Check Note]:", checkErr.message);
    }

    // 2. Generate or fetch an active invite link for this server
    let inviteUrl = null;
    try {
      const invite = await ctx.channel.createInvite({
        maxAge: 0, // permanent
        maxUses: 0,
        unique: false,
        reason: "Koneksi Resmi Amphoreus Universe Website via /connect"
      });
      inviteUrl = invite.url;
    } catch {
      // If lacking Create Invite permission, try to find an existing invite
      const existing = await guild.invites.fetch().catch(() => null);
      if (existing && existing.size > 0) {
        inviteUrl = existing.first().url;
      }
    }

    // 3. Perform comprehensive telemetry calculation and Firestore sync
    const telemetry = await syncGuildTelemetry(guild, { force: true });

    const totalMembers = telemetry?.totalMembers ?? (guild.memberCount || 1);
    const activeMembers = telemetry?.activeMembers ?? 1;
    const totalBots = telemetry?.totalBots ?? guild.members.cache.filter((m) => m.user?.bot).size;
    const staffCount = telemetry?.staffCount ?? 0;
    const channels = telemetry?.channels || [];

    // 4. Update Server Profile in Firestore
    const profileUpdate = {
      name: guild.name,
      serverId: guild.id,
      serverName: guild.name,
      connectedGuildId: guild.id,
      connectedGuildName: guild.name,
      serverIconUrl: guild.iconURL({ dynamic: true, size: 512 }) || null,
      isConnected: true,
      disconnectedAt: null,
      connectedAt: new Date().toISOString(),
      lastModified: new Date().toISOString()
    };

    if (inviteUrl) {
      profileUpdate.discordInviteUrl = inviteUrl;
    }

    try {
      await setDoc(doc(db, "server_settings", "profile"), profileUpdate, { merge: true });
    } catch (err) {
      console.warn("[Connect Warning] Profile Firestore sync note:", err.message);
    }

    // 5. Update Bot Configuration in Firestore with this guild's channel targets
    const channelValues = Array.from(guild.channels.cache.values());
    const welcomeCh = channelValues.find(
      (c) => c && c.isTextBased() && (c.name.includes("welcome") || c.name.includes("gerbang") || c.name.includes("masuk"))
    );
    const announceCh = channelValues.find(
      (c) => c && c.isTextBased() && (c.name.includes("pengumuman") || c.name.includes("announce") || c.name.includes("maklumat") || c.name.includes("warta"))
    );

    try {
      await setDoc(doc(db, "bot_settings", "config"), {
        connectedGuildId: guild.id,
        connectedGuildName: guild.name,
        isConnected: true,
        welcomeEnabled: true,
        welcomeChannelId: welcomeCh ? welcomeCh.id : ctx.channel.id,
        announcementChannels: [announceCh ? announceCh.id : ctx.channel.id],
        lastConnected: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      console.warn("[Connect Warning] Bot config Firestore sync note:", err.message);
    }

    // 6. Build confirmation Celestial Embed
    const embed = new EmbedBuilder()
      .setColor(0x38BDF8) // Celestial Cyan
      .setTitle(`✦ KONEKSI REALTIME BERHASIL KE WEBSITE ✦`)
      .setDescription(
        `Server Discord **${guild.name}** kini telah **RESMI TERHUBUNG** secara dua arah dengan portal website **Amphoreus Universe**!\n\n` +
        `✦ **DATA YANG BERHASIL DISINKRONKAN:**\n` +
        `• **Server Identity:** ${guild.name} (\`${guild.id}\`)\n` +
        `• **Warga Semesta:** **${totalMembers}** Jiwa (**${activeMembers}** Online)\n` +
        `• **Populasi Bot:** **${totalBots}** Unit Otomasi\n` +
        `• **Dewan Staff:** **${staffCount}** Personel Resmi\n` +
        `• **Saluran Terdeteksi:** ${channels.length} Kanal Aktif\n` +
        `• **Invite Portal:** ${inviteUrl ? `[Buka Undangan Resmi](${inviteUrl})` : "*Invite otomatis terhubung*"}\n\n` +
        `✨ *Website otomatis membaca pembaruan ini secara instan tanpa perlu refresh halaman!*`
      )
      .addFields(
        {
          name: "🔗 Endpoint Sinkronisasi",
          value: "`discord_metrics/current` & `server_settings/profile`",
          inline: true
        },
        {
          name: "📡 Status Realtime",
          value: "🟢 ONLINE & TERHUBUNG",
          inline: true
        }
      )
      .setFooter({
        text: `Amphoreus Universe • Est. Juni 2026 • Eksekusi oleh ${user?.tag || "Administrator"}`,
        iconURL: user?.displayAvatarURL?.({ dynamic: true })
      })
      .setTimestamp();

    if (guild.iconURL()) {
      embed.setThumbnail(guild.iconURL({ dynamic: true, size: 256 }));
    }

    await reply({ embeds: [embed] });
  } catch (error) {
    console.error("[Connect Command Error]:", error);
    await reply(`⚠️ Terjadi kesalahan saat menghubungkan server: ${error.message}`).catch(() => {});
  }
}
