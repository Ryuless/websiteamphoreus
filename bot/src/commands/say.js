import { PermissionFlagsBits } from "discord.js";

export async function executeSay(ctx, args = []) {
  const isInteraction = ctx.isChatInputCommand?.() || false;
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

  if (member && !member.permissions.has(PermissionFlagsBits.ManageMessages)) {
    return reply("❌ Anda tidak memiliki wewenang untuk mengirim pesan atas nama bot.");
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
    return reply("⚠️ Format: `/say [saluran] <pesan>`");
  }

  await targetChannel.send(content);
  if (targetChannel.id !== ctx.channel.id) {
    await reply(`✅ Pesan berhasil dikirim ke ${targetChannel}.`);
  } else if (isInteraction) {
    await reply({ content: `✅ Pesan berhasil dikirim ke ${targetChannel}.`, ephemeral: true });
  }
}
