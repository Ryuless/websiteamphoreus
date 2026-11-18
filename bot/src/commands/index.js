import { EmbedBuilder } from "discord.js";
import { executeStats } from "./stats.js";
import { executeConnect } from "./connect.js";
import { executeDisconnect } from "./disconnect.js";
import { executeReconnect } from "./reconnect.js";
import { executeAnnounce } from "./announce.js";
import { executePromote } from "./promote.js";
import { executeSay } from "./say.js";
import { executeLogin } from "./login.js";
import { executeDashboard } from "./dashboard.js";
import { executeInsights } from "./insights.js";
import { executeTopActivity } from "./topActivity.js";
import {
  executeClear,
  executeSlowmode,
  executeLock,
  executeAuditMember
} from "./adminTools.js";
import {
  executeActivityInfo,
  executeProfile,
  executeServerInfo,
  executeAvatar
} from "./memberCommands.js";
import { executeLeaderboard } from "./leaderboard.js";
import { REQUIRED_ADMIN_ROLE_LABEL } from "../utils/adminGuard.js";
import { CONFIG } from "../config.js";

function buildHelpEmbed(guild) {
  return new EmbedBuilder()
    .setColor(0xE5BE59)
    .setAuthor({
      name: `${guild?.name || "Amphoreus Universe"} // PANDUAN PERINTAH BOT`,
      iconURL: guild?.iconURL({ extension: "png", size: 128 }) || undefined
    })
    .setTitle("✦ DAFTAR PERINTAH AMPHOREUS SENTINEL BOT ✦")
    .setDescription(
      `Selamat datang di panduan **Amphoreus Sentinel Bot**.\n` +
      `⚠️ **Perhatian:** Seluruh perintah di kategori **Khusus Admin** hanya dapat diakses oleh admin yang memiliki role **${REQUIRED_ADMIN_ROLE_LABEL}**.`
    )
    .addFields(
      {
        name: "🌟 Perintah Member (Dapat Diakses Semua Anggota)",
        value:
          `• \`/leaderboard [kategori] [periode]\` — Leaderboard active member (*Chat & Voice*, *Chat Only*, *Voice Only*).\n` +
          `• \`/activity [member]\` — Lihat ringkasan aktivitas chat & voice.\n` +
          `• \`/profile [member]\` — Lihat profil member (tanggal join, umur akun, role & statistik).\n` +
          `• \`/serverinfo\` — Lihat informasi umum & statistik server komunitas.\n` +
          `• \`/avatar [member]\` — Tampilkan foto profil resolusi tinggi.\n` +
          `• \`/login <kode>\` — Verifikasi login akun Discord kamu ke portal website.\n` +
          `• \`/ping\` — Periksa latensi gateway bot.\n` +
          `• \`/help\` — Tampilkan daftar panduan perintah ini.`,
        inline: false
      },
      {
        name: `👑 Perintah Khusus Admin (Wajib Role "${REQUIRED_ADMIN_ROLE_LABEL}")`,
        value:
          `• \`/insights [harian|mingguan|bulanan]\` — Server insights lengkap (chat, join/leave, voice per VC & akumulasi).\n` +
          `• \`/top-activity [kategori] [periode]\` — Leaderboard detail Most Chat & Most Voice Active Members.\n` +
          `• \`/dashboard\` — Buka langsung Admin Dashboard website (auto-login privat).\n` +
          `• \`/audit-member <member>\` — Inspeksi mendalam data, izin, chat & voice suatu member.\n` +
          `• \`/clear <jumlah> [member]\` — Hapus massal 1–100 pesan di saluran saat ini.\n` +
          `• \`/slowmode <detik>\` — Atur/nonaktifkan slowmode saluran teks.\n` +
          `• \`/lock <lock|unlock> [alasan]\` — Kunci atau buka kembali saluran teks.\n` +
          `• \`/announce <pesan> [saluran]\` — Siarkan maklumat & sinkronkan ke website.\n` +
          `• \`/promote <member> <role> [catatan]\` — Umumkan kenaikan pangkat ke Discord & website.\n` +
          `• \`/say <pesan> [saluran]\` — Kirim pesan resmi atas nama bot.\n` +
          `• \`/stats\` — Lihat telemetri real-time & sinkronisasi website.\n` +
          `• \`/connect\` | \`/reconnect\` | \`/disconnect\` — Kelola koneksi & sinkronisasi server ke website.`,
        inline: false
      }
    )
    .setFooter({
      text: `Seluruh perintah Admin dilindungi role "${REQUIRED_ADMIN_ROLE_LABEL}" • Realtime Firestore Sync`
    })
    .setTimestamp();
}

/**
 * Handles Discord Slash Command interactions (/)
 */
export async function handleInteraction(interaction) {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  try {
    switch (commandName) {
      // Admin-only commands (guarded by 👑 • GOD)
      case "insights":
        await executeInsights(interaction);
        break;

      case "top-activity":
        await executeTopActivity(interaction);
        break;

      case "dashboard":
        await executeDashboard(interaction);
        break;

      case "audit-member":
        await executeAuditMember(interaction);
        break;

      case "clear":
        await executeClear(interaction);
        break;

      case "slowmode":
        await executeSlowmode(interaction);
        break;

      case "lock":
        await executeLock(interaction);
        break;

      case "connect":
        await executeConnect(interaction);
        break;

      case "disconnect":
        await executeDisconnect(interaction);
        break;

      case "reconnect":
        await executeReconnect(interaction);
        break;

      case "stats":
        await executeStats(interaction);
        break;

      case "announce":
        await executeAnnounce(interaction);
        break;

      case "promote":
        await executePromote(interaction);
        break;

      case "say":
        await executeSay(interaction);
        break;

      // Member-accessible commands
      case "leaderboard":
        await executeLeaderboard(interaction);
        break;

      case "activity":
        await executeActivityInfo(interaction);
        break;

      case "profile":
        await executeProfile(interaction);
        break;

      case "serverinfo":
        await executeServerInfo(interaction);
        break;

      case "avatar":
        await executeAvatar(interaction);
        break;

      case "login":
        await executeLogin(interaction);
        break;

      case "ping":
        await interaction.reply({
          content: `🏓 Pong! Latensi Gateway: **${interaction.client.ws.ping}ms**`
        });
        break;

      case "help":
        await interaction.reply({
          embeds: [buildHelpEmbed(interaction.guild)]
        });
        break;

      default:
        break;
    }
  } catch (err) {
    console.error(`[Interaction Error: /${commandName}]:`, err);
    const errorMsg = `⚠️ Terjadi kesalahan saat mengeksekusi command \`/${commandName}\`: ${err.message}`;
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: errorMsg }).catch(() => {});
    } else {
      await interaction.reply({ content: errorMsg, ephemeral: true }).catch(() => {});
    }
  }
}

/**
 * Handles text-based commands (supports both '/' and '!' prefix for smooth fallback)
 */
export async function handleCommand(message) {
  if (message.author.bot) return;

  const content = message.content.trim();
  let prefixUsed = null;

  if (content.startsWith(CONFIG.prefix)) {
    prefixUsed = CONFIG.prefix;
  } else if (content.startsWith("!")) {
    prefixUsed = "!";
  } else {
    return;
  }

  const args = content.slice(prefixUsed.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  try {
    switch (command) {
      // Admin-only commands
      case "insights":
      case "insight":
        await executeInsights(message, args);
        break;

      case "top-activity":
      case "topactivity":
        await executeTopActivity(message, args);
        break;

      case "dashboard":
      case "admin":
      case "panel":
        await executeDashboard(message);
        break;

      case "audit-member":
      case "audit":
        await executeAuditMember(message);
        break;

      case "clear":
      case "purge":
        await executeClear(message, args);
        break;

      case "slowmode":
        await executeSlowmode(message, args);
        break;

      case "lock":
        await executeLock(message, args);
        break;

      case "connect":
      case "koneksi":
      case "link":
        await executeConnect(message, args);
        break;

      case "disconnect":
      case "putus":
      case "unlink":
        await executeDisconnect(message, args);
        break;

      case "reconnect":
      case "resync":
      case "relink":
        await executeReconnect(message, args);
        break;

      case "stats":
      case "telemetry":
      case "status":
        await executeStats(message);
        break;

      case "announce":
      case "maklumat":
        await executeAnnounce(message, args);
        break;

      case "promote":
      case "pangkat":
        await executePromote(message, args);
        break;

      case "say":
      case "kirim":
        await executeSay(message, args);
        break;

      // Member commands
      case "leaderboard":
      case "lb":
      case "top":
        await executeLeaderboard(message, args);
        break;

      case "activity":
      case "aktivitas":
        await executeActivityInfo(message);
        break;

      case "profile":
      case "profil":
        await executeProfile(message);
        break;

      case "serverinfo":
        await executeServerInfo(message);
        break;

      case "avatar":
        await executeAvatar(message);
        break;

      case "login":
      case "masuk":
      case "verify":
        await executeLogin(message, args);
        break;

      case "ping":
        await message.reply(`🏓 Pong! Latensi Gateway: **${message.client.ws.ping}ms**`);
        break;

      case "help":
      case "bantuan":
        await message.reply({ embeds: [buildHelpEmbed(message.guild)] });
        break;

      default:
        break;
    }
  } catch (err) {
    console.error(`[Command Error: ${prefixUsed}${command}]:`, err);
    await message.reply(`⚠️ Terjadi kesalahan saat mengeksekusi command: ${err.message}`).catch(() => {});
  }
}
