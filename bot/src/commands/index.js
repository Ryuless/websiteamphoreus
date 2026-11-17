import { executeStats } from "./stats.js";
import { executeConnect } from "./connect.js";
import { executeDisconnect } from "./disconnect.js";
import { executeReconnect } from "./reconnect.js";
import { executeAnnounce } from "./announce.js";
import { executePromote } from "./promote.js";
import { executeSay } from "./say.js";
import { executeLogin } from "./login.js";
import { CONFIG } from "../config.js";

const HELP_MESSAGE =
  `✦ **DAFTAR PERINTAH AMPHOREUS SENTINEL BOT** ✦\n\n` +
  `• \`/login <kode>\`: Verifikasi login akun Discord kamu ke portal website secara instan.\n` +
  `• \`/connect\`: Hubungkan server Discord ini dengan website (hanya 1x per server).\n` +
  `• \`/disconnect\`: Putus sambungan server Discord ini dari portal website.\n` +
  `• \`/reconnect\`: Dapatkan ulang seluruh data (staff, pengumuman 30hr, metrik) tanpa duplikasi.\n` +
  `• \`/stats\`: Lihat telemetri real-time warga (tanpa bot), bot, dewan staff, dan saluran.\n` +
  `• \`/announce [saluran] <pesan>\`: Siarkan maklumat ke saluran dan sinkronkan ke website.\n` +
  `• \`/promote @user <role> [catatan]\`: Umumkan kenaikan pangkat anggota/staff ke Discord & website.\n` +
  `• \`/say [saluran] <pesan>\`: Kirim pesan atas nama bot di saluran tertentu.\n` +
  `• \`/ping\`: Periksa latensi gateway bot.\n` +
  `• \`/help\`: Tampilkan panduan dan daftar perintah ini.\n\n` +
  `*Website langsung memperbarui seluruh tampilan secara realtime via Firebase Firestore!*`;

/**
 * Handles Discord Slash Command interactions (/)
 */
export async function handleInteraction(interaction) {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  try {
    switch (commandName) {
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
          content: HELP_MESSAGE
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
        await message.reply(HELP_MESSAGE);
        break;

      default:
        break;
    }
  } catch (err) {
    console.error(`[Command Error: ${prefixUsed}${command}]:`, err);
    await message.reply(`⚠️ Terjadi kesalahan saat mengeksekusi perintah \`${prefixUsed}${command}\`: ${err.message}`).catch(() => {});
  }
}
