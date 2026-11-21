import { EmbedBuilder } from "discord.js";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase.js";

let cachedGoodbyeConfig = {
  goodbyeEnabled: true,
  goodbyeBotEnabled: false,
  goodbyeChannelId: null,
  goodbyeTitle: "✦ Sampai Jumpa Lagi, {username} ✦",
  goodbyeMessage:
    "Selamat jalan, {username}! Terima kasih telah menemani perjalanan kosmik di {server} selama {joinedDuration}. Semoga bintang selalu menerangi langkahmu.",
  goodbyeCardStyle: "eclipse_crimson",
  goodbyeBannerUrl: "",
  goodbyeFooter: ""
};

/**
 * Starts realtime config listener for goodbye message settings.
 */
export function startGoodbyeManager(client) {
  try {
    const configRef = doc(db, "bot_settings", "config");
    onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          cachedGoodbyeConfig = {
            ...cachedGoodbyeConfig,
            ...data
          };
          const isBotGoodbyeEnabled = Boolean(cachedGoodbyeConfig.goodbyeBotEnabled);
          console.log(`[Goodbye] Realtime config synced: goodbyeBotEnabled = ${isBotGoodbyeEnabled}`);
        }
      },
      (err) => {
        console.warn("[Goodbye] Realtime listener note:", err.message);
      }
    );
  } catch (err) {
    console.warn("[Goodbye] Manager startup note:", err.message);
  }
}

const GOODBYE_STYLE_PRESETS = {
  eclipse_crimson: {
    color: 0xFB7185,
    banner: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1000&q=80",
    label: "GERBANG PERPISAHAN // ECLIPSE CRIMSON"
  },
  stardust_violet: {
    color: 0xC084FC,
    banner: "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=1000&q=80",
    label: "GERBANG PERPISAHAN // STARDUST VIOLET"
  },
  midnight_horizon: {
    color: 0x38BDF8,
    banner: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1000&q=80",
    label: "GERBANG PERPISAHAN // MIDNIGHT HORIZON"
  },
  celestial_astral: {
    color: 0xCFA853,
    banner: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1000&q=80",
    label: "GERBANG PERPISAHAN // CELESTIAL ASTRAL"
  }
};

/**
 * Formats how long a member stayed in the guild in readable Indonesian.
 */
export function formatStayDuration(joinedTimestamp) {
  if (!joinedTimestamp) return "Tidak diketahui";
  const diffMs = Math.max(0, Date.now() - joinedTimestamp);
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const mins = Math.floor((diffMs % (60 * 60 * 1000)) / (60 * 1000));

  if (days >= 365) {
    const years = Math.floor(days / 365);
    const remDays = days % 365;
    return remDays > 0 ? `${years} thn ${remDays} hari` : `${years} tahun`;
  }
  if (days > 0) return `${days} hari ${hours} jam`;
  if (hours > 0) return `${hours} jam ${mins} menit`;
  return `${Math.max(1, mins)} menit`;
}

/**
 * Replaces supported dynamic template variables in goodbye card text.
 * Supported: {user}, {mention}, {username}, {tag}, {server}, {serverName}, {count}, {memberCount}, {joinedDuration}
 */
export function formatGoodbyeText(
  template,
  { mention, username, tag, serverName, memberCount, joinedDuration }
) {
  const base =
    template ||
    "Selamat jalan, {username}! Terima kasih telah menjadi bagian dari {server}. Kini tersisa {memberCount} pengembara di galaksi ini.";
  return base
    .replace(/\{\{?user\}?\}/gi, mention)
    .replace(/\{\{?mention\}?\}/gi, mention)
    .replace(/\{\{?username\}?\}/gi, username)
    .replace(/\{\{?tag\}?\}/gi, tag)
    .replace(/\{\{?server\}?\}/gi, serverName)
    .replace(/\{\{?serverName\}?\}/gi, serverName)
    .replace(/\{\{?memberCount\}?\}/gi, String(memberCount))
    .replace(/\{\{?count\}?\}/gi, String(memberCount))
    .replace(/\{\{?joinedDuration\}?\}/gi, joinedDuration || "-");
}

/**
 * Builds the Discord Goodbye Card payload (Embed with leaving user's profile avatar prominently inside the card).
 */
export function buildGoodbyePayload({
  mention,
  username,
  tag,
  avatarUrl,
  guildName,
  guildIconUrl,
  memberCount,
  joinedDuration = "-",
  goodbyeTitle,
  goodbyeMessage,
  goodbyeCardStyle = "eclipse_crimson",
  goodbyeBannerUrl = "",
  goodbyeFooter = "",
  isTest = false
}) {
  const preset = GOODBYE_STYLE_PRESETS[goodbyeCardStyle] || GOODBYE_STYLE_PRESETS.eclipse_crimson;
  const vars = {
    mention,
    username,
    tag,
    serverName: guildName,
    memberCount,
    joinedDuration
  };

  const formattedTitle = formatGoodbyeText(
    goodbyeTitle && goodbyeTitle.trim() ? goodbyeTitle.trim() : "✦ Sampai Jumpa Lagi, {username} ✦",
    vars
  );
  const formattedMessage = formatGoodbyeText(goodbyeMessage, vars);
  const safeAvatar = avatarUrl || guildIconUrl || "https://cdn.discordapp.com/embed/avatars/0.png";
  const bannerImage =
    goodbyeBannerUrl && /^https?:\/\//i.test(goodbyeBannerUrl.trim())
      ? goodbyeBannerUrl.trim()
      : preset.banner;
  const footerText =
    goodbyeFooter && goodbyeFooter.trim()
      ? formatGoodbyeText(goodbyeFooter.trim(), vars)
      : isTest
      ? `Simulasi Goodbye Card • ${guildName}`
      : `${preset.label} • ${guildName}`;

  const embed = new EmbedBuilder()
    .setColor(preset.color)
    .setAuthor({
      name: `${isTest ? "[SIMULASI] " : ""}${username} meninggalkan ${guildName}`,
      iconURL: safeAvatar
    })
    .setTitle(formattedTitle)
    .setThumbnail(safeAvatar)
    .setDescription(formattedMessage)
    .addFields(
      { name: "Pengembara", value: `${username} (${tag})`, inline: true },
      { name: "Sisa Warga", value: `${memberCount} member`, inline: true },
      { name: "Lama Bergabung", value: joinedDuration || "-", inline: true }
    )
    .setImage(bannerImage)
    .setFooter({
      text: footerText,
      iconURL: guildIconUrl || safeAvatar
    })
    .setTimestamp();

  return {
    content: isTest
      ? `✧ **[UJI COBA GOODBYE CARD]** Sampai jumpa lagi, **${username}**! Semoga perjalananmu di luar **${guildName}** selalu bercahaya.`
      : `Sampai jumpa lagi, **${username}** (${tag}). Pintu **${guildName}** selalu terbuka untukmu. ✧`,
    embeds: [embed]
  };
}

/**
 * Handles member leave event and sends a customizable celestial Goodbye Card.
 */
export async function handleMemberLeave(member) {
  try {
    if (!member || !member.guild) return;
    const guild = member.guild;
    const isBot = Boolean(member.user?.bot);

    let config = { ...cachedGoodbyeConfig };

    try {
      const snap = await getDoc(doc(db, "bot_settings", "config"));
      if (snap.exists()) {
        config = { ...config, ...snap.data() };
        cachedGoodbyeConfig = { ...cachedGoodbyeConfig, ...snap.data() };
      }
    } catch (e) {
      console.warn("[Goodbye] Using fallback config:", e.message);
    }

    if (isBot) {
      // Khusus bot yang keluar: cek pengaturan goodbyeBotEnabled
      const isBotGoodbyeEnabled =
        config.goodbyeBotEnabled === true ||
        config.goodbyeBotEnabled === "true";

      if (!isBotGoodbyeEnabled) {
        console.log(`[Goodbye] Member yang keluar adalah BOT (${member.user?.tag || member.id}), dan pengaturan goodbye bot NONAKTIF. Melewati perpisahan.`);
        return;
      }
      console.log(`[Goodbye] Member yang keluar adalah BOT (${member.user?.tag || member.id}), mengirim perpisahan karena goodbyeBotEnabled AKTIF.`);
    } else {
      // Untuk USER (manusia):
      const isGoodbyeEnabled =
        config.goodbyeEnabled !== false &&
        config.goodbyeEnabled !== "false";

      if (!isGoodbyeEnabled) {
        console.log(`[Goodbye] Pengiriman goodbye message untuk user DINONAKTIFKAN di pengaturan dashboard. Melewati perpisahan untuk ${member.user?.tag || member.id}`);
        return;
      }
      console.log(`[Goodbye] Pengguna manusia (@${member.user?.tag || member.id}) keluar. Mengirim Goodbye Card.`);
    }

    let targetChannel = null;
    if (config.goodbyeChannelId) {
      targetChannel =
        guild.channels.cache.get(config.goodbyeChannelId) ||
        (await guild.channels.fetch(config.goodbyeChannelId).catch(() => null));
    }

    // Fallback: auto-detect goodbye/farewell/leave channel
    if (!targetChannel) {
      targetChannel = guild.channels.cache.find((c) => {
        if (!c.isTextBased()) return false;
        const lower = (c.name || "").toLowerCase();
        return (
          lower.includes("goodbye") ||
          lower.includes("goodbay") ||
          lower.includes("farewell") ||
          lower.includes("perpisahan") ||
          lower.includes("keluar") ||
          lower.includes("leave")
        );
      });
    }

    if (!targetChannel || !targetChannel.isTextBased()) {
      console.warn("[Goodbye] No valid goodbye channel found.");
      return;
    }

    const avatarUrl = member.user.displayAvatarURL({ extension: "png", size: 512 });
    const displayName = member.displayName || member.user.globalName || member.user.username;
    const joinedDuration = formatStayDuration(member.joinedTimestamp);

    const payload = buildGoodbyePayload({
      mention: `<@${member.id}>`,
      username: displayName,
      tag: member.user.tag || member.user.username,
      avatarUrl,
      guildName: guild.name,
      guildIconUrl: guild.iconURL({ extension: "png", size: 256 }),
      memberCount: guild.memberCount,
      joinedDuration,
      goodbyeTitle: config.goodbyeTitle,
      goodbyeMessage: config.goodbyeMessage,
      goodbyeCardStyle: config.goodbyeCardStyle,
      goodbyeBannerUrl: config.goodbyeBannerUrl,
      goodbyeFooter: config.goodbyeFooter,
      isTest: false
    });

    await targetChannel.send(payload);
    console.log(`[Goodbye] Sent farewell card for ${member.user.tag} in #${targetChannel.name}`);
  } catch (error) {
    console.error("[Goodbye Error] Failed to send goodbye card:", error);
  }
}
