import { EmbedBuilder } from "discord.js";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase.js";

let cachedWelcomeConfig = {
  welcomeEnabled: true,
  welcomeBotEnabled: false,
  welcomeChannelId: null,
  welcomeMessage: "Selamat datang di {server}, {user}! Kamu adalah warga ke-{memberCount}. Semoga cahaya bintang membimbing pengelanaanmu.",
  welcomeCardStyle: "celestial_astral"
};

/**
 * Starts realtime config listener for welcome message settings.
 */
export function startWelcomeManager(client) {
  try {
    const configRef = doc(db, "bot_settings", "config");
    onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          cachedWelcomeConfig = {
            ...cachedWelcomeConfig,
            ...data
          };
          const isBotEnabled = Boolean(cachedWelcomeConfig.welcomeBotEnabled);
          console.log(`[Welcome] Realtime config synced: welcomeBotEnabled = ${isBotEnabled} (User join: selalu mengirim)`);
        }
      },
      (err) => {
        console.warn("[Welcome] Realtime listener note:", err.message);
      }
    );
  } catch (err) {
    console.warn("[Welcome] Manager startup note:", err.message);
  }
}

const STYLE_PRESETS = {
  celestial_astral: {
    color: 0xCFA853,
    banner: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1000&q=80",
    label: "GERBANG KEDATANGAN // CELESTIAL ASTRAL"
  },
  nebula_void: {
    color: 0x38BDF8,
    banner: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80",
    label: "GERBANG KEDATANGAN // NEBULA VOID"
  },
  primordial_crest: {
    color: 0xFDE047,
    banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80",
    label: "GERBANG KEDATANGAN // PRIMORDIAL CREST"
  }
};

/**
 * Replaces supported dynamic template variables in welcome card text.
 * Supported: {user}, {mention}, {username}, {tag}, {server}, {serverName}, {count}, {memberCount}
 */
export function formatWelcomeText(template, { mention, username, tag, serverName, memberCount }) {
  const base = template || "Selamat datang di {server}, {user}! Semoga cahaya bintang membimbing pengelanaanmu.";
  return base
    .replace(/\{\{?user\}?\}/gi, mention)
    .replace(/\{\{?mention\}?\}/gi, mention)
    .replace(/\{\{?username\}?\}/gi, username)
    .replace(/\{\{?tag\}?\}/gi, tag)
    .replace(/\{\{?server\}?\}/gi, serverName)
    .replace(/\{\{?serverName\}?\}/gi, serverName)
    .replace(/\{\{?memberCount\}?\}/gi, String(memberCount))
    .replace(/\{\{?count\}?\}/gi, String(memberCount));
}

/**
 * Builds the Discord Welcome Card payload (Embed with user's profile avatar prominently inside the card).
 */
export function buildWelcomePayload({
  mention,
  username,
  tag,
  userId,
  avatarUrl,
  guildName,
  guildIconUrl,
  memberCount,
  welcomeMessage,
  welcomeCardStyle = "celestial_astral",
  isTest = false
}) {
  const preset = STYLE_PRESETS[welcomeCardStyle] || STYLE_PRESETS.celestial_astral;
  const formattedMessage = formatWelcomeText(welcomeMessage, {
    mention,
    username,
    tag,
    serverName: guildName,
    memberCount
  });

  const safeAvatar = avatarUrl || guildIconUrl || "https://cdn.discordapp.com/embed/avatars/0.png";

  const embed = new EmbedBuilder()
    .setColor(preset.color)
    .setAuthor({
      name: `${isTest ? "[SIMULASI] " : ""}${username} • ${guildName}`,
      iconURL: safeAvatar
    })
    .setTitle(`✦ Selamat Datang di ${guildName}, ${username}! ✦`)
    .setThumbnail(safeAvatar)
    .setDescription(
      `${formattedMessage}\n\n` +
      `**📜 Panduan Singkat:**\n` +
      `• Kunjungi portal resmi komunitas untuk warta, jadwal event, & info realm.\n` +
      `• Taati piagam keadilan kosmik yang dijaga oleh para **Olympus Guardians**.\n` +
      `• Hubungi **Demigod Heralds** jika membutuhkan bantuan atau panduan sektor.`
    )
    .addFields(
      { name: "Pengembara", value: `${mention}`, inline: true },
      { name: "Warga Ke-", value: `#${memberCount}`, inline: true },
      { name: "Server", value: guildName, inline: true }
    )
    .setImage(preset.banner)
    .setFooter({
      text: isTest
        ? `Simulasi Welcome Card • ${guildName}`
        : `${preset.label} • ${guildName}`,
      iconURL: guildIconUrl || safeAvatar
    })
    .setTimestamp();

  return {
    content: isTest
      ? `✦ **[UJI COBA WELCOME CARD]** Selamat datang di **${guildName}**, ${mention}! ✧`
      : `Selamat datang di **${guildName}**, ${mention}! ✧`,
    embeds: [embed]
  };
}

/**
 * Handles welcoming new members and greeting them with an aesthetic celestial card.
 */
export async function handleNewMemberJoin(member) {
  try {
    const guild = member.guild;
    const isBot = Boolean(member.user?.bot);

    // Fetch welcome config from Firestore or cached
    let welcomeConfig = { ...cachedWelcomeConfig };

    try {
      const snap = await getDoc(doc(db, "bot_settings", "config"));
      if (snap.exists()) {
        welcomeConfig = { ...welcomeConfig, ...snap.data() };
        cachedWelcomeConfig = { ...cachedWelcomeConfig, ...snap.data() };
      }
    } catch (e) {
      console.warn("[Welcome] Using fallback config:", e.message);
    }

    if (isBot) {
      // Khusus bot yang join: periksa apakah setting welcomeBotEnabled diaktifkan di admin dashboard
      const isBotWelcomeEnabled =
        welcomeConfig.welcomeBotEnabled === true ||
        welcomeConfig.welcomeBotEnabled === "true";

      if (!isBotWelcomeEnabled) {
        console.log(`[Welcome] Member yang bergabung adalah BOT (${member.user?.tag || member.id}), dan setting sambutan untuk bot NONAKTIF. Melewati sambutan.`);
        return;
      }
      console.log(`[Welcome] Member yang bergabung adalah BOT (${member.user?.tag || member.id}), mengirim welcome card karena welcomeBotEnabled AKTIF.`);
    } else {
      // Untuk USER (manusia):
      const isUserWelcomeEnabled =
        welcomeConfig.welcomeEnabled !== false &&
        welcomeConfig.welcomeEnabled !== "false";

      if (!isUserWelcomeEnabled) {
        console.log(`[Welcome] Pengiriman welcome message untuk user DINONAKTIFKAN di pengaturan dashboard. Melewati sambutan untuk ${member.user?.tag || member.id}`);
        return;
      }
      console.log(`[Welcome] Pengguna manusia (@${member.user?.tag || member.id}) bergabung ke server. Mengirim Welcome Card.`);
    }

    // Find target channel
    let targetChannel = null;
    if (welcomeConfig.welcomeChannelId) {
      targetChannel = guild.channels.cache.get(welcomeConfig.welcomeChannelId);
    }

    // Fallback: search by channel name
    if (!targetChannel) {
      targetChannel = guild.channels.cache.find(
        (c) => c.name.includes("welcome") || c.name.includes("gerbang") || c.name.includes("masuk") || c.name.includes("general")
      );
    }

    if (!targetChannel || !targetChannel.isTextBased()) {
      console.warn("[Welcome] No valid welcome channel found.");
      return;
    }

    const avatarUrl = member.user.displayAvatarURL({ extension: "png", size: 512 });
    const displayName = member.user.globalName || member.user.username;

    const payload = buildWelcomePayload({
      mention: `<@${member.id}>`,
      username: displayName,
      tag: member.user.tag || member.user.username,
      userId: member.id,
      avatarUrl,
      guildName: guild.name,
      guildIconUrl: guild.iconURL({ extension: "png", size: 256 }),
      memberCount: guild.memberCount,
      welcomeMessage: welcomeConfig.welcomeMessage,
      welcomeCardStyle: welcomeConfig.welcomeCardStyle,
      isTest: false
    });

    await targetChannel.send(payload);
    console.log(`[Welcome] Greeted new member ${member.user.tag} in #${targetChannel.name}`);
  } catch (error) {
    console.error("[Welcome Error] Failed to send welcome card:", error);
  }
}
