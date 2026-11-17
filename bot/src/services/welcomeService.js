import { EmbedBuilder } from "discord.js";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase.js";

/**
 * Handles welcoming new members and greeting them with an aesthetic celestial card.
 */
export async function handleNewMemberJoin(member) {
  try {
    const guild = member.guild;

    // Fetch welcome config from Firestore
    let welcomeConfig = {
      welcomeEnabled: true,
      welcomeChannelId: null,
      welcomeMessage: "Selamat datang di Amphoreus Universe, {user}! Semoga cahaya bintang membimbing pengelanaanmu.",
      welcomeCardStyle: "celestial_astral"
    };

    try {
      const snap = await getDoc(doc(db, "bot_settings", "config"));
      if (snap.exists()) {
        welcomeConfig = { ...welcomeConfig, ...snap.data() };
      }
    } catch (e) {
      console.warn("[Welcome] Using fallback config:", e.message);
    }

    if (!welcomeConfig.welcomeEnabled) return;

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

    // Build Celestial Fantasy Galaxy Welcome Card
    const avatarUrl = member.user.displayAvatarURL({ dynamic: true, size: 256 });
    const formattedMessage = (welcomeConfig.welcomeMessage || "Selamat datang, {user}!")
      .replace(/{user}/g, `<@${member.id}>`)
      .replace(/{server}/g, guild.name)
      .replace(/{count}/g, guild.memberCount);

    const embed = new EmbedBuilder()
      .setColor(0xCFA853) // Cosmic Gold
      .setAuthor({
        name: "AMPHOREUS UNIVERSE // GERBANG KEDATANGAN",
        iconURL: guild.iconURL() || avatarUrl
      })
      .setTitle(`✦ Selamat Datang, Pengembara ${member.user.username}! ✦`)
      .setDescription(
        `${formattedMessage}\n\n` +
        `**📜 Panduan Singkat:**\n` +
        `• Kunjungi portal resmi: [Amphoreus Universe](https://amphoreusuniverse.web.app)\n` +
        `• Taati piagam keadilan kosmik yang ditegakkan oleh para **Titan Guardians**.\n` +
        `• Hubungi **Demigod Heralds** jika membutuhkan panduan sektor server.`
      )
      .setThumbnail(avatarUrl)
      .addFields(
        { name: "Sektor ID", value: `\`${member.id}\``, inline: true },
        { name: "Nomor Kedatangan", value: `#${guild.memberCount}`, inline: true },
        { name: "Tingkat Awal", value: "Astral Wanderer", inline: true }
      )
      .setImage("https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1000&q=80")
      .setFooter({
        text: "Amphoreus Sentinel Bot • Est. Juni 2026",
        iconURL: guild.iconURL() || undefined
      })
      .setTimestamp();

    await targetChannel.send({
      content: `Selamat datang di semesta, <@${member.id}>! ✧`,
      embeds: [embed]
    });

    console.log(`[Welcome] Greeted new member ${member.user.tag} in #${targetChannel.name}`);
  } catch (error) {
    console.error("[Welcome Error] Failed to send welcome card:", error);
  }
}
