import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase.js";

export async function executeAnnounce(ctx, args = []) {
  const isInteraction = ctx.isChatInputCommand?.() || false;
  const user = isInteraction ? ctx.user : ctx.author;
  const member = ctx.member;

  const reply = async (payload) => {
    if (isInteraction) {
      if (ctx.deferred || ctx.replied) {
        return await ctx.editReply(payload);
      }
      return await ctx.reply(payload);
    }
    return await ctx.reply(payload);
  };

  // Check permission
  if (member && !member.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return reply("❌ Anda tidak memiliki otoritas dewan untuk mempublikasikan maklumat.");
  }

  let content = "";
  let targetChannel = null;

  if (isInteraction) {
    content = ctx.options.getString("pesan");
    targetChannel = ctx.options.getChannel("saluran") || ctx.channel;
  } else {
    targetChannel = ctx.mentions.channels.first() || ctx.channel;
    content = args.slice(ctx.mentions.channels.first() ? 1 : 0).join(" ");
  }

  if (!content) {
    return reply("⚠️ Format: `/announce [saluran] <isi pengumuman>`");
  }

  const embed = new EmbedBuilder()
    .setColor(0xCFA853)
    .setTitle("✦ MAKLUMAT RESMI DEWAN AMPHOREUS ✦")
    .setDescription(content)
    .setAuthor({ name: user.tag, iconURL: user.displayAvatarURL?.() })
    .setFooter({ text: "Diumumkan melalui Amphoreus Sentinel Bot" })
    .setTimestamp();

  await targetChannel.send({ embeds: [embed] });

  // Sync to website announcements
  try {
    await addDoc(collection(db, "announcements"), {
      title: "Maklumat Resmi Dewan Discord",
      content,
      excerpt: content.slice(0, 120) + "...",
      author: `${user.username} (Staff)`,
      tag: "DISCORD MAKLUMAT",
      date: new Date().toISOString().split("T")[0],
      imageUrl: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80",
      isCarousel: true,
      syncedFromDiscord: true,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.error("Failed to sync announce to website:", err);
  }

  await reply(`✅ Pengumuman berhasil disiarkan di ${targetChannel} dan disinkronkan ke website.`);
}
