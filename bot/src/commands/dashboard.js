import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  PermissionFlagsBits
} from "discord.js";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase.js";
import { CONFIG } from "../config.js";
import { requireGodAdmin } from "../utils/adminGuard.js";

/**
 * Checks whether a Discord user/member is authorized as Dewan Staff.
 */
async function verifyStaffAccess(user, member) {
  let isStaff = false;
  let staffTier = null;
  let staffSigil = null;

  // 1. Check Firestore `staff/{userId}`
  try {
    const staffSnap = await getDoc(doc(db, "staff", user.id));
    if (staffSnap.exists()) {
      const sData = staffSnap.data();
      isStaff = true;
      staffTier = sData.tier || "Demigod";
      staffSigil = sData.sigil || "✦";
    }
  } catch {
    // Fallback to Discord roles below
  }

  // 2. Check live Discord Staff roles
  if (!isStaff && member?.roles?.cache) {
    const roleNames = Array.from(member.roles.cache.values()).map((r) => r.name.toUpperCase());
    if (roleNames.some((n) => n.includes("PRIMO") || n.includes("PRIMORDIAL") || n.includes("GOD"))) {
      isStaff = true;
      staffTier = "Primordial";
      staffSigil = "✦";
    } else if (roleNames.some((n) => n.includes("TITAN"))) {
      isStaff = true;
      staffTier = "Titan";
      staffSigil = "⚝";
    } else if (roleNames.some((n) => n.includes("OLYMPUS") || n.includes("OLIMPUS") || n.includes("GUARDIAN"))) {
      isStaff = true;
      staffTier = "Olympus";
      staffSigil = "🛡";
    } else if (roleNames.some((n) => n.includes("DEMIGOD") || n.includes("ADMIN") || n.includes("STAFF"))) {
      isStaff = true;
      staffTier = "Demigod";
      staffSigil = "🜚";
    }
  }

  // 3. Fallback: Discord Administrator / ManageGuild permission
  if (!isStaff && member?.permissions) {
    if (
      member.permissions.has(PermissionFlagsBits.Administrator) ||
      member.permissions.has(PermissionFlagsBits.ManageGuild)
    ) {
      isStaff = true;
      staffTier = "Primordial";
      staffSigil = "✦";
    }
  }

  return { isStaff, staffTier, staffSigil };
}

/**
 * Handles `/dashboard` command — restricted strictly to Dewan Staff roles.
 * Generates a private, single-use 3-minute auto-login link directly to the Admin Dashboard.
 */
export async function executeDashboard(ctx) {
  if (!(await requireGodAdmin(ctx))) return;

  const isInteraction = typeof ctx.isChatInputCommand === "function";
  const user = isInteraction ? ctx.user : ctx.author;
  const member = ctx.member || null;
  const guild = ctx.guild || null;

  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply({ ephemeral: true });
  }

  const replyFn = async (payload) => {
    if (isInteraction) {
      if (ctx.deferred || ctx.replied) return ctx.editReply(payload);
      return ctx.reply({ ...payload, ephemeral: true });
    }
    return ctx.reply(payload);
  };

  try {
    const { isStaff, staffTier, staffSigil } = await verifyStaffAccess(user, member);

    if (!isStaff) {
      return replyFn({
        content:
          "🔒 **Akses Ditolak!**\nPerintah `/dashboard` hanya dapat diakses oleh **Dewan Staff Amphoreus Universe** (*Primordial, Titan, Olympus, Demigod*)."
      });
    }

    const baseUrl = CONFIG.websiteUrl;

    // For text-based fallback in a public channel, never leak a personal auto-login token publicly
    if (!isInteraction) {
      const publicRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setLabel("Buka Admin Dashboard")
          .setStyle(ButtonStyle.Link)
          .setEmoji("🚀")
          .setURL(`${baseUrl}/astral-gate/control/overview`)
      );
      return replyFn({
        content: `✦ Akses staff terverifikasi (**${staffTier}**). Gunakan slash command \`/dashboard\` untuk mendapatkan link *auto-login* pribadi, atau klik tombol di bawah:`,
        components: [publicRow]
      });
    }

    const avatarUrl = user.displayAvatarURL({ extension: "png", size: 256 });
    const displayName = member?.displayName || user.globalName || user.username;
    const adminLoginUrl = `${baseUrl}/admin/login`;
    const directUrl = `${baseUrl}/astral-gate/control/overview`;

    const embed = new EmbedBuilder()
      .setColor(0xE5BE59)
      .setAuthor({
        name: "ASTRAL CONTROL NEXUS // AKSES DEWAN STAFF",
        iconURL: guild?.iconURL({ extension: "png", size: 128 }) || avatarUrl
      })
      .setTitle("✦ Gerbang Admin Dashboard Siap Dibuka ✦")
      .setThumbnail(avatarUrl)
      .setDescription(
        `Halo **${displayName}**! Otoritas Dewan Staff kamu (**${staffTier}**) telah diverifikasi.\n\n` +
        `Klik tombol **Buka Admin Dashboard** di bawah untuk langsung menuju panel kendali **Amphoreus Universe** menggunakan otentikasi Discord OAuth2 resmi yang aman tanpa menyimpan kode sesi di database.`
      )
      .addFields(
        { name: "Staff Terverifikasi", value: `\`@${user.username}\``, inline: true },
        { name: "Tingkat Tier", value: `**${staffTier}**`, inline: true },
        { name: "Tujuan", value: "Admin Dashboard", inline: true }
      )
      .setFooter({ text: "Amphoreus Sentinel Bot • Direct Staff Portal" })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Buka Admin Dashboard")
        .setStyle(ButtonStyle.Link)
        .setEmoji("🚀")
        .setURL(adminLoginUrl),
      new ButtonBuilder()
        .setLabel("Portal Beranda")
        .setStyle(ButtonStyle.Link)
        .setEmoji("🌐")
        .setURL(baseUrl)
    );

    console.log(`[Dashboard] Issued direct dashboard portal link for Staff ${user.tag} (${staffTier})`);
    return replyFn({ embeds: [embed], components: [row] });
  } catch (err) {
    console.error("[Dashboard Command Error]:", err);
    return replyFn({
      content: `⚠️ Gagal menyiapkan akses Admin Dashboard: ${err.message}`
    });
  }
}
