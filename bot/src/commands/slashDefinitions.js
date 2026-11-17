import { SlashCommandBuilder, PermissionFlagsBits, REST, Routes } from "discord.js";
import { CONFIG } from "../config.js";

export const slashCommands = [
  new SlashCommandBuilder()
    .setName("connect")
    .setDescription("Hubungkan server Discord ini dengan website Amphoreus Universe (hanya 1x)")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("disconnect")
    .setDescription("Putus sambungan server Discord ini dari portal website Amphoreus Universe")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("reconnect")
    .setDescription("Dapatkan ulang seluruh data (staff, pengumuman 30hr, metrik) tanpa duplikasi")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("stats")
    .setDescription("Lihat telemetri real-time warga, bot, dewan staff, dan status sinkronisasi website"),

  new SlashCommandBuilder()
    .setName("announce")
    .setDescription("Siarkan maklumat ke Discord dan sinkronkan otomatis ke website")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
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
    .setDescription("Umumkan kenaikan pangkat anggota/staff ke Discord & website")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption((opt) =>
      opt
        .setName("member")
        .setDescription("Anggota yang dianugerahi kenaikan pangkat")
        .setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName("role")
        .setDescription("Nama pangkat / role baru (contoh: Primordial, Titan, Olympus, Demigod)")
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
    .setDescription("Kirim pesan resmi atas nama bot ke saluran tertentu")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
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
    .setDescription("Tampilkan panduan dan daftar lengkap perintah Amphoreus Sentinel Bot")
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
