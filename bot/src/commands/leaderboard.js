import { EmbedBuilder } from "discord.js";
import { getActivityLeaderboards, formatDuration } from "../services/analyticsService.js";
import { CONFIG } from "../config.js";

/**
 * Member-accessible (`/leaderboard`): Active Member Leaderboard by:
 * - combined (Chat & Voice)
 * - chat (Chat Only)
 * - voice (Voice Only)
 */
export async function executeLeaderboard(ctx, args = []) {
  const isInteraction = typeof ctx.isChatInputCommand === "function";
  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply();
  }

  let category = "combined"; // 'combined' | 'chat' | 'voice'
  let period = "all"; // 'all' | 'daily' | 'weekly' | 'monthly'

  if (isInteraction) {
    category = ctx.options.getString("kategori") || "combined";
    period = ctx.options.getString("periode") || "all";
  } else {
    const a0 = (args[0] || "combined").toLowerCase();
    const a1 = (args[1] || "all").toLowerCase();
    if (["chat", "pesan"].includes(a0)) category = "chat";
    else if (["voice", "vc"].includes(a0)) category = "voice";
    else category = "combined";

    if (["daily", "harian"].includes(a1)) period = "daily";
    else if (["weekly", "mingguan"].includes(a1)) period = "weekly";
    else if (["monthly", "bulanan"].includes(a1)) period = "monthly";
  }

  const periodLabels = {
    all: "Sepanjang Waktu",
    daily: "Harian (Hari Ini)",
    weekly: "Mingguan (7 Hari)",
    monthly: "Bulanan (30 Hari)"
  };

  const callerId = isInteraction ? ctx.user.id : ctx.author.id;

  try {
    const {
      topCombined,
      topChat,
      topVoice,
      rankedCombined,
      rankedChat,
      rankedVoice
    } = await getActivityLeaderboards(period, 10);

    const list =
      category === "chat"
        ? topChat
        : category === "voice"
        ? topVoice
        : topCombined;

    const fullRanked =
      category === "chat"
        ? rankedChat
        : category === "voice"
        ? rankedVoice
        : rankedCombined;

    const callerRankIdx = fullRanked.findIndex((m) => m.userId === callerId);
    const callerEntry = callerRankIdx >= 0 ? fullRanked[callerRankIdx] : null;

    const categoryMeta =
      category === "chat"
        ? { title: "💬 Leaderboard Chat Only", color: 0x38BDF8 }
        : category === "voice"
        ? { title: "🎙️ Leaderboard Voice Only", color: 0xC084FC }
        : { title: "🏆 Leaderboard Active Member (Chat & Voice)", color: 0xE5BE59 };

    const lines =
      list.length > 0
        ? list
            .map((m, idx) => {
              const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `**#${idx + 1}**`;
              const liveVc = m.inVoiceNow && m.currentVoiceChannel ? ` • \`🔴 VC: ${m.currentVoiceChannel}\`` : "";

              if (category === "chat") {
                return `${medal} <@${m.userId}> — **${m.periodMessages.toLocaleString("id-ID")}** chat${liveVc}`;
              }
              if (category === "voice") {
                return `${medal} <@${m.userId}> — **${formatDuration(m.periodVoiceSeconds)}** (${m.voiceSessions} sesi)${liveVc}`;
              }
              return `${medal} <@${m.userId}> — **${m.combinedScore.toLocaleString("id-ID")} pts** (💬 ${m.periodMessages.toLocaleString("id-ID")} • 🎙️ ${formatDuration(m.periodVoiceSeconds)})${liveVc}`;
            })
            .join("\n")
        : "*Belum ada data aktivitas member tercatat pada periode ini.*";

    let selfSummary = "Kamu belum masuk peringkat untuk kategori & periode ini.";
    if (callerEntry) {
      if (category === "chat") {
        selfSummary = `Peringkat Kamu: **#${callerRankIdx + 1}** (${callerEntry.periodMessages.toLocaleString("id-ID")} chat)`;
      } else if (category === "voice") {
        selfSummary = `Peringkat Kamu: **#${callerRankIdx + 1}** (${formatDuration(callerEntry.periodVoiceSeconds)})`;
      } else {
        selfSummary = `Peringkat Kamu: **#${callerRankIdx + 1}** (${callerEntry.combinedScore.toLocaleString("id-ID")} pts • 💬 ${callerEntry.periodMessages} • 🎙️ ${formatDuration(callerEntry.periodVoiceSeconds)})`;
      }
    }

    const embed = new EmbedBuilder()
      .setColor(categoryMeta.color)
      .setAuthor({
        name: `${ctx.guild?.name || "Amphoreus Universe"} // LEADERBOARD`,
        iconURL: ctx.guild?.iconURL({ extension: "png", size: 128 }) || undefined
      })
      .setTitle(`${categoryMeta.title} — ${periodLabels[period]}`)
      .setDescription(`${lines.slice(0, 3800)}\n\n✦ ${selfSummary}`)
      .setFooter({
        text: `Lihat versi interaktif di ${CONFIG.websiteUrl}/leaderboard`
      })
      .setTimestamp();

    if (isInteraction) await ctx.editReply({ embeds: [embed] });
    else await ctx.reply({ embeds: [embed] });
  } catch (err) {
    console.error("[Leaderboard Command Error]:", err);
    const errMsg = `⚠️ Gagal memuat leaderboard: ${err.message}`;
    if (isInteraction) await ctx.editReply({ content: errMsg });
    else await ctx.reply(errMsg);
  }
}
