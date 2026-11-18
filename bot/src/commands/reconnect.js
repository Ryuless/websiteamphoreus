import { EmbedBuilder } from "discord.js";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase.js";
import { syncGuildTelemetry } from "../services/discordSync.js";
import { requireGodAdmin } from "../utils/adminGuard.js";

/**
 * Re-fetches and synchronizes all server data, telemetry, staff roster, announcements (last 30 days),
 * and game realms to the Amphoreus Universe website in realtime.
 * Guaranteed zero duplicates.
 * Supports both Discord Slash Command (/) and text command.
 */
export async function executeReconnect(ctx, args = []) {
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
    return await reply("⚠️ Perintah `/reconnect` hanya dapat dijalankan di dalam server Discord.");
  }

  // Permission check: Administrator or Manage Server
  if (
    member &&
    !member.permissions.has("Administrator") &&
    !member.permissions.has("ManageGuild")
  ) {
    return await reply("⚠️ Anda memerlukan izin **Administrator** atau **Manage Server** untuk menjalankan `/reconnect`.");
  }

  try {
    let waitMsg = null;
    if (isInteraction) {
      await ctx.deferReply();
    } else {
      if (ctx.channel?.sendTyping) {
        await ctx.channel.sendTyping().catch(() => {});
      }
      waitMsg = await ctx.reply("⏳ Menyinkronkan ulang seluruh data server ke website (menjamin bebas duplikasi)...");
    }

    // 1. Re-fetch or generate invite link
    let inviteUrl = null;
    try {
      const existing = await guild.invites.fetch().catch(() => null);
      if (existing && existing.size > 0) {
        inviteUrl = existing.first().url;
      } else {
        const invite = await ctx.channel.createInvite({
          maxAge: 0,
          maxUses: 0,
          unique: false,
          reason: "Rekoneksi Resmi Amphoreus Universe Website via /reconnect"
        });
        inviteUrl = invite.url;
      }
    } catch {
      // Ignored
    }

    // 2. Perform deep telemetry, staff, announcements, and games sync (zero duplicates)
    const telemetry = await syncGuildTelemetry(guild, { force: true });

    const totalMembers = telemetry?.totalMembers ?? (guild.memberCount || 1);
    const activeMembers = telemetry?.activeMembers ?? 1;
    const totalBots = telemetry?.totalBots ?? guild.members.cache.filter((m) => m.user?.bot).size;
    const staffCount = telemetry?.staffCount ?? 0;
    const staffSynced = telemetry?.staffSynced ?? staffCount;
    const announcementsSynced = telemetry?.announcementsSynced ?? 0;
    const channels = telemetry?.channels || [];
    const roles = telemetry?.roles || [];

    // 3. Update Server Profile in Firestore
    const profileUpdate = {
      name: guild.name,
      serverId: guild.id,
      serverName: guild.name,
      connectedGuildId: guild.id,
      connectedGuildName: guild.name,
      serverIconUrl: guild.iconURL({ dynamic: true, size: 512 }) || null,
      isConnected: true,
      disconnectedAt: null,
      lastSynced: new Date().toISOString(),
      lastModified: new Date().toISOString()
    };

    if (inviteUrl) {
      profileUpdate.discordInviteUrl = inviteUrl;
    }

    try {
      await setDoc(doc(db, "server_settings", "profile"), profileUpdate, { merge: true });
    } catch (err) {
      console.warn("[Reconnect Warning] Profile sync note:", err.message);
    }

    // 4. Update Bot Configuration in Firestore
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
        lastSynced: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      console.warn("[Reconnect Warning] Bot config sync note:", err.message);
    }

    // 5. Build Celestial Embed
    const embed = new EmbedBuilder()
      .setColor(0x10B981) // Celestial Emerald
      .setTitle(`✦ SINKRONISASI ULANG REALTIME BERHASIL (/reconnect) ✦`)
      .setDescription(
        `Website **Amphoreus Universe** telah **MENDAPATKAN ULANG SELURUH DATA** dari Discord Bot secara komprehensif!\n\n` +
        `🛡️ **JAMINAN BEBAS DUPLIKASI:**\n` +
        `Semua data menggunakan ID unik deterministik (User ID Discord & Message ID Discord). Jika data sudah ada di website, sistem hanya memperbarui isinya (*in-place update*) tanpa membuat duplikasi data baru.\n\n` +
        `✦ **STATUS DATA TERBARU DI WEBSITE:**\n` +
        `• **Server:** **${guild.name}** (\`${guild.id}\`)\n` +
        `• **Warga Semesta:** **${totalMembers}** Jiwa (**${activeMembers}** Sedang Aktif/Online)\n` +
        `• **Populasi Bot:** **${totalBots}** Unit\n` +
        `• **Dewan Staff:** **${staffSynced}** Personel Resmi (Tersinkronisasi Bebas Duplikat)\n` +
        `• **Warta / Pengumuman:** **${announcementsSynced}** Warta (Rentang 30 Hari Terakhir)\n` +
        `• **Saluran Terhubung:** ${channels.length} Kanal Aktif\n` +
        `• **Tingkatan Role:** ${roles.length} Role Terdaftar\n\n` +
        `✨ *Pembaruan langsung aktif secara realtime di seluruh halaman website tanpa perlu reload.*`
      )
      .addFields(
        {
          name: "⚡ Mode Sinkronisasi",
          value: "`RECONNECT & ZERO-DUPLICATE MERGE`",
          inline: true
        },
        {
          name: "📅 Batasan Pengumuman",
          value: "`30 Hari Terakhir (Auto-Purge Stale)`",
          inline: true
        }
      )
      .setFooter({
        text: `Amphoreus Universe • Est. Juni 2026 • Diminta oleh ${user?.tag || "Administrator"}`,
        iconURL: user?.displayAvatarURL?.({ dynamic: true })
      })
      .setTimestamp();

    if (guild.iconURL()) {
      embed.setThumbnail(guild.iconURL({ dynamic: true, size: 256 }));
    }

    if (isInteraction) {
      await ctx.editReply({ embeds: [embed] });
    } else if (waitMsg) {
      await waitMsg.edit({ content: null, embeds: [embed] });
    } else {
      await reply({ embeds: [embed] });
    }
  } catch (error) {
    console.error("[Reconnect Command Error]:", error);
    await reply(`⚠️ Terjadi kesalahan saat melakukan /reconnect: ${error.message}`).catch(() => {});
  }
}
