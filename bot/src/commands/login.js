import { EmbedBuilder } from "discord.js";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase.js";

/**
 * Verifies a pending website Discord login session using the one-time code generated on the website.
 * Works across all domains (Vercel, custom domain, localhost) without requiring OAuth2 redirect_uri setup.
 */
export async function executeLogin(ctx, args = []) {
  const isInteraction = typeof ctx.isChatInputCommand === "function";
  const replyFn = async (payload) => {
    if (isInteraction) {
      if (ctx.deferred || ctx.replied) return ctx.editReply(payload);
      return ctx.reply({ ...payload, ephemeral: true });
    }
    return ctx.reply(payload);
  };

  let rawCode = "";
  if (isInteraction) {
    rawCode = ctx.options.getString("kode") || "";
  } else {
    rawCode = (args[0] || "").trim();
  }

  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (!code) {
    return replyFn({
      content: "⚠️ Mohon masukkan kode login dari website. Contoh: `/login kode:AMP-1234`"
    });
  }

  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply({ ephemeral: true });
  }

  try {
    const sessionRef = doc(db, "discord_login_sessions", code);
    const sessionSnap = await getDoc(sessionRef);

    if (!sessionSnap.exists()) {
      return replyFn({
        content: `❌ Kode login \`${code}\` tidak ditemukan. Pastikan kamu menyalin kode yang aktif dari portal website Amphoreus Universe.`
      });
    }

    const sessionData = sessionSnap.data();

    if (sessionData.status === "VERIFIED") {
      return replyFn({
        content: `⚠️ Kode login \`${code}\` sudah digunakan sebelumnya. Silakan buat kode baru di website jika ingin login ulang.`
      });
    }

    if (sessionData.expiresAt && Date.now() > sessionData.expiresAt) {
      return replyFn({
        content: `⏱️ Kode login \`${code}\` sudah kedaluwarsa. Klik tombol **Buat Kode Baru** di website lalu ulangi \`/login\`.`
      });
    }

    const user = isInteraction ? ctx.user : ctx.author;
    const member = ctx.member || null;
    const guild = ctx.guild || null;

    // Determine Staff status & tier from Firestore staff doc OR live Discord roles
    let isStaff = false;
    let staffTier = null;
    let staffSigil = null;

    try {
      const staffSnap = await getDoc(doc(db, "staff", user.id));
      if (staffSnap.exists()) {
        const sData = staffSnap.data();
        isStaff = true;
        staffTier = sData.tier || "Demigod";
        staffSigil = sData.sigil || "✦";
      }
    } catch {
      // Fallback to live roles below
    }

    if (!isStaff && member?.roles?.cache) {
      const roleNames = Array.from(member.roles.cache.values()).map((r) => r.name.toUpperCase());
      if (roleNames.some((n) => n.includes("PRIMO") || n.includes("PRIMORDIAL") || (n.includes("GOD") && !n.includes("DEMIGOD") && !n.includes("GODLING")))) {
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
      } else if (roleNames.some((n) => n.includes("GODLING"))) {
        isStaff = true;
        staffTier = "Godling";
        staffSigil = "✧";
      }
    }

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
      isStaff,
      staffTier,
      staffSigil,
      provider: "discord"
    };

    await updateDoc(sessionRef, {
      status: "VERIFIED",
      verifiedAt: new Date().toISOString(),
      user: verifiedUser
    });

    // Save user login telemetry
    await setDoc(
      doc(db, "users", user.id),
      {
        id: user.id,
        username: user.username,
        displayName,
        avatarUrl,
        ...(joinedAt ? { joinedAt } : {}),
        ...(accountCreatedAt ? { accountCreatedAt } : {}),
        isServerMember: Boolean(guild),
        isStaff,
        staffTier,
        lastLoginAt: new Date().toISOString()
      },
      { merge: true }
    ).catch(() => {});

    const embed = new EmbedBuilder()
      .setColor(isStaff ? 0xE5BE59 : 0x34D399)
      .setAuthor({
        name: "AMPHOREUS UNIVERSE // VERIFIKASI LOGIN",
        iconURL: guild?.iconURL({ extension: "png", size: 128 }) || avatarUrl
      })
      .setTitle("✅ Login Website Berhasil Terverifikasi!")
      .setThumbnail(avatarUrl)
      .setDescription(
        `Halo **${displayName}**! Akun Discord kamu telah berhasil dihubungkan dengan portal website **Amphoreus Universe**.\n\n` +
        `Silakan kembali ke tab browser — halaman akan otomatis masuk dalam 1 detik!`
      )
      .addFields(
        { name: "Akun Discord", value: `\`@${user.username}\``, inline: true },
        {
          name: "Status Akses",
          value: isStaff ? `Dewan Staff (${staffTier})` : "Warga Amphoreus Universe",
          inline: true
        },
        { name: "Kode Sesi", value: `\`${code}\``, inline: true }
      )
      .setFooter({ text: "Amphoreus Sentinel Bot • Realtime Auth Bridge" })
      .setTimestamp();

    console.log(`[Login] Verified website login for ${user.tag} (Staff: ${isStaff}${staffTier ? ` / ${staffTier}` : ""}) via code ${code}`);
    return replyFn({ embeds: [embed] });
  } catch (err) {
    console.error("[Login Command Error]:", err);
    return replyFn({
      content: `⚠️ Gagal memverifikasi login: ${err.message}`
    });
  }
}
