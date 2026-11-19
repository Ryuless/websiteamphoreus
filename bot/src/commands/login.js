import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from "discord.js";
import { CONFIG } from "../config.js";

/**
 * Handles `/login` command.
 * Directs users to the official Discord OAuth2 one-click login on the website.
 * Zero database writes & zero temporary session codes stored in Firestore.
 */
export async function executeLogin(ctx) {
  const isInteraction = typeof ctx.isChatInputCommand === "function";
  const user = isInteraction ? ctx.user : ctx.author;
  const avatarUrl = user.displayAvatarURL({ extension: "png", size: 256 });
  const baseUrl = CONFIG.websiteUrl;

  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setAuthor({
      name: "AMPHOREUS UNIVERSE // PORTAL LOGIN",
      iconURL: avatarUrl
    })
    .setTitle("🌐 Masuk ke Website Amphoreus Universe")
    .setThumbnail(avatarUrl)
    .setDescription(
      `Halo **${user.globalName || user.username}**!\n\n` +
      `Website **Amphoreus Universe** menggunakan protokol **Discord OAuth2 Resmi**.\n\n` +
      `✦ **1-Klik Instan:** Langsung terhubung dalam hitungan detik.\n` +
      `✦ **Aman & Ringan:** Tanpa perlu membuat atau menyimpan kode sesi login di database Firestore.\n` +
      `✦ **Sinkronisasi Otomatis:** Profil, avatar, dan status Dewan Staff langsung terdeteksi.\n\n` +
      `Klik tombol **Buka Portal Website** di bawah untuk langsung login!`
    )
    .setFooter({ text: "Amphoreus Sentinel Bot • Direct OAuth2 Portal" })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel("Buka Portal Website")
      .setStyle(ButtonStyle.Link)
      .setEmoji("🌐")
      .setURL(baseUrl)
  );

  if (isInteraction) {
    if (ctx.deferred || ctx.replied) return ctx.editReply({ embeds: [embed], components: [row] });
    return ctx.reply({ embeds: [embed], components: [row], ephemeral: true });
  }
  return ctx.reply({ embeds: [embed], components: [row] });
}
