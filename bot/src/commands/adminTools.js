import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { requireGodAdmin, REQUIRED_ADMIN_ROLE_LABEL } from "../utils/adminGuard.js";
import { getMemberActivity, formatDuration } from "../services/analyticsService.js";

/**
 * Admin-only (`/clear`): Bulk deletes 1-100 messages in the current channel (optional user filter).
 */
export async function executeClear(ctx, args = []) {
  const allowed = await requireGodAdmin(ctx);
  if (!allowed) return;

  const isInteraction = typeof ctx.isChatInputCommand === "function";
  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply({ ephemeral: true });
  }

  const amount = isInteraction
    ? ctx.options.getInteger("jumlah")
    : parseInt(args[0] || "0", 10);
  const targetUser = isInteraction ? ctx.options.getUser("member") : null;

  if (!amount || amount < 1 || amount > 100) {
    const msg = "⚠️ Masukkan jumlah pesan antara **1** hingga **100**.";
    return isInteraction ? ctx.editReply({ content: msg }) : ctx.reply(msg);
  }

  try {
    let deletedCount = 0;
    if (targetUser) {
      const fetched = await ctx.channel.messages.fetch({ limit: 100 });
      const filtered = fetched.filter((m) => m.author.id === targetUser.id).first(amount);
      const deleted = await ctx.channel.bulkDelete(filtered, true);
      deletedCount = deleted.size;
    } else {
      const deleted = await ctx.channel.bulkDelete(amount, true);
      deletedCount = deleted.size;
    }

    const embed = new EmbedBuilder()
      .setColor(0x34D399)
      .setTitle("🧹 Pembersihan Pesan Berhasil")
      .setDescription(
        `Berhasil menghapus **${deletedCount}** pesan di <#${ctx.channel.id}>` +
        (targetUser ? ` dari <@${targetUser.id}>` : "") +
        `.\n*(Pesan yang lebih tua dari 14 hari tidak dapat dihapus massal oleh API Discord).*`
      )
      .setFooter({ text: `Dieksekusi oleh Admin (${REQUIRED_ADMIN_ROLE_LABEL})` })
      .setTimestamp();

    if (isInteraction) await ctx.editReply({ embeds: [embed] });
    else {
      const sent = await ctx.channel.send({ embeds: [embed] });
      setTimeout(() => sent.delete().catch(() => {}), 5000);
    }
  } catch (err) {
    const errMsg = `⚠️ Gagal menghapus pesan: ${err.message}`;
    if (isInteraction) await ctx.editReply({ content: errMsg });
    else await ctx.reply(errMsg);
  }
}

/**
 * Admin-only (`/slowmode`): Sets or disables slowmode on current channel.
 */
export async function executeSlowmode(ctx, args = []) {
  const allowed = await requireGodAdmin(ctx);
  if (!allowed) return;

  const isInteraction = typeof ctx.isChatInputCommand === "function";
  const seconds = isInteraction
    ? ctx.options.getInteger("detik")
    : parseInt(args[0] || "0", 10);

  if (isNaN(seconds) || seconds < 0 || seconds > 21600) {
    const msg = "⚠️ Durasi slowmode harus antara **0** (nonaktif) hingga **21600** detik (6 jam).";
    return isInteraction ? ctx.reply({ content: msg, ephemeral: true }) : ctx.reply(msg);
  }

  try {
    await ctx.channel.setRateLimitPerUser(seconds, `Diatur oleh Admin ${isInteraction ? ctx.user.tag : ctx.author.tag}`);
    const embed = new EmbedBuilder()
      .setColor(seconds === 0 ? 0x34D399 : 0xE5BE59)
      .setTitle(seconds === 0 ? "⚡ Slowmode Dinonaktifkan" : "⏱️ Slowmode Saluran Diaktifkan")
      .setDescription(
        seconds === 0
          ? `Mode slowmode pada <#${ctx.channel.id}> telah **dimatikan**.`
          : `Slowmode pada <#${ctx.channel.id}> diatur menjadi **${seconds} detik** per pesan.`
      )
      .setFooter({ text: `Khusus Admin (${REQUIRED_ADMIN_ROLE_LABEL})` })
      .setTimestamp();

    if (isInteraction) await ctx.reply({ embeds: [embed] });
    else await ctx.reply({ embeds: [embed] });
  } catch (err) {
    const errMsg = `⚠️ Gagal mengubah slowmode: ${err.message}`;
    if (isInteraction) await ctx.reply({ content: errMsg, ephemeral: true });
    else await ctx.reply(errMsg);
  }
}

/**
 * Admin-only (`/lock`): Locks or unlocks text channel messaging for @everyone.
 */
export async function executeLock(ctx, args = []) {
  const allowed = await requireGodAdmin(ctx);
  if (!allowed) return;

  const isInteraction = typeof ctx.isChatInputCommand === "function";
  const action = isInteraction
    ? (ctx.options.getString("aksi") || "lock")
    : (args[0] || "lock").toLowerCase();
  const reason = isInteraction
    ? (ctx.options.getString("alasan") || "Keputusan Dewan Admin")
    : (args.slice(1).join(" ") || "Keputusan Dewan Admin");

  const shouldLock = action !== "unlock" && action !== "buka";

  try {
    const everyoneRole = ctx.guild.roles.everyone;
    await ctx.channel.permissionOverwrites.edit(everyoneRole, {
      SendMessages: shouldLock ? false : null
    });

    const embed = new EmbedBuilder()
      .setColor(shouldLock ? 0xFB7185 : 0x34D399)
      .setTitle(shouldLock ? "🔒 Saluran Dikunci oleh Admin" : "🔓 Saluran Dibuka Kembali")
      .setDescription(
        shouldLock
          ? `Saluran <#${ctx.channel.id}> telah **dikunci** sementara untuk \`@everyone\`.\n**Alasan:** ${reason}`
          : `Saluran <#${ctx.channel.id}> telah **dibuka kembali** untuk diskusi.\n**Catatan:** ${reason}`
      )
      .setFooter({ text: `Khusus Admin (${REQUIRED_ADMIN_ROLE_LABEL})` })
      .setTimestamp();

    if (isInteraction) await ctx.reply({ embeds: [embed] });
    else await ctx.reply({ embeds: [embed] });
  } catch (err) {
    const errMsg = `⚠️ Gagal mengatur kunci saluran: ${err.message}`;
    if (isInteraction) await ctx.reply({ content: errMsg, ephemeral: true });
    else await ctx.reply(errMsg);
  }
}

/**
 * Admin-only (`/audit-member`): Deep administrative audit of any server member.
 */
export async function executeAuditMember(ctx) {
  const allowed = await requireGodAdmin(ctx);
  if (!allowed) return;

  const isInteraction = typeof ctx.isChatInputCommand === "function";
  if (isInteraction && !ctx.deferred && !ctx.replied) {
    await ctx.deferReply({ ephemeral: true });
  }

  const targetUser = isInteraction
    ? (ctx.options.getUser("member") || ctx.user)
    : (ctx.mentions.users.first() || ctx.author);

  try {
    const targetMember = await ctx.guild.members.fetch(targetUser.id).catch(() => null);
    const activity = await getMemberActivity(targetUser.id);

    const createdUnix = Math.floor(targetUser.createdTimestamp / 1000);
    const joinedUnix = targetMember?.joinedTimestamp ? Math.floor(targetMember.joinedTimestamp / 1000) : null;

    const rolesList = targetMember
      ? targetMember.roles.cache
          .filter((r) => r.id !== ctx.guild.id)
          .sort((a, b) => b.position - a.position)
          .map((r) => `<@&${r.id}>`)
          .slice(0, 15)
          .join(", ") || "*Tidak ada role*"
      : "*Bukan anggota server saat ini*";

    const keyPerms = [];
    if (targetMember?.permissions) {
      if (targetMember.permissions.has(PermissionFlagsBits.Administrator)) keyPerms.push("Administrator");
      if (targetMember.permissions.has(PermissionFlagsBits.ManageGuild)) keyPerms.push("Manage Server");
      if (targetMember.permissions.has(PermissionFlagsBits.ManageRoles)) keyPerms.push("Manage Roles");
      if (targetMember.permissions.has(PermissionFlagsBits.ManageChannels)) keyPerms.push("Manage Channels");
      if (targetMember.permissions.has(PermissionFlagsBits.BanMembers)) keyPerms.push("Ban Members");
      if (targetMember.permissions.has(PermissionFlagsBits.KickMembers)) keyPerms.push("Kick Members");
    }

    const embed = new EmbedBuilder()
      .setColor(0xE5BE59)
      .setAuthor({
        name: `ADMIN AUDIT // ${targetUser.tag}`,
        iconURL: targetUser.displayAvatarURL({ extension: "png", size: 128 })
      })
      .setTitle(`🔎 Audit Mendalam: ${targetMember?.displayName || targetUser.globalName || targetUser.username}`)
      .setThumbnail(targetUser.displayAvatarURL({ extension: "png", size: 256 }))
      .addFields(
        {
          name: "🪪 Identitas & Waktu",
          value:
            `• User ID: \`${targetUser.id}\`\n` +
            `• Username: \`@${targetUser.username}\`\n` +
            `• Akun Dibuat: <t:${createdUnix}:D> (<t:${createdUnix}:R>)\n` +
            `• Bergabung Server: ${joinedUnix ? `<t:${joinedUnix}:D> (<t:${joinedUnix}:R>)` : "-"}`,
          inline: false
        },
        {
          name: "💬 Rincian Chat",
          value:
            `• Total All-Time: **${activity.totalMessages.toLocaleString("id-ID")}**\n` +
            `• 7 Hari Terakhir: **${activity.weeklyMessages.toLocaleString("id-ID")}**\n` +
            `• 30 Hari Terakhir: **${activity.monthlyMessages.toLocaleString("id-ID")}**\n` +
            `• Channel Favorit: \`#${activity.favTextChannel}\``,
          inline: true
        },
        {
          name: "🎙️ Rincian Voice",
          value:
            `• Total All-Time: **${formatDuration(activity.totalVoiceSeconds)}**\n` +
            `• 7 Hari Terakhir: **${formatDuration(activity.weeklyVoiceSeconds)}**\n` +
            `• 30 Hari Terakhir: **${formatDuration(activity.monthlyVoiceSeconds)}**\n` +
            `• Total Sesi: **${activity.voiceSessions}** • VC Favorit: \`${activity.favVoiceChannel}\``,
          inline: true
        },
        {
          name: `🎭 Roles (${targetMember ? targetMember.roles.cache.size - 1 : 0})`,
          value: rolesList.slice(0, 1020),
          inline: false
        },
        {
          name: "🛡️ Izin Utama",
          value: keyPerms.length > 0 ? keyPerms.map((p) => `\`${p}\``).join(", ") : "*Member Standar*",
          inline: false
        }
      )
      .setFooter({ text: `Audit Privat Khusus Admin (${REQUIRED_ADMIN_ROLE_LABEL})` })
      .setTimestamp();

    if (isInteraction) await ctx.editReply({ embeds: [embed] });
    else await ctx.reply({ embeds: [embed] });
  } catch (err) {
    const errMsg = `⚠️ Gagal melakukan audit member: ${err.message}`;
    if (isInteraction) await ctx.editReply({ content: errMsg });
    else await ctx.reply(errMsg);
  }
}
