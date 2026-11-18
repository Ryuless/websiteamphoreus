import { SlashCommandBuilder, REST, Routes } from "discord.js";
import { CONFIG } from "../config.js";

export const slashCommands = [
  // ======================== ADMIN COMMANDS (Role: 👑 • GOD) ========================
  new SlashCommandBuilder()
    .setName("insights")
    .setDescription("[Admin 👑 • GOD] Server Insights lengkap (chat, join/leave, durasi voice per VC & total)")
    .addStringOption((opt) =>
      opt
        .setName("periode")
        .setDescription("Rentang waktu analisis server")
        .setRequired(false)
        .addChoices(
          { name: "Harian (Hari Ini)", value: "daily" },
          { name: "Mingguan (7 Hari Terakhir)", value: "weekly" },
          { name: "Bulanan (30 Hari Terakhir)", value: "monthly" }
        )
    ),

  new SlashCommandBuilder()
    .setName("top-activity")
    .setDescription("[Admin 👑 • GOD] Most Chat & Most Voice Active Members secara detail")
    .addStringOption((opt) =>
      opt
        .setName("kategori")
        .setDescription("Pilih kategori leaderboard")
        .setRequired(false)
        .addChoices(
          { name: "Semua (Chat & Voice)", value: "all" },
          { name: "Most Chat Active", value: "chat" },
          { name: "Most Voice Active", value: "voice" }
        )
    )
    .addStringOption((opt) =>
      opt
        .setName("periode")
        .setDescription("Periode perhitungan aktivitas")
        .setRequired(false)
        .addChoices(
          { name: "Sepanjang Waktu (All-Time)", value: "all" },
          { name: "Harian (Hari Ini)", value: "daily" },
          { name: "Mingguan (7 Hari Terakhir)", value: "weekly" },
          { name: "Bulanan (30 Hari Terakhir)", value: "monthly" }
        )
    ),

  new SlashCommandBuilder()
    .setName("dashboard")
    .setDescription("[Admin 👑 • GOD] Buka langsung Admin Dashboard Website dengan auto-login"),

  new SlashCommandBuilder()
    .setName("audit-member")
    .setDescription("[Admin 👑 • GOD] Inspeksi mendalam profil, role, chat & voice suatu member")
    .addUserOption((opt) =>
      opt
        .setName("member")
        .setDescription("Member yang ingin diinspeksi")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("clear")
    .setDescription("[Admin 👑 • GOD] Hapus massal 1-100 pesan di saluran saat ini")
    .addIntegerOption((opt) =>
      opt
        .setName("jumlah")
        .setDescription("Jumlah pesan yang dihapus (1 - 100)")
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true)
    )
    .addUserOption((opt) =>
      opt
        .setName("member")
        .setDescription("Filter hapus pesan milik member tertentu (opsional)")
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("slowmode")
    .setDescription("[Admin 👑 • GOD] Atur atau matikan slowmode pada saluran saat ini")
    .addIntegerOption((opt) =>
      opt
        .setName("detik")
        .setDescription("Jeda dalam detik (0 = nonaktif, maks 21600)")
        .setMinValue(0)
        .setMaxValue(21600)
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("lock")
    .setDescription("[Admin 👑 • GOD] Kunci atau buka kembali saluran teks untuk @everyone")
    .addStringOption((opt) =>
      opt
        .setName("aksi")
        .setDescription("Pilih kunci atau buka saluran")
        .setRequired(true)
        .addChoices(
          { name: "🔒 Kunci Saluran", value: "lock" },
          { name: "🔓 Buka Saluran", value: "unlock" }
        )
    )
    .addStringOption((opt) =>
      opt
        .setName("alasan")
        .setDescription("Alasan penguncian/pembukaan saluran (opsional)")
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("connect")
    .setDescription("[Admin 👑 • GOD] Hubungkan server Discord ini dengan website (hanya 1x)"),

  new SlashCommandBuilder()
    .setName("disconnect")
    .setDescription("[Admin 👑 • GOD] Putus sambungan server Discord ini dari portal website"),

  new SlashCommandBuilder()
    .setName("reconnect")
    .setDescription("[Admin 👑 • GOD] Sinkronkan ulang seluruh data website tanpa duplikasi"),

  new SlashCommandBuilder()
    .setName("stats")
    .setDescription("[Admin 👑 • GOD] Lihat telemetri real-time warga, bot, dewan staff & website"),

  new SlashCommandBuilder()
    .setName("announce")
    .setDescription("[Admin 👑 • GOD] Siarkan maklumat ke Discord dan sinkronkan ke website")
    .addStringOption((opt) =>
      opt
        .setName("pesan")
        .setDescription("Isi pengumuman / maklumat resmi dewan")
        .setRequired(true)
    )
    .addChannelOption((opt) =>
      opt
        .setName("saluran")
        .setDescription("Saluran tujuan siaran (opsional)")
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("promote")
    .setDescription("[Admin 👑 • GOD] Umumkan kenaikan pangkat anggota/staff ke Discord & website")
    .addUserOption((opt) =>
      opt
        .setName("member")
        .setDescription("Anggota yang dianugerahi kenaikan pangkat")
        .setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName("role")
        .setDescription("Nama pangkat / role baru (contoh: Primordial, Titan, Olympus, Demigod, Godling)")
        .setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName("catatan")
        .setDescription("Catatan jasa atau mandat dewan")
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("say")
    .setDescription("[Admin 👑 • GOD] Kirim pesan resmi atas nama bot ke saluran tertentu")
    .addStringOption((opt) =>
      opt
        .setName("pesan")
        .setDescription("Isi pesan yang ingin dikirimkan")
        .setRequired(true)
    )
    .addChannelOption((opt) =>
      opt
        .setName("saluran")
        .setDescription("Saluran tujuan (opsional)")
        .setRequired(false)
    ),

  // ======================== MEMBER COMMANDS (PUBLIC) ========================
  new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Lihat leaderboard active member (Chat & Voice, Chat Only, atau Voice Only)")
    .addStringOption((opt) =>
      opt
        .setName("kategori")
        .setDescription("Pilih kategori leaderboard")
        .setRequired(false)
        .addChoices(
          { name: "🏆 Chat & Voice (Gabungan)", value: "combined" },
          { name: "💬 Chat Only", value: "chat" },
          { name: "🎙️ Voice Only", value: "voice" }
        )
    )
    .addStringOption((opt) =>
      opt
        .setName("periode")
        .setDescription("Rentang waktu leaderboard")
        .setRequired(false)
        .addChoices(
          { name: "Sepanjang Waktu (All-Time)", value: "all" },
          { name: "Harian (Hari Ini)", value: "daily" },
          { name: "Mingguan (7 Hari)", value: "weekly" },
          { name: "Bulanan (30 Hari)", value: "monthly" }
        )
    ),

  new SlashCommandBuilder()
    .setName("activity")
    .setDescription("Lihat ringkasan aktivitas chat dan voice kamu atau member lain")
    .addUserOption((opt) =>
      opt
        .setName("member")
        .setDescription("Member yang ingin dilihat aktivitasnya (opsional)")
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("profile")
    .setDescription("Lihat kartu profil member (tanggal join, umur akun, role & aktivitas)")
    .addUserOption((opt) =>
      opt
        .setName("member")
        .setDescription("Member yang ingin dilihat profilnya (opsional)")
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("Lihat informasi umum dan statistik komunitas Amphoreus Universe"),

  new SlashCommandBuilder()
    .setName("avatar")
    .setDescription("Tampilkan foto profil resolusi tinggi kamu atau member lain")
    .addUserOption((opt) =>
      opt
        .setName("member")
        .setDescription("Member yang ingin dilihat avatarnya (opsional)")
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("login")
    .setDescription("Verifikasi login akun Discord kamu ke portal website Amphoreus Universe")
    .addStringOption((opt) =>
      opt
        .setName("kode")
        .setDescription("Kode login yang tampil di website (contoh: AMP-4829)")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Periksa latensi gateway Discord Bot"),

  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Tampilkan panduan lengkap perintah Member & Admin Amphoreus Sentinel Bot")
];

/**
 * Registers application slash commands globally ONLY and clears any legacy guild-specific copies
 * so Discord never displays duplicate (/) commands.
 */
export async function registerSlashCommands(client) {
  if (!CONFIG.token || !CONFIG.clientId) {
    console.warn("[Slash Registration] Token or Client ID missing, skipping registration.");
    return;
  }

  const rest = new REST({ version: "10" }).setToken(CONFIG.token);
  const commandsJson = slashCommands.map((cmd) => cmd.toJSON());

  try {
    console.log(`[Slash Commands] Registering ${commandsJson.length} application (/) commands globally...`);
    await rest.put(Routes.applicationCommands(CONFIG.clientId), {
      body: commandsJson
    });
    console.log(`[Slash Commands] Successfully registered global (/) commands!`);

    // Clear guild-specific command copies to eliminate duplicate (/) entries in Discord
    for (const guild of client.guilds.cache.values()) {
      try {
        await rest.put(Routes.applicationGuildCommands(CONFIG.clientId, guild.id), {
          body: []
        });
        console.log(`[Slash Commands] Cleared duplicate guild-specific (/) commands for: ${guild.name}`);
      } catch (guildErr) {
        console.warn(`[Slash Commands Guild Note]: Could not clear guild commands for ${guild.name}:`, guildErr.message);
      }
    }
  } catch (error) {
    console.error("[Slash Commands Error] Failed to register application commands:", error);
  }
}
