import { EmbedBuilder } from "discord.js";
import { requireGodAdmin, REQUIRED_ADMIN_ROLE_LABEL } from "../utils/adminGuard.js";
import { getActivityLeaderboards, formatDuration } from "../services/analyticsService.js";

function formatShortTime(iso) {
  if (!iso) return "-";
  const unix = Math.floor(new Date(iso).getTime() / 1000);
  if (isNaN(unix)) return "-";
  return `<t:${unix}:R>`;
}

/**
 * Admin-only (`/top-activity`): Ultra-detailed Most Chat Active & Most Voice Active Members.
 */
export async function executeTopActivity(ctx, args = []) {
  const allowed = await requireGodAdmin(ctx);
  if (!allowed) return;

  const isInteraction = typeof ctx.isChatInputCommand === "function";
  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply();
  }

  let category = "all"; // 'all' | 'chat' | 'voice'
  let period = "all"; // 'all' | 'daily' | 'weekly' | 'monthly'

  if (isInteraction) {
    category = ctx.options.getString("kategori") || "all";
    period = ctx.options.getString("periode") || "all";
  } else {
    const a0 = (args[0] || "all").toLowerCase();
    const a1 = (args[1] || "all").toLowerCase();
    if (["chat", "voice"].includes(a0)) category = a0;
    if (["daily", "harian"].includes(a1)) period = "daily";
    else if (["weekly", "mingguan"].includes(a1)) period = "weekly";
    else if (["monthly", "bulanan"].includes(a1)) period = "monthly";
  }

  const periodLabels = {
    all: "Sepanjang Waktu (All-Time)",
    daily: "Harian (Hari Ini)",
    weekly: "Mingguan (7 Hari Terakhir)",
    monthly: "Bulanan (30 Hari Terakhir)"
  };

  try {
    const limit = category === "all" ? 7 : 10;
    const { topChat, topVoice, totalTrackedMembers } = await getActivityLeaderboards(period, limit);
    const guild = ctx.guild;

    const totalTopChatMsgs = topChat.reduce((sum, m) => sum + m.periodMessages, 0);
    const totalTopVoiceSecs = topVoice.reduce((sum, m) => sum + m.periodVoiceSeconds, 0);

    const embeds = [];

    if (category === "all" || category === "chat") {
      const chatLines =
        topChat.length > 0
          ? topChat
              .map((m, i) => {
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `**#${i + 1}**`;
                const share = totalTopChatMsgs > 0 ? Math.round((m.periodMessages / totalTopChatMsgs) * 100) : 0;
                return (
                  `${medal} <@${m.userId}> (\`${m.username}\`)\n` +
                  `┗ 💬 **${m.periodMessages.toLocaleString("id-ID")}** pesan (${share}% dari top) • All-Time: **${m.totalMessages.toLocaleString("id-ID")}**\n` +
                  `┗ 📌 Favorit: \`#${m.favTextChannel}\` • Terakhir chat: ${formatShortTime(m.lastChatAt)}`
                );
              })
              .join("\n\n")
          : "*Belum ada data aktivitas chat untuk periode ini.*";

      embeds.push(
        new EmbedBuilder()
          .setColor(0x38BDF8)
          .setAuthor({
            name: `${guild?.name || "Amphoreus Universe"} // DETAILED CHAT LEADERBOARD`,
            iconURL: guild?.iconURL({ extension: "png", size: 128 }) || undefined
          })
          .setTitle(`💬 Most Chat Active Members — ${periodLabels[period]}`)
          .setDescription(chatLines.slice(0, 4000))
          .setFooter({
            text: `Total Member Terpantau: ${totalTrackedMembers} • Khusus Admin (${REQUIRED_ADMIN_ROLE_LABEL})`
          })
          .setTimestamp()
      );
    }

    if (category === "all" || category === "voice") {
      const voiceLines =
        topVoice.length > 0
          ? topVoice
              .map((m, i) => {
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `**#${i + 1}**`;
                const share = totalTopVoiceSecs > 0 ? Math.round((m.periodVoiceSeconds / totalTopVoiceSecs) * 100) : 0;
                const liveTag = m.inVoiceNow ? " `🔴 LIVE VC`" : "";
                return (
                  `${medal} <@${m.userId}> (\`${m.username}\`)${liveTag}\n` +
                  `┗ 🎙️ **${formatDuration(m.periodVoiceSeconds)}** (${share}% dari top • ${m.voiceSessions} sesi) • All-Time: **${formatDuration(m.totalVoiceSeconds)}**\n` +
                  `┗ 🔊 VC Favorit: \`${m.favVoiceChannel}\` • Terakhir VC: ${formatShortTime(m.lastVoiceAt)}`
                );
              })
              .join("\n\n")
          : "*Belum ada data durasi voice untuk periode ini.*";

      embeds.push(
        new EmbedBuilder()
          .setColor(0xE5BE59)
          .setAuthor({
            name: `${guild?.name || "Amphoreus Universe"} // DETAILED VOICE LEADERBOARD`,
            iconURL: guild?.iconURL({ extension: "png", size: 128 }) || undefined
          })
          .setTitle(`🎙️ Most Voice Active Members — ${periodLabels[period]}`)
          .setDescription(voiceLines.slice(0, 4000))
          .setFooter({
            text: `Akumulasi Top Voice: ${formatDuration(totalTopVoiceSecs)} • Khusus Admin (${REQUIRED_ADMIN_ROLE_LABEL})`
          })
          .setTimestamp()
      );
    }

    if (isInteraction) {
      await ctx.editReply({ embeds });
    } else {
      await ctx.reply({ embeds });
    }
  } catch (err) {
    console.error("[TopActivity Error]:", err);
    const errMsg = `⚠️ Gagal memuat leaderboard aktivitas: ${err.message}`;
    if (isInteraction) await ctx.editReply({ content: errMsg });
    else await ctx.reply(errMsg);
  }
}
