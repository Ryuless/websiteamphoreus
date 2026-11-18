import crypto from "crypto";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  PermissionFlagsBits
} from "discord.js";
import { doc, getDoc, setDoc } from "firebase/firestore";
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

    // Generate cryptographically secure single-use auto-login token (valid for 3 minutes)
    const token = `DASH-${crypto.randomBytes(18).toString("hex")}`;
    const avatarUrl = user.displayAvatarURL({ extension: "png", size: 256 });
    const displayName = member?.displayName || user.globalName || user.username;
    const joinedAt = member?.joinedAt ? member.joinedAt.toISOString() : null;
    const accountCreatedAt = user.createdAt ? user.createdAt.toISOString() : null;

    const verifiedUser = {
      id: user.id,
      uid: `discord:${user.id}`,
      username: user.username,
      globalName: user.globalName || user.username,
      displayName,
      avatarUrl,
      joinedAt,
      accountCreatedAt,
      isServerMember: Boolean(guild),
      serverName: guild?.name || "Amphoreus Universe",
      isStaff: true,
      staffTier,
      staffSigil,
      provider: "discord"
    };

    await setDoc(doc(db, "discord_login_sessions", token), {
      code: token,
      type: "dashboard_magic",
      mode: "admin",
      status: "VERIFIED",
      createdAt: new Date().toISOString(),
      expiresAt: Date.now() + 3 * 60 * 1000,
      user: verifiedUser
    });

    const magicUrl = `${baseUrl}/auth/discord/magic?token=${encodeURIComponent(token)}`;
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
        `Halo **${displayName}**! Otoritas Dewan Staff kamu telah diverifikasi.\n\n` +
        `Klik tombol **Buka Admin Dashboard** di bawah untuk langsung masuk secara otomatis ke panel kendali **Amphoreus Universe**.\n\n` +
        `*⚠️ Pesan ini hanya terlihat oleh kamu. Tautan auto-login berlaku **3 menit** dan hanya dapat digunakan **1 kali**.*`
      )
      .addFields(
        { name: "Staff Terverifikasi", value: `\`@${user.username}\``, inline: true },
        { name: "Tingkat Tier", value: `**${staffTier}**`, inline: true },
        { name: "Tujuan", value: "Admin Dashboard", inline: true }
      )
      .setFooter({ text: "Amphoreus Sentinel Bot • Private Staff Gateway" })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Buka Admin Dashboard (Auto-Login)")
        .setStyle(ButtonStyle.Link)
        .setEmoji("🚀")
        .setURL(magicUrl),
      new ButtonBuilder()
        .setLabel("Link Standar Dashboard")
        .setStyle(ButtonStyle.Link)
        .setEmoji("🌐")
        .setURL(directUrl)
    );

    console.log(`[Dashboard] Issued private auto-login dashboard link for Staff ${user.tag} (${staffTier})`);
    return replyFn({ embeds: [embed], components: [row] });
  } catch (err) {
    console.error("[Dashboard Command Error]:", err);
    return replyFn({
      content: `⚠️ Gagal menyiapkan akses Admin Dashboard: ${err.message}`
    });
  }
}
