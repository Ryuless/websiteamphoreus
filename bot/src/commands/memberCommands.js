import { EmbedBuilder } from "discord.js";
import { getMemberActivity, formatDuration } from "../services/analyticsService.js";
import { CONFIG } from "../config.js";

/**
 * Member-accessible (`/activity`): Shows simplified chat & voice activity summary of a member.
 */
export async function executeActivityInfo(ctx) {
  const isInteraction = typeof ctx.isChatInputCommand === "function";
  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply();
  }

  const targetUser = isInteraction
    ? (ctx.options.getUser("member") || ctx.user)
    : (ctx.mentions?.users?.first() || ctx.author);

  try {
    const targetMember = ctx.guild
      ? await ctx.guild.members.fetch(targetUser.id).catch(() => null)
      : null;
    const stats = await getMemberActivity(targetUser.id);
    const displayName = targetMember?.displayName || targetUser.globalName || targetUser.username;

    // Simple activity level tier badge for fun
    const score = stats.totalMessages + Math.floor(stats.totalVoiceSeconds / 60) * 2;
    let activityRank = "🌟 Pendatang Baru";
    if (score >= 3000) activityRank = "🔥 Legenda Konstelasi";
    else if (score >= 1200) activityRank = "⚡ Bintang Utama";
    else if (score >= 400) activityRank = "✨ Pengembara Aktif";
    else if (score >= 80) activityRank = "🌙 Penjelajah Kosmik";

    const embed = new EmbedBuilder()
      .setColor(0x38BDF8)
      .setAuthor({
        name: `${displayName} // ACTIVITY INFO`,
        iconURL: targetUser.displayAvatarURL({ extension: "png", size: 128 })
      })
      .setTitle(`✦ Ringkasan Aktivitas ${displayName}`)
      .setThumbnail(targetUser.displayAvatarURL({ extension: "png", size: 256 }))
      .setDescription(
        `Status Aktivitas: **${activityRank}**` +
        (stats.inVoiceNow ? " • `🔴 Sedang di Voice`" : "")
      )
      .addFields(
        {
          name: "💬 Aktivitas Chat",
          value:
            `• Total Pesan: **${stats.totalMessages.toLocaleString("id-ID")}**\n` +
            `• 7 Hari Terakhir: **${stats.weeklyMessages.toLocaleString("id-ID")}** pesan`,
          inline: true
        },
        {
          name: "🎙️ Aktivitas Voice",
          value:
            `• Total Durasi: **${formatDuration(stats.totalVoiceSeconds)}**\n` +
            `• 7 Hari Terakhir: **${formatDuration(stats.weeklyVoiceSeconds)}**`,
          inline: true
        },
        {
          name: "📌 Tempat Favorit",
          value: `Chat: \`#${stats.favTextChannel}\` • Voice: \`${stats.favVoiceChannel}\``,
          inline: false
        }
      )
      .setFooter({ text: "Amphoreus Universe • Ringkasan Aktivitas Member" })
      .setTimestamp();

    if (isInteraction) await ctx.editReply({ embeds: [embed] });
    else await ctx.reply({ embeds: [embed] });
  } catch (err) {
    const errMsg = `⚠️ Gagal memuat informasi aktivitas: ${err.message}`;
    if (isInteraction) await ctx.editReply({ content: errMsg });
    else await ctx.reply(errMsg);
  }
}

/**
 * Member-accessible (`/profile`): Displays member profile card (join date, account age, roles, activity summary).
 */
export async function executeProfile(ctx) {
  const isInteraction = typeof ctx.isChatInputCommand === "function";
  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply();
  }

  const targetUser = isInteraction
    ? (ctx.options.getUser("member") || ctx.user)
    : (ctx.mentions?.users?.first() || ctx.author);

  try {
    const targetMember = ctx.guild
      ? await ctx.guild.members.fetch(targetUser.id).catch(() => null)
      : null;
    const stats = await getMemberActivity(targetUser.id);

    const displayName = targetMember?.displayName || targetUser.globalName || targetUser.username;
    const createdUnix = Math.floor(targetUser.createdTimestamp / 1000);
    const joinedUnix = targetMember?.joinedTimestamp ? Math.floor(targetMember.joinedTimestamp / 1000) : null;
    const daysJoined = targetMember?.joinedTimestamp
      ? Math.max(0, Math.floor((Date.now() - targetMember.joinedTimestamp) / (1000 * 60 * 60 * 24)))
      : 0;

    // Highest Role strictly limited to: Primordial/Primodial > Titan > Olympus/Olimpus > Demigod > Godling
    const ALLOWED_TIER_MATCHERS = [
      (n) => n.includes("PRIMODIAL") || n.includes("PRIMORDIAL"),
      (n) => n.includes("TITAN"),
      (n) => n.includes("OLYMPUS") || n.includes("OLIMPUS"),
      (n) => n.includes("DEMIGOD"),
      (n) => n.includes("GODLING")
    ];

    let matchedTierRole = null;
    if (targetMember?.roles?.cache) {
      const memberRoles = Array.from(targetMember.roles.cache.values());
      for (const matcher of ALLOWED_TIER_MATCHERS) {
        const found = memberRoles.find((r) => matcher((r.name || "").toUpperCase()));
        if (found) {
          matchedTierRole = found;
          break;
        }
      }
    }

    const highestRole = matchedTierRole ? `<@&${matchedTierRole.id}>` : "Warga Amphoreus";

    const rolesPreview = targetMember
      ? targetMember.roles.cache
          .filter((r) => r.id !== ctx.guild.id)
          .sort((a, b) => b.position - a.position)
          .map((r) => `<@&${r.id}>`)
          .slice(0, 8)
          .join(" ") || "*Belum memiliki role khusus*"
      : "*Tidak berada di server*";

    const accentColor = targetMember?.displayColor && targetMember.displayColor !== 0
      ? targetMember.displayColor
      : 0xE5BE59;

    const embed = new EmbedBuilder()
      .setColor(accentColor)
      .setAuthor({
        name: `PROFIL WARGA // ${ctx.guild?.name || "Amphoreus Universe"}`,
        iconURL: ctx.guild?.iconURL({ extension: "png", size: 128 }) || undefined
      })
      .setTitle(`✦ ${displayName}`)
      .setThumbnail(targetUser.displayAvatarURL({ extension: "png", size: 512 }))
      .setDescription(
        `Username: \`@${targetUser.username}\` • ID: \`${targetUser.id}\`` +
        (targetMember?.premiumSince ? `\n🚀 **Server Booster** sejak <t:${Math.floor(targetMember.premiumSinceTimestamp / 1000)}:D>` : "")
      )
      .addFields(
        {
          name: "📅 Bergabung di Server",
          value: joinedUnix
            ? `<t:${joinedUnix}:D>\n(<t:${joinedUnix}:R> • **${daysJoined} hari**)`
            : "-",
          inline: true
        },
        {
          name: "🪪 Akun Discord Dibuat",
          value: `<t:${createdUnix}:D>\n(<t:${createdUnix}:R>)`,
          inline: true
        },
        {
          name: "👑 Role Tertinggi",
          value: highestRole,
          inline: true
        },
        {
          name: "💬 Total Chat",
          value: `**${stats.totalMessages.toLocaleString("id-ID")}** pesan`,
          inline: true
        },
        {
          name: "🎙️ Total Voice",
          value: `**${formatDuration(stats.totalVoiceSeconds)}**`,
          inline: true
        },
        {
          name: "🎭 Daftar Role",
          value: rolesPreview.slice(0, 1000),
          inline: false
        }
      )
      .setFooter({ text: "Amphoreus Universe • Profil Anggota Komunitas" })
      .setTimestamp();

    if (isInteraction) await ctx.editReply({ embeds: [embed] });
    else await ctx.reply({ embeds: [embed] });
  } catch (err) {
    const errMsg = `⚠️ Gagal memuat profil member: ${err.message}`;
    if (isInteraction) await ctx.editReply({ content: errMsg });
    else await ctx.reply(errMsg);
  }
}

/**
 * Member-accessible (`/serverinfo`): Public overview of Amphoreus Universe server.
 */
export async function executeServerInfo(ctx) {
  const isInteraction = typeof ctx.isChatInputCommand === "function";
  const guild = ctx.guild;
  if (!guild) {
    const msg = "Perintah ini hanya bisa dijalankan di dalam server.";
    return isInteraction ? ctx.reply({ content: msg, ephemeral: true }) : ctx.reply(msg);
  }

  const createdUnix = Math.floor(guild.createdTimestamp / 1000);
  const textChannels = guild.channels.cache.filter((c) => c.type === 0 || c.type === 5).size;
  const voiceChannels = guild.channels.cache.filter((c) => c.type === 2 || c.type === 13).size;

  const embed = new EmbedBuilder()
    .setColor(0xE5BE59)
    .setAuthor({
      name: "AMPHOREUS UNIVERSE // SERVER INFO",
      iconURL: guild.iconURL({ extension: "png", size: 128 }) || undefined
    })
    .setTitle(`✦ ${guild.name}`)
    .setThumbnail(guild.iconURL({ extension: "png", size: 512 }) || null)
    .setDescription(
      `Selamat datang di **${guild.name}** — Komunitas Fantasy Galaxy & Gaming Realms.\n` +
      `🌐 Portal Website: ${CONFIG.websiteUrl}`
    )
    .addFields(
      { name: "👥 Total Anggota", value: `**${guild.memberCount.toLocaleString("id-ID")}** anggota`, inline: true },
      { name: "📅 Didirikan", value: `<t:${createdUnix}:D>`, inline: true },
      { name: "🚀 Boost Server", value: `Level **${guild.premiumTier}** (${guild.premiumSubscriptionCount || 0} boosts)`, inline: true },
      { name: "💬 Saluran Teks", value: `**${textChannels}** saluran`, inline: true },
      { name: "🔊 Saluran Voice", value: `**${voiceChannels}** saluran`, inline: true },
      { name: "🎭 Total Roles", value: `**${guild.roles.cache.size}** role`, inline: true }
    )
    .setFooter({ text: "Amphoreus Sentinel Bot • Gunakan /help untuk semua perintah" })
    .setTimestamp();

  if (isInteraction) await ctx.reply({ embeds: [embed] });
  else await ctx.reply({ embeds: [embed] });
}

/**
 * Member-accessible (`/avatar`): Shows HD profile picture of a member.
 */
export async function executeAvatar(ctx) {
  const isInteraction = typeof ctx.isChatInputCommand === "function";
  const targetUser = isInteraction
    ? (ctx.options.getUser("member") || ctx.user)
    : (ctx.mentions?.users?.first() || ctx.author);

  const avatarUrl = targetUser.displayAvatarURL({ extension: "png", size: 1024 });
  const embed = new EmbedBuilder()
    .setColor(0x38BDF8)
    .setTitle(`🖼️ Avatar ${targetUser.globalName || targetUser.username}`)
    .setDescription(`[Unduh Gambar Resolusi Penuh (1024px)](${avatarUrl})`)
    .setImage(avatarUrl)
    .setFooter({ text: `@${targetUser.username}` })
    .setTimestamp();

  if (isInteraction) await ctx.reply({ embeds: [embed] });
  else await ctx.reply({ embeds: [embed] });
}
