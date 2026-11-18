import { EmbedBuilder } from "discord.js";
import { requireGodAdmin, REQUIRED_ADMIN_ROLE_LABEL } from "../utils/adminGuard.js";
import { getServerInsights, formatDuration } from "../services/analyticsService.js";

/**
 * Admin-only (`/insights`): Comprehensive Server Insights (daily / weekly / monthly).
 * Shows chat activity, member join/leave, total voice accumulation, and per-voice-channel duration breakdown.
 */
export async function executeInsights(ctx, args = []) {
  const allowed = await requireGodAdmin(ctx);
  if (!allowed) return;

  const isInteraction = typeof ctx.isChatInputCommand === "function";
  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply();
  }

  let period = "daily";
  if (isInteraction) {
    period = ctx.options.getString("periode") || "daily";
  } else {
    const raw = (args[0] || "daily").toLowerCase();
    if (["mingguan", "weekly", "week", "7d"].includes(raw)) period = "weekly";
    else if (["bulanan", "monthly", "month", "30d"].includes(raw)) period = "monthly";
    else period = "daily";
  }

  const periodLabel =
    period === "monthly"
      ? "Bulanan (30 Hari Terakhir)"
      : period === "weekly"
      ? "Mingguan (7 Hari Terakhir)"
      : "Harian (Hari Ini)";

  try {
    const data = await getServerInsights(period);
    const guild = ctx.guild;

    const topTextStr =
      data.topTextChannels.length > 0
        ? data.topTextChannels
            .map((ch, idx) => `**${idx + 1}.** \`#${ch.name}\` — **${ch.count.toLocaleString("id-ID")}** pesan`)
            .join("\n")
        : "*Belum ada aktivitas chat tercatat pada periode ini.*";

    const voiceBreakdownStr =
      data.voiceChannelsBreakdown.length > 0
        ? data.voiceChannelsBreakdown
            .slice(0, 12)
            .map((vc, idx) => {
              const pct =
                data.totalVoiceSeconds > 0
                  ? Math.round((vc.seconds / data.totalVoiceSeconds) * 100)
                  : 0;
              return `**${idx + 1}.** 🔊 \`${vc.name}\` — **${formatDuration(vc.seconds)}** (${pct}% • ${vc.sessions} sesi)`;
            })
            .join("\n")
        : "*Belum ada aktivitas voice channel tercatat pada periode ini.*";

    const netSign = data.netGrowth > 0 ? `+${data.netGrowth}` : `${data.netGrowth}`;

    const embed = new EmbedBuilder()
      .setColor(0x38BDF8)
      .setAuthor({
        name: `${guild?.name || "Amphoreus Universe"} // SERVER INSIGHTS`,
        iconURL: guild?.iconURL({ extension: "png", size: 128 }) || undefined
      })
      .setTitle(`📊 Server Insights — ${periodLabel}`)
      .setDescription(
        `Rentang Data: \`${data.dateRange}\` (WIB)\n` +
        `Total Member Saat Ini: **${guild?.memberCount?.toLocaleString("id-ID") || "-"}** | Sedang di Voice: **${data.activeVoiceNow}** orang`
      )
      .addFields(
        {
          name: "💬 Aktivitas Chat",
          value:
            `• Total Pesan: **${data.totalMessages.toLocaleString("id-ID")}**\n` +
            `• Rata-rata/Hari: **${data.avgMessagesPerDay.toLocaleString("id-ID")}** pesan\n` +
            `• Member Aktif Chat: **${data.uniqueChatUsersCount}** akun\n` +
            `• Jam Tersibuk: **${data.peakHour || "-"}** (${data.peakHourCount} pesan)`,
          inline: true
        },
        {
          name: "👥 Pertumbuhan Member",
          value:
            `• Member Join: **+${data.totalJoins}**\n` +
            `• Member Leave: **-${data.totalLeaves}**\n` +
            `• Pertumbuhan Bersih: **${netSign}**\n` +
            `• Member Aktif Voice: **${data.uniqueVoiceUsersCount}** akun`,
          inline: true
        },
        {
          name: "🎙️ Akumulasi Voice Activity (Semua Channel)",
          value:
            `• Total Durasi Gabungan: **${formatDuration(data.totalVoiceSeconds)}** (${Math.round(data.totalVoiceSeconds / 60)} menit)\n` +
            `• Total Sesi Voice: **${data.totalVoiceSessions}** sesi\n` +
            `• Channel Voice Terpakai: **${data.voiceChannelsBreakdown.length}** channel`,
          inline: false
        },
        {
          name: "🔊 Durasi Voice Per Voice Channel",
          value: voiceBreakdownStr.slice(0, 1020),
          inline: false
        },
        {
          name: "🔥 Top Saluran Teks Teraktif",
          value: topTextStr.slice(0, 1020),
          inline: false
        }
      )
      .setFooter({
        text: `Khusus Admin (${REQUIRED_ADMIN_ROLE_LABEL}) • Realtime Sync ke Admin Dashboard`
      })
      .setTimestamp();

    if (isInteraction) {
      await ctx.editReply({ embeds: [embed] });
    } else {
      await ctx.reply({ embeds: [embed] });
    }
  } catch (err) {
    console.error("[Insights Command Error]:", err);
    const errMsg = `⚠️ Gagal memuat server insights: ${err.message}`;
    if (isInteraction) await ctx.editReply({ content: errMsg });
    else await ctx.reply(errMsg);
  }
}
