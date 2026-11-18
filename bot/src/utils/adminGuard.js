import { EmbedBuilder } from "discord.js";

export const REQUIRED_ADMIN_ROLE_LABEL = "👑 • GOD";

/**
 * Strictly verifies whether a guild member holds the designated Admin role ("👑 • GOD").
 * Also permits the Discord server owner so the server founder is never locked out.
 */
export function hasGodAdminRole(member, guild = null) {
  if (!member) return false;
  if (guild && guild.ownerId && member.id === guild.ownerId) return true;

  const roles = member.roles?.cache;
  if (!roles) return false;

  return Array.from(roles.values()).some((role) => {
    const raw = (role.name || "").trim();
    const upper = raw.toUpperCase();
    // Exact match or flexible spacing around the bullet (e.g. "👑 • GOD", "👑•GOD", "👑 · GOD")
    if (raw === REQUIRED_ADMIN_ROLE_LABEL) return true;
    if (raw.includes("👑") && upper.includes("GOD") && !upper.includes("INACTIVE") && !upper.includes("DEMIGOD")) {
      return true;
    }
    return false;
  });
}

/**
 * Guards any Admin-only command. Sends a clear ephemeral warning if the caller lacks "👑 • GOD".
 * Returns true if authorized, false if blocked.
 */
export async function requireGodAdmin(ctx) {
  const isInteraction = typeof ctx.isChatInputCommand === "function";
  const member = ctx.member || null;
  const guild = ctx.guild || null;

  if (hasGodAdminRole(member, guild)) {
    return true;
  }

  const embed = new EmbedBuilder()
    .setColor(0xFB7185)
    .setTitle("🔒 Akses Khusus Admin Ditolak")
    .setDescription(
      `Maaf, perintah ini hanya dapat diakses oleh Admin yang memiliki role **${REQUIRED_ADMIN_ROLE_LABEL}**.\n\n` +
      `Jika kamu adalah anggota komunitas, ketik \`/help\` untuk melihat daftar perintah yang tersedia untuk Member.`
    )
    .setFooter({ text: `Amphoreus Sentinel Security • Wajib Role ${REQUIRED_ADMIN_ROLE_LABEL}` })
    .setTimestamp();

  if (isInteraction) {
    if (ctx.deferred || ctx.replied) {
      await ctx.editReply({ embeds: [embed] }).catch(() => {});
    } else {
      await ctx.reply({ embeds: [embed], ephemeral: true }).catch(() => {});
    }
  } else {
    await ctx.reply({ embeds: [embed] }).catch(() => {});
  }

  return false;
}
