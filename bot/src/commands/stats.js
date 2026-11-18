import { EmbedBuilder } from "discord.js";
import { syncGuildTelemetry } from "../services/discordSync.js";
import { requireGodAdmin } from "../utils/adminGuard.js";

export async function executeStats(ctx) {
  if (!(await requireGodAdmin(ctx))) return;

  const guild = ctx.guild;
  const isInteraction = ctx.isChatInputCommand?.() || false;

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
    return await reply("⚠️ Perintah `/stats` hanya dapat dijalankan di dalam server Discord.");
  }

  try {
    if (isInteraction) {
      await ctx.deferReply();
    } else if (ctx.channel?.sendTyping) {
      await ctx.channel.sendTyping().catch(() => {});
    }

    const data = await syncGuildTelemetry(guild);

    const totalMembers = data?.totalMembers ?? (guild.memberCount || 1);
    const activeMembers = data?.activeMembers ?? 1;
    const totalBots = data?.totalBots ?? guild.members.cache.filter((m) => m.user?.bot).size;
    const activeBots = data?.activeBots ?? 0;
    const staffCount = data?.staffCount ?? 0;
    const channels = data?.channels || [];
    const isSynced = data?.firestoreSynced !== false;

    const embed = new EmbedBuilder()
      .setColor(0xCFA853) // Cosmic Gold
      .setTitle(`✦ Telemetri Kosmik: ${guild.name} ✦`)
      .setDescription(
        `Laporan real-time status populasi dan struktur kekuasaan server Discord **${guild.name}**.\n` +
        `Data ini disinkronkan secara langsung dengan portal website **Amphoreus Universe**.`
      )
      .addFields(
        { name: "👤 Warga Semesta (Non-Bot)", value: `**${totalMembers}** (Online: **${activeMembers}**)`, inline: true },
        { name: "🤖 Bot Sentinel", value: `**${totalBots}** (Aktif: **${activeBots}**)`, inline: true },
        { name: "🛡️ Dewan Staff (Role GOD)", value: `**${staffCount}** Personel`, inline: true },
        { name: "📡 Total Saluran Sektor", value: `**${channels.length}** Saluran`, inline: true },
        { name: "🔒 Saluran Khusus", value: `**${channels.filter((c) => c.isSpecial).length}** Khusus / Admin`, inline: true },
        { name: "🌐 Status Sinkronisasi", value: isSynced ? "🟢 `Firestore Live Online`" : "🟡 `Local Ready`", inline: true },
        { name: "⚡ Latensi Gateway", value: `\`${ctx.client.ws.ping}ms\``, inline: true }
      )
      .setFooter({ text: `Amphoreus Universe Sentinel • Kelola koneksi dengan /connect, /disconnect, atau /reconnect` })
      .setTimestamp();

    if (guild.iconURL()) {
      embed.setThumbnail(guild.iconURL({ dynamic: true, size: 256 }));
    }

    await reply({ embeds: [embed] });
  } catch (error) {
    console.error("[ExecuteStats Error]:", error);
    await reply(`⚠️ Gagal memproses telemetri: ${error.message}`).catch(() => {});
  }
}
