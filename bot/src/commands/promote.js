import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase.js";

export async function executePromote(ctx, args = []) {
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

  if (member && !member.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return reply("❌ Anda tidak memiliki wewenang dewan untuk menaikkan pangkat anggota.");
  }

  let targetUser = null;
  let targetMember = null;
  let roleName = "Titan";
  let note = "Dianugerahkan langsung melalui perintah dewan di server Discord.";

  if (isInteraction) {
    targetUser = ctx.options.getUser("member");
    targetMember = ctx.options.getMember("member") || ctx.guild.members.cache.get(targetUser?.id);
    roleName = ctx.options.getString("role") || "Titan";
    note = ctx.options.getString("catatan") || note;
  } else {
    targetMember = ctx.mentions.members.first();
    targetUser = targetMember?.user;
    roleName = args.slice(1).join(" ") || "Titan";
  }

  if (!targetMember || !targetUser) {
    return reply("⚠️ Format: `/promote @user <Nama Role Baru> [catatan jasa]`");
  }

  const embed = new EmbedBuilder()
    .setColor(0x38BDF8)
    .setTitle("✦ ANUGERAH KENAIKAN PANGKAT KOSMIK ✦")
    .setDescription(
      `Selamat kepada <@${targetUser.id}>! Atas dedikasi tinggi bagi Amphoreus Universe, Anda telah dianugerahi pangkat **${roleName}** oleh <@${user.id}>.`
    )
    .setImage("https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80")
    .setFooter({ text: "Tercatat dalam Kronik Semesta Amphoreus" })
    .setTimestamp();

  await ctx.channel.send({ embeds: [embed] });

  // Update website Firestore promotions
  try {
    const promotionRecord = {
      id: `prm-${Date.now()}`,
      memberName: targetUser.username,
      memberId: targetUser.id,
      oldRole: "Astral Wanderer",
      newRole: roleName,
      promotedBy: user.username,
      date: new Date().toISOString().split("T")[0],
      note
    };

    const configRef = doc(db, "bot_settings", "config");
    const snap = await getDoc(configRef);
    if (snap.exists()) {
      const data = snap.data();
      const list = [promotionRecord, ...(data.promotionsLog || [])];
      await updateDoc(configRef, { promotionsLog: list });
    }
  } catch (err) {
    console.error("Promote sync error:", err);
  }

  await reply(`✅ Penganugerahan pangkat **${roleName}** kepada ${targetUser.tag} berhasil dicatat.`);
}
